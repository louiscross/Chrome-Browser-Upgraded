import type { CleanUrlMode } from '../types/index.ts';

/**
 * Comprehensive tracking parameter list stripped from URLs
 */
export const TRACKING_PARAMS: ReadonlySet<string> = new Set([
  // Google / Analytics
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
  'utm_source_platform',
  'utm_creative_format',
  'utm_marketing_tactic',
  'gclid',
  'gclsrc',
  'dclid',
  'ga_source',
  'ga_medium',
  'ga_term',
  'ga_content',
  'ga_campaign',
  'ga_place',
  
  // Facebook / Meta / Instagram
  'fbclid',
  'igshid',
  
  // Twitter / X
  'twclid',
  'ref_src',
  'ref_url',
  
  // Microsoft / Bing
  'msclkid',
  
  // TikTok
  'tt_medium',
  'tt_content',
  'is_from_webapp',
  'sender_device',
  
  // YouTube
  'si',
  'feature',
  
  // Mailchimp / HubSpot / Vero / Klaviyo
  'mc_cid',
  'mc_eid',
  '_hsenc',
  '_hsmi',
  'hsCtaTracking',
  'vero_id',
  'vero_conv',
  '_openstat',
  
  // Affiliate & Marketplace trackers
  'aff_platform',
  'aff_trace_key',
  'spm',
  'scm',
  'yclid',
  'zanpid',
  'rb_clickid',
  'wickedid',
  
  // General referrer noise
  'ref_',
  '_ga',
  '_gl',
]);

export interface CleanUrlOptions {
  readonly mode?: CleanUrlMode;
  readonly preserveTimestamps?: boolean;
}

/**
 * Clean a URL by stripping known tracking/affiliate tokens.
 * Pure function: Never mutates arguments, returns clean string.
 */
export function cleanUrl(rawUrl: string, options: CleanUrlOptions = {}): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return '';
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }

  const mode = options.mode || 'aggressive';
  const preserveTimestamps = options.preserveTimestamps !== false;

  try {
    const urlObj = new URL(trimmed);
    const isYouTube = urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be');
    const isAmazon = urlObj.hostname.includes('amazon.');

    // In aggressive mode: Clean amazon product URLs to canonical format
    if (isAmazon && mode === 'aggressive') {
      const match = urlObj.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
      if (match && match[1]) {
        urlObj.pathname = `/dp/${match[1]}`;
        urlObj.search = '';
        return urlObj.toString();
      }
    }

    const searchParams = new URLSearchParams(urlObj.search);
    const keysToDelete: string[] = [];

    searchParams.forEach((_, key) => {
      const lowerKey = key.toLowerCase();
      
      // Preserve media timestamps if option is enabled
      if (preserveTimestamps && isYouTube && (lowerKey === 't' || lowerKey === 'time_continue')) {
        return;
      }

      if (
        TRACKING_PARAMS.has(lowerKey) ||
        lowerKey.startsWith('utm_') ||
        lowerKey.startsWith('ref_')
      ) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach((key) => {
      searchParams.delete(key);
    });

    const newQuery = searchParams.toString();
    urlObj.search = newQuery ? `?${newQuery}` : '';

    return urlObj.toString();
  } catch {
    // If not a parseable URL, return original trimmed string safely
    return trimmed;
  }
}

/**
 * Extract root/display domain from URL safely
 */
export function extractDomain(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return 'Other';
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'chrome:' || parsed.protocol === 'chrome-extension:' || parsed.protocol === 'edge:' || parsed.protocol === 'brave:') {
      return 'Browser Internal';
    }
    return parsed.hostname.replace(/^www\./i, '') || 'Other';
  } catch {
    return 'Other';
  }
}
