import { expect, test } from '@playwright/test';
import { FALLBACK_STATS, fetchMarketplaceStats } from '../src/data/marketplace';

const respond = (bodies: Record<string, unknown>, status = 200) =>
  (async (url: string | URL | Request) =>
    Response.json(bodies[String(url).endsWith('/rating') ? 'rating' : 'plugin'], {
      status,
    })) as typeof fetch;

test.describe('Marketplace stats', () => {
  test('uses the live numbers', async () => {
    const stats = await fetchMarketplaceStats(
      respond({ plugin: { downloads: 23_456_789 }, rating: { meanRating: 4.55 } }),
    );

    expect(stats).toEqual({ downloads: 23_456_789, rating: 4.55 });
  });

  test('falls back when the Marketplace is unreachable', async () => {
    const stats = await fetchMarketplaceStats((async () => {
      throw new Error('offline');
    }) as typeof fetch);

    expect(stats).toEqual(FALLBACK_STATS);
  });

  test('falls back on an error status or an unexpected body', async () => {
    const bodies = { plugin: { downloads: 1 }, rating: { meanRating: 1 } };

    expect(await fetchMarketplaceStats(respond(bodies, 503))).toEqual(FALLBACK_STATS);
    expect(await fetchMarketplaceStats(respond({ plugin: {}, rating: {} }))).toEqual(
      FALLBACK_STATS,
    );
  });
});
