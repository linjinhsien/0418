import { ApiTargetBlockedMapError } from './errorTypes';

export interface PlaceResult {
  name: string;
  placeId?: string;
  lat?: number;
  lng?: number;
}

const FELO_API_URL = 'https://api.felo.ai/search/threads';

export const feloSearchService = {
  async search(query: string): Promise<PlaceResult[]> {
    if (!navigator.onLine) {
      throw new ApiTargetBlockedMapError('offline');
    }

    const apiKey = import.meta.env.VITE_FELO_API_KEY;
    if (!apiKey) {
      console.warn('VITE_FELO_API_KEY not set, returning empty results');
      return [];
    }

    const response = await fetch(FELO_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ query, search_depth: 'basic' }),
    });

    if (!response.ok) {
      throw new ApiTargetBlockedMapError(`Felo Search error: ${response.status}`);
    }

    const data = await response.json();
    // Felo returns results in data.results array
    const results: PlaceResult[] = (data.results ?? []).slice(0, 5).map((r: any) => ({
      name: r.title ?? r.url ?? query,
      placeId: undefined,
      lat: undefined,
      lng: undefined,
    }));

    return results;
  },
};
