import { describe, it, expect } from 'vitest';
import { cleanUrl, extractDomain } from '../urlCleaner.ts';

describe('urlCleaner Service', () => {
  it('should strip Google Analytics & UTM parameters', () => {
    const dirty = 'https://example.com/article?title=test&utm_source=twitter&utm_medium=social&utm_campaign=launch';
    const cleaned = cleanUrl(dirty);
    expect(cleaned).toBe('https://example.com/article?title=test');
  });

  it('should strip Facebook and TikTok tracking tokens', () => {
    const dirty = 'https://shop.com/item/123?fbclid=IwAR2xyz&tt_medium=app&color=blue';
    const cleaned = cleanUrl(dirty);
    expect(cleaned).toBe('https://shop.com/item/123?color=blue');
  });

  it('should strip YouTube tracking tokens while preserving video ID & timestamp', () => {
    const dirty = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&si=abc12345';
    const cleaned = cleanUrl(dirty);
    expect(cleaned).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s');
  });

  it('should canonicalize Amazon product links in aggressive mode', () => {
    const dirty = 'https://www.amazon.com/Awesome-Gadget-Special-Edition/dp/B08N5WRWNW/ref=sr_1_1?keywords=gadget&qid=123';
    const cleaned = cleanUrl(dirty, { mode: 'aggressive' });
    expect(cleaned).toBe('https://www.amazon.com/dp/B08N5WRWNW');
  });

  it('should support standard vs aggressive mode', () => {
    const dirty = 'https://www.amazon.com/dp/B08N5WRWNW?utm_source=test&custom_var=1';
    const aggressive = cleanUrl(dirty, { mode: 'aggressive' });
    const standard = cleanUrl(dirty, { mode: 'standard' });
    expect(aggressive).toBe('https://www.amazon.com/dp/B08N5WRWNW');
    expect(standard).toBe('https://www.amazon.com/dp/B08N5WRWNW?custom_var=1');
  });

  it('should respect preserveTimestamps option', () => {
    const dirty = 'https://www.youtube.com/watch?v=123&t=60s&si=abc';
    const withTimestamp = cleanUrl(dirty, { preserveTimestamps: true });
    expect(withTimestamp).toBe('https://www.youtube.com/watch?v=123&t=60s');
  });

  it('should handle invalid or empty URLs gracefully', () => {
    expect(cleanUrl('')).toBe('');
    expect(cleanUrl('not a url')).toBe('not a url');
  });

  it('should extract domains cleanly', () => {
    expect(extractDomain('https://www.github.com/facebook/react')).toBe('github.com');
    expect(extractDomain('https://sub.domain.co.uk/page')).toBe('sub.domain.co.uk');
    expect(extractDomain('chrome://extensions')).toBe('Browser Internal');
    expect(extractDomain('invalid-url')).toBe('Other');
  });
});
