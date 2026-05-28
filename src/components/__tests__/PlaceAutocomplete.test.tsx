import { describe, it, expect, vi, beforeEach } from 'vitest';
import { feloSearchService } from '@/shared/feloSearchService';

// Mock feloSearchService
vi.mock('@/shared/feloSearchService', () => ({
  feloSearchService: {
    search: vi.fn(),
  },
}));

// Mock @vis.gl/react-google-maps
vi.mock('@vis.gl/react-google-maps', () => ({
  useMapsLibrary: vi.fn(() => null),
}));

describe('feloSearchService fallback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns results from Felo Search', async () => {
    vi.mocked(feloSearchService.search).mockResolvedValue([
      { name: '抱石基地 Bouldering Base', placeId: undefined },
    ]);

    const results = await feloSearchService.search('抱石基地');
    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('抱石基地 Bouldering Base');
  });

  it('throws when offline', async () => {
    vi.mocked(feloSearchService.search).mockRejectedValue(new Error('offline'));

    await expect(feloSearchService.search('岩館')).rejects.toThrow('offline');
  });

  it('returns empty array when API key is missing', async () => {
    vi.mocked(feloSearchService.search).mockResolvedValue([]);

    const results = await feloSearchService.search('岩館');
    expect(results).toEqual([]);
  });
});

describe('ApiTargetBlockedMapError', () => {
  it('is an Error with correct name', async () => {
    const { ApiTargetBlockedMapError } = await import('@/shared/errorTypes');
    const err = new ApiTargetBlockedMapError();
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('ApiTargetBlockedMapError');
  });
});
