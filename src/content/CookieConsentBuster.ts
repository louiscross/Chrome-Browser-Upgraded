import {
  isDeclineButtonText,
  isDeclineButtonAttribute,
  isManageOptionsButtonText,
  isSavePreferencesButtonText,
  KNOWN_DECLINE_SELECTORS,
  KNOWN_BANNER_CONTAINER_SELECTORS,
} from '../services/cookieConsentMatcher.ts';

const COOKIE_BUSTER_STYLE_ID = 'chrome-upgraded-cookie-buster-styles';
let observer: MutationObserver | null = null;
let pollInterval: number | null = null;
let debounceTimer: number | null = null;
let hasDismissed = false;

/**
 * Triggers a realistic synthetic click sequence on an element (for React/Vue/Angular SPAs like X and Instagram)
 */
function triggerDeclineClick(el: HTMLElement): void {
  try {
    el.focus();
    el.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, cancelable: true, view: window })
    );
    el.dispatchEvent(
      new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window })
    );
    el.dispatchEvent(
      new MouseEvent('pointerup', { bubbles: true, cancelable: true, view: window })
    );
    el.dispatchEvent(
      new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window })
    );
    el.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, view: window })
    );
    el.click();
  } catch {
    try {
      el.click();
    } catch {}
  }
}

/**
 * Injects non-destructive CSS rules to suppress stubborn cookie banners
 * and ensure body/html scrolling remains unlocked without layout reflows.
 */
