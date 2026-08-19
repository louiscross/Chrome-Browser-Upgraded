const ZEN_STYLES_ID = 'chrome-upgraded-zen-mode-styles';

const ZEN_CSS_RULES: Record<string, string> = {
  'youtube.com': `
    /* Hide YouTube Home feed & recommendation algorithms */
    ytd-browse[page-subtype="home"] #contents,
    #related,
    ytd-watch-next-secondary-results-renderer,
    #comments {
      display: none !important;
    }
  `,
  'reddit.com': `
    /* Hide Reddit trending sidebars & distraction feeds */
    [data-testid="frontpage-sidebar"],
    #right-sidebar-container,
    aside[aria-label="Recent posts"] {
      display: none !important;
    }
  `,
  'x.com': `
    /* Hide Twitter / X Trending & Who to Follow */
    [aria-label="Timeline: Trending now"],
    [aria-label="Who to follow"],
    [data-testid="sidebarColumn"] section {
      display: none !important;
    }
  `,
  'twitter.com': `
    [aria-label="Timeline: Trending now"],
    [aria-label="Who to follow"],
    [data-testid="sidebarColumn"] section {
      display: none !important;
    }
  `,
};

/**
 * Apply or remove Zen Focus Mode CSS for the active domain
 */
export function applyZenMode(enabled: boolean, sites: readonly string[]): void {
  const currentHost = window.location.hostname.toLowerCase();
  const matchedSite = sites.find((site) => currentHost.includes(site.toLowerCase()));

  const existingStyle = document.getElementById(ZEN_STYLES_ID);

  if (!enabled || !matchedSite) {
    if (existingStyle) {
      existingStyle.remove();
    }
    return;
  }

  const css = ZEN_CSS_RULES[matchedSite] || '';
  if (!css) return;

  if (existingStyle) {
    existingStyle.textContent = css;
  } else {
    const styleEl = document.createElement('style');
    styleEl.id = ZEN_STYLES_ID;
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }
}
