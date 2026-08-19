import { describe, it, expect } from 'vitest';
import { calculateFuzzyScore, fuzzySearch } from '../fuzzySearch.ts';

describe('fuzzySearch Service', () => {
  it('should calculate exact match as highest score', () => {
    const exact = calculateFuzzyScore('youtube', 'youtube');
    const prefix = calculateFuzzyScore('you', 'youtube');
    const middle = calculateFuzzyScore('tube', 'youtube');

    expect(exact).toBeGreaterThan(prefix);
    expect(prefix).toBeGreaterThan(middle);
  });

  it('should reject noisy distant matches like "morocco" on unrelated URLs', () => {
    // Unrelated URL with scattered letters m, o, r, o, c, c, o
    const unrelated = 'https://amazon.com/products/order-confirmation/controller-manager';
    const score = calculateFuzzyScore('morocco', unrelated);
    expect(score).toBe(0);
  });

  it('should accurately match target keyword in titles and domains', () => {
    const targetTitle = 'Trip to Morocco - Flight & Hotel Booking';
    const score = calculateFuzzyScore('morocco', targetTitle);
    expect(score).toBeGreaterThan(1000);
  });

  it('should rank items by match quality', () => {
    const tabs = [
      { id: 1, title: 'GitHub - Pull Requests', url: 'https://github.com/pulls' },
      { id: 2, title: 'Google Search', url: 'https://google.com' },
      { id: 3, title: 'Git Documentation', url: 'https://git-scm.com/docs' },
    ];

    const results = fuzzySearch(tabs, 'git', (tab) => [tab.title, tab.url]);

    expect(results.length).toBe(2);
    expect(results.map((r) => r.id)).toContain(1);
    expect(results.map((r) => r.id)).toContain(3);
    expect(results.map((r) => r.id)).not.toContain(2);
  });

  it('should support multi-token queries like "morocco hotel"', () => {
    const items = [
      { id: 1, title: 'Morocco Hotel Reservation', domain: 'booking.com' },
      { id: 2, title: 'Morocco Travel Guide', domain: 'lonelyplanet.com' },
      { id: 3, title: 'Paris Hotel Discounts', domain: 'hotels.com' },
    ];

    const results = fuzzySearch(items, 'morocco hotel', (item) => [item.title, item.domain]);
    expect(results.length).toBe(1);
    expect(results[0].id).toBe(1);
  });

  it('should match common acronyms (e.g. "gm" -> "Google Maps")', () => {
    const items = [
      { id: 1, title: 'Google Maps', domain: 'maps.google.com' },
      { id: 2, title: 'GitHub Issues', domain: 'github.com' },
    ];

    const results = fuzzySearch(items, 'gm', (item) => [item.title, item.domain]);
    expect(results.length).toBe(1);
    expect(results[0].id).toBe(1);
  });

  it('should return all items when query is empty', () => {
    const items = ['apple', 'banana', 'cherry'];
    const results = fuzzySearch(items, '', (item) => [item]);
    expect(results).toEqual(items);
  });
});
