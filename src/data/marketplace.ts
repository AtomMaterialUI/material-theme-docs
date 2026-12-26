// Download count and star rating from JetBrains Marketplace, read at build time.
export interface MarketplaceStats {
  downloads: number;
  rating: number;
}

export const PLUGIN_URL = 'https://plugins.jetbrains.com/plugin/8006-material-theme-ui';

// Shown when the Marketplace can't be reached, so the build never depends on it.
export const FALLBACK_STATS: MarketplaceStats = { downloads: 19_154_405, rating: 4.1 };

const API = 'https://plugins.jetbrains.com/api/plugins/8006';

export async function fetchMarketplaceStats(request = fetch): Promise<MarketplaceStats> {
  const get = async (url: string) => {
    const response = await request(url, { signal: AbortSignal.timeout(5000) });

    if (!response.ok) {
      throw new Error(`${url} responded ${response.status}`);
    }

    return response.json();
  };

  try {
    const [plugin, ratings] = await Promise.all([get(API), get(`${API}/rating`)]);
    const stats = { downloads: plugin.downloads, rating: ratings.meanRating };

    if (!Number.isFinite(stats.downloads) || !Number.isFinite(stats.rating)) {
      throw new Error('Unexpected Marketplace response');
    }

    return stats;
  } catch (error) {
    console.warn('Using fallback Marketplace stats:', error);

    return FALLBACK_STATS;
  }
}
