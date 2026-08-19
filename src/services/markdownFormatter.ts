import { cleanUrl } from './urlCleaner.ts';

/**
 * Sanitize title for Markdown link brackets to avoid syntax breakages
 */
export function sanitizeMarkdownTitle(title: string): string {
  if (!title) return 'Untitled';
  return title.replace(/\[/g, '(').replace(/\]/g, ')').trim();
}

/**
 * Format page as clean markdown link: [Title](URL)
 */
export function formatMarkdownLink(
  title: string,
  rawUrl: string,
  options: { cleanTracking?: boolean } = { cleanTracking: true }
): string {
  const safeTitle = sanitizeMarkdownTitle(title);
  const targetUrl = options.cleanTracking ? cleanUrl(rawUrl) : rawUrl.trim();
  return `[${safeTitle}](${targetUrl})`;
}

/**
 * Format selected text snippet with citation and backlink
 */
export function formatMarkdownQuote(
  selectedText: string,
  pageTitle: string,
  rawUrl: string
): string {
  const trimmedText = selectedText ? selectedText.trim() : '';
  if (!trimmedText) {
    return formatMarkdownLink(pageTitle, rawUrl);
  }

  const quoted = trimmedText
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n');

  const citation = formatMarkdownLink(pageTitle, rawUrl);
  return `${quoted}\n\n— Source: ${citation}`;
}
