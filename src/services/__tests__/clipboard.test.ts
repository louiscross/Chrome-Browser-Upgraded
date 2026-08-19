import { describe, it, expect } from 'vitest';
import { copyToClipboard } from '../clipboard.ts';

describe('clipboard service', () => {
  it('returns false on empty string', async () => {
    const result = await copyToClipboard('');
    expect(result).toBe(false);
  });

  it('handles clipboard write gracefully', async () => {
    const result = await copyToClipboard('https://example.com');
    expect(typeof result).toBe('boolean');
  });
});
