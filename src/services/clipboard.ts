/**
 * Safe clipboard copy utility with legacy fallback for unfocused documents
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // Modern asynchronous Clipboard API
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && document.hasFocus && document.hasFocus()) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}

  // Fallback using execCommand for unfocused documents or background context
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-999999px';
    textarea.style.top = '-999999px';
    textarea.setAttribute('readonly', '');
    document.body.appendChild(textarea);

    textarea.focus();
    textarea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textarea);
    return successful;
  } catch {
    return false;
  }
}
