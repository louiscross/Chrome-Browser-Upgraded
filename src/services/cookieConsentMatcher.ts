/**
 * Known decline / reject element selectors used by popular CMP frameworks & major sites
 * (Instagram, Meta, Google, YouTube, Reddit, X, OneTrust, Cookiebot, TrustArc, Usercentrics, Quantcast, Didomi, Funding Choices, Sourcepoint, etc.)
 */
export const KNOWN_DECLINE_SELECTORS: readonly string[] = Object.freeze([
  // OneTrust
  '#onetrust-reject-all-handler',
  'button#onetrust-reject-all-handler',
  // Cookiebot
  '#CybotCookiebotDialogBodyButtonDecline',
  '#CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll',
  '#CybotCookiebotDialogBodyButtonNecessary',
  // Usercentrics
  'button[data-testid*="uc-deny-all-button"]',
  'button[data-testid*="uc-accept-essential-button"]',
  '#uc-btn-deny',
  // Didomi
  '#didomi-notice-learn-more-button',
  'button[id*="didomi-reject"]',
  // TrustArc
  'button#tar-reject-all-btn',
  '#truste-consent-required',
  // Quantcast
  '.qc-cmp2-buttons-desktop button[mode="secondary"]',
  '.qc-cmp2-footer-actions button[mode="secondary"]',
  // Google Funding Choices
  'button.fc-cta-do-not-consent',
  'button.fc-cta-consent[aria-label*="Do not consent" i]',
  // Sourcepoint
  'button[aria-label*="Reject All" i]',
  'button[aria-label*="Reject" i]',
  'button[title*="Reject" i]',
  'button[title*="Decline" i]',
  // Klaro
  'button.cn-decline',
  'button.cm-btn-decline',
  // Osano
  'button.osano-cm-deny',
  // Termly
  'button[data-tid="banner-decline"]',
  // NHS UK
  '#nhsuk-cookie-banner__link_reject_analytics',
  'button#nhsuk-cookie-banner__link_reject_analytics',
  '#nhsuk-cookie-banner button[value="reject"]',
  '#nhsuk-cookie-banner button:not([id*="accept"])',
  // X.com / Twitter
  'div[data-testid="BottomBar"] [role="button"]:not([data-testid*="accept"])',
  'div[data-testid="sheetDialog"] [role="button"]:not([data-testid*="accept"])',
  'div[data-testid="cookie-banner"] [role="button"]',
  // Meta / Instagram cookie dialog
  'button[data-testid*="cookie-policy-manage-dialog-decline-button"]',
  'button[data-testid*="decline-cookies"]',
  'div[role="dialog"] button:not([data-testid*="accept"])',
  // Google / YouTube consent
  'button[aria-label*="Reject all" i]',
  'button[aria-label*="Tout refuser" i]',
  'button[aria-label*="Alle ablehnen" i]',
  'form[action*="consent"] button:first-child',
  // Yahoo / AOL / Guce
  'button[name="reject"]',
  'button.reject-all',
  // Generic IDs & data attributes
  'button[id*="reject" i]',
  'button[id*="decline" i]',
  'button[id*="dismiss" i]',
  'button[aria-label*="reject" i]',
  'button[aria-label*="decline" i]',
  'button[data-action*="reject" i]',
  'button[data-action*="decline" i]',
  'a[id*="reject" i]',
  'a[id*="decline" i]',
]);

/**
 * Known banner overlay selectors to hide if persistent
 */
export const KNOWN_BANNER_CONTAINER_SELECTORS: readonly string[] = Object.freeze([
  '#onetrust-banner-sdk',
  '#onetrust-consent-sdk',
  '#CybotCookiebotDialog',
  '#qc-cmp2-container',
  '#usercentrics-root',
  '#nhsuk-cookie-banner',
  'div[data-testid="cookie-banner"]',
  '.fc-consent-root',
  '.fc-dialog-container',
  'div[id^="sp_message_container_"]',
  '.cc-banner',
  '.cookie-banner',
  '.cookie-notice',
  '.consent-banner',
  '[aria-label*="cookie" i][role="dialog"]',
  '[aria-label*="consent" i][role="dialog"]',
]);

/**
 * Common substring patterns (lowercased) indicating decline / reject / necessary-only
 */
