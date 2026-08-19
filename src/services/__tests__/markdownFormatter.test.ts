import { describe, it, expect } from 'vitest';
import {
  sanitizeMarkdownTitle,
  formatMarkdownLink,
  formatMarkdownQuote,
} from '../markdownFormatter.ts';

describe('markdownFormatter Service', () => {
  it('should sanitize title brackets', () => {
    expect(sanitizeMarkdownTitle('Project [WIP] Update')).toBe('Project (WIP) Update');
    expect(sanitizeMarkdownTitle('')).toBe('Untitled');
  });

  it('should format clean markdown link and strip tracking parameters', () => {
    const title = 'React Docs';
    const url = 'https://react.dev/learn?utm_source=test';
    const md = formatMarkdownLink(title, url);
    expect(md).toBe('[React Docs](https://react.dev/learn)');
  });

  it('should format quote with attribution', () => {
    const text = 'Immutability prevents hidden side effects.\nKeep functions small.';
    const title = 'Coding Guidelines';
    const url = 'https://example.com/guide';
    const mdQuote = formatMarkdownQuote(text, title, url);
    
    expect(mdQuote).toContain('> Immutability prevents hidden side effects.');
    expect(mdQuote).toContain('> Keep functions small.');
    expect(mdQuote).toContain('— Source: [Coding Guidelines](https://example.com/guide)');
  });
});