function injectCookieBusterStyles(): void {
  if (document.getElementById(COOKIE_BUSTER_STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = COOKIE_BUSTER_STYLE_ID;
  style.textContent = `
    ${KNOWN_BANNER_CONTAINER_SELECTORS.join(', ')} {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
  `;
  const target = document.head || document.documentElement;
  if (target) {
    target.appendChild(style);
  }
}

function removeCookieBusterStyles(): void {
  const existing = document.getElementById(COOKIE_BUSTER_STYLE_ID);
  if (existing) {
    existing.remove();
  }
}

/**
 * Known classes added to body/html to block user scrolling
 */
const SCROLL_BLOCK_CLASSES = [
  'fc-dialog-open',
  'sp-no-scroll',
  'modal-open',
  'cookie-modal-open',
  'cookie-banner-active',
  'no-scroll',
  'prevent-scroll',
  'is-locked',
  'overflow-hidden',
  'didomi-popup-open',
  'onetrust-modal-open',
];

/**
 * Unlocks body/html scroll and removes banner overlay lock classes
 */
function unlockPageScroll(): void {
  try {
    if (document.body) {
      SCROLL_BLOCK_CLASSES.forEach((cls) => document.body.classList.remove(cls));
      if (document.body.style.overflow === 'hidden' || document.body.style.position === 'fixed') {
        document.body.style.setProperty('overflow', 'auto', 'important');
        if (document.body.style.position === 'fixed') {
          document.body.style.setProperty('position', 'static', 'important');
        }
      }
    }
    if (document.documentElement) {
      SCROLL_BLOCK_CLASSES.forEach((cls) => document.documentElement.classList.remove(cls));
      if (document.documentElement.style.overflow === 'hidden') {
        document.documentElement.style.setProperty('overflow', 'auto', 'important');
      }
    }
  } catch {}
}

/**
 * Perform a clean, high-speed scan and dismiss any detected cookie consent banner
 */
export function scanAndDismissCookieBanners(): boolean {
  if (hasDismissed) return true;

  // 1. Fast O(1) selector lookup for known CMPs
  for (const selector of KNOWN_DECLINE_SELECTORS) {
    try {
      const el = document.querySelector<HTMLElement>(selector);
      if (el && !el.dataset.browserUpgradedClicked) {
        el.dataset.browserUpgradedClicked = 'true';
        triggerDeclineClick(el);
        unlockPageScroll();
        hasDismissed = true;
        stopBuster();
        return true;
      }
    } catch {}
  }

  // 2. High-speed targeted candidate scanning (only checks buttons / interactive elements)
  const candidates = document.querySelectorAll<HTMLElement>(
    'button, [role="button"], a[role="button"]'
  );

  for (let i = 0; i < candidates.length; i++) {
    const btn = candidates[i];
    if (btn.dataset.browserUpgradedClicked) continue;

    // Check inner text for direct decline/reject
    const text = btn.innerText || btn.textContent || '';
    if (text.length > 0 && text.length < 80 && isDeclineButtonText(text)) {
      btn.dataset.browserUpgradedClicked = 'true';
      triggerDeclineClick(btn);
      unlockPageScroll();
      hasDismissed = true;
      stopBuster();
      return true;
    }

    // Check attributes
    const id = btn.id;
    const className = typeof btn.className === 'string' ? btn.className : '';
    const ariaLabel = btn.getAttribute('aria-label') || '';
    const dataTestId = btn.getAttribute('data-testid') || '';

    if (
      isDeclineButtonAttribute(id) ||
      isDeclineButtonAttribute(className) ||
      isDeclineButtonAttribute(ariaLabel) ||
      isDeclineButtonAttribute(dataTestId)
    ) {
      btn.dataset.browserUpgradedClicked = 'true';
      triggerDeclineClick(btn);
      unlockPageScroll();
      hasDismissed = true;
      stopBuster();
      return true;
    }
  }

  // 3. Step 2 Handler: Check for "Confirm Choices" / "Save Preferences" in opened modals
  for (let i = 0; i < candidates.length; i++) {
    const btn = candidates[i];
    if (btn.dataset.browserUpgradedClicked) continue;
    const text = btn.innerText || btn.textContent || '';
    if (text.length > 0 && text.length < 80 && isSavePreferencesButtonText(text)) {
      btn.dataset.browserUpgradedClicked = 'true';
      triggerDeclineClick(btn);
      unlockPageScroll();
      hasDismissed = true;
      stopBuster();
      return true;
    }
  }

  // 4. 2-Step Consent Buster: If a banner exists with NO direct decline button, click "Manage / Preferences"
  const dialogs = document.querySelectorAll<HTMLElement>(
    '[role="dialog"], [aria-modal="true"], .fc-consent-root, .cc-banner, .cookie-banner, .consent-banner, [aria-label*="cookie" i], [aria-label*="consent" i]'
  );

  for (let d = 0; d < dialogs.length; d++) {
    const dialog = dialogs[d];
    if (dialog.dataset.browserUpgradedStep1) continue;

    const dialogButtons = Array.from(dialog.querySelectorAll<HTMLElement>('button, [role="button"]'));
    const hasDecline = dialogButtons.some((b) => isDeclineButtonText(b.innerText || b.textContent || ''));

    if (!hasDecline) {
      const manageBtn = dialogButtons.find((b) => isManageOptionsButtonText(b.innerText || b.textContent || ''));
      if (manageBtn) {
        dialog.dataset.browserUpgradedStep1 = 'true';
        triggerDeclineClick(manageBtn);
        setTimeout(scanAndDismissCookieBanners, 200);
        setTimeout(scanAndDismissCookieBanners, 500);
        return true;
      }
    }
  }

  return false;
}

/**
 * Pre-emptively set common consent suppression storage keys
 */
function setPreemptiveConsentFlags(): void {
  try {
    localStorage.setItem('OptanonAlertBoxClosed', new Date().toISOString());
  } catch {}
}

/**
 * Stops observers and timers once dismissal is complete or session is stable
 */
function stopBuster(): void {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (pollInterval !== null) {
    window.clearInterval(pollInterval);
    pollInterval = null;
  }
  if (debounceTimer !== null) {
    window.clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}

/**
 * Initialize or teardown automated cookie consent dismissal
 */
export function applyCookieConsentBuster(enabled: boolean): void {
  if (!enabled) {
    stopBuster();
    removeCookieBusterStyles();
    hasDismissed = false;
    return;
  }

  hasDismissed = false;
  setPreemptiveConsentFlags();
  injectCookieBusterStyles();

  // Run immediate scans
  scanAndDismissCookieBanners();
  setTimeout(scanAndDismissCookieBanners, 200);
  setTimeout(scanAndDismissCookieBanners, 600);
  setTimeout(scanAndDismissCookieBanners, 1200);

  // Throttled periodic polling for delayed CMPs (auto-stops after 8s)
  if (pollInterval === null) {
    let checksLeft = 16;
    pollInterval = window.setInterval(() => {
      if (hasDismissed) {
        stopBuster();
        return;
      }
      scanAndDismissCookieBanners();
      checksLeft--;
      if (checksLeft <= 0) {
        stopBuster();
      }
    }, 500);
  }

  // Throttled MutationObserver with 150ms debounce to prevent any main thread CPU lag
  if (!observer) {
    observer = new MutationObserver(() => {
      if (hasDismissed) return;
      if (debounceTimer !== null) return;

      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        scanAndDismissCookieBanners();
      }, 150);
    });

    const target = document.documentElement || document.body;
    if (target) {
      observer.observe(target, { childList: true, subtree: true });
    }
  }
}