const DECLINE_SUBSTRINGS: readonly string[] = Object.freeze([
  'decline optional cookies',
  'decline optional',
  'reject all cookies',
  'reject all',
  'reject non-essential cookies',
  'reject non-essential',
  'refuse non-essential cookies',
  'refuse non-essential',
  'reject optional',
  'deny all',
  'deny optional',
  'refuse all',
  'refuse optional',
  'do not consent',
  'dont consent',
  'do not use analytics cookies',
  'do not use analytics',
  'reject analytics cookies',
  'reject analytics',
  'block all cookies',
  'only necessary cookies',
  'only necessary',
  'necessary only',
  'essential cookies only',
  'essential only',
  'only essential',
  'strictly necessary',
  'use necessary cookies only',
  'continue without accepting',
  'continuer sans accepter',
  'tout refuser',
  'refuser tout',
  'refuser les cookies',
  'alle ablehnen',
  'alles ablehnen',
  'nur notwendige',
  'nur essenzielle',
  'rechazar todo',
  'rechazar todos',
  'rechazar opcionales',
  'solo necesarias',
  'solo necesarios',
  'rifiuta tutto',
  'rifiuta tutti',
  'solo necessari',
  'recusar todos',
  'recusar tudo',
  'nie zgadzam się',
  'odrzuć wszystko',
  'alles afwijzen',
  'alleen noodzakelijke',
]);

const SINGLE_WORD_DECLINE: readonly string[] = Object.freeze([
  'decline',
  'reject',
  'deny',
  'refuse',
  'disagree',
  'refuser',
  'ablehnen',
  'rechazar',
  'rifiuta',
  'recusar',
  'odrzuć',
  'afwijzen',
]);

/**
 * Manage / options / settings phrases for 2-step dark pattern CMPs
 */
const MANAGE_OPTIONS_SUBSTRINGS: readonly string[] = Object.freeze([
  'manage options',
  'manage preferences',
  'manage choices',
  'cookie settings',
  'cookie preferences',
  'more options',
  'customise',
  'customize',
  'gérer mes choix',
  'paramètres',
  'einstellungen verwalten',
  'optionen verwalten',
  'configurar',
  'gestisci opzioni',
  'preferências',
  'ustawienia',
]);

/**
 * Save preferences / Confirm choices phrases in Step 2 modals
 */
const SAVE_PREFERENCES_SUBSTRINGS: readonly string[] = Object.freeze([
  'confirm choices',
  'save preferences',
  'save & exit',
  'save and exit',
  'save choices',
  'save my choices',
  'confirm my choices',
  'enregistrer mes choix',
  'enregistrer',
  'auswahl speichern',
  'einstellungen speichern',
  'guardar preferencias',
  'salva preferenze',
  'salvar preferências',
]);

/**
 * Checks if a string contains cookie decline / reject intent
 */
export function isDeclineButtonText(text: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 80) return false;

  // If text contains positive accept terms without negative context, ignore
  if (
    (normalized.includes('accept all') ||
      normalized.includes('allow all') ||
      normalized.includes('accept cookies') ||
      normalized.includes('allow cookies') ||
      normalized.includes('i agree') ||
      normalized.includes('accept recommended')) &&
    !normalized.includes('without') &&
    !normalized.includes('sans')
  ) {
    return false;
  }

  // Exact single word match
  if (SINGLE_WORD_DECLINE.includes(normalized)) {
    return true;
  }

  // Multi-word substring matches
  return DECLINE_SUBSTRINGS.some((phrase) => normalized.includes(phrase));
}

/**
 * Checks if a button is a "Manage Options" / "Cookie Settings" button
 */
export function isManageOptionsButtonText(text: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 80) return false;

  if (isDeclineButtonText(normalized) || normalized.includes('accept')) return false;

  return MANAGE_OPTIONS_SUBSTRINGS.some((phrase) => normalized.includes(phrase));
}

/**
 * Checks if a button is a "Save Preferences" / "Confirm Choices" button in step 2
 */
export function isSavePreferencesButtonText(text: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  if (normalized.length === 0 || normalized.length > 80) return false;

  if (normalized.includes('accept all') || normalized.includes('allow all')) return false;

  return SAVE_PREFERENCES_SUBSTRINGS.some((phrase) => normalized.includes(phrase));
}

/**
 * Checks if an HTML attribute (id, class, aria-label) represents a decline/reject action
 */
export function isDeclineButtonAttribute(attrValue: string): boolean {
  if (!attrValue) return false;
  const val = attrValue.toLowerCase();

  if (val.includes('accept') || val.includes('allow') || val.includes('agree')) {
    return false;
  }

  return (
    val.includes('reject') ||
    val.includes('decline') ||
    val.includes('deny') ||
    val.includes('optin-decline') ||
    val.includes('refuse') ||
    val.includes('only-necessary') ||
    val.includes('necessary-only') ||
    val.includes('deny-all')
  );
}
