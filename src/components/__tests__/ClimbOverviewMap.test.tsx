import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ClimbOverviewMap } from '../ClimbOverviewMap';
import { Climb } from '@/climbs/types';

// Mock @vis.gl/react-google-maps
vi.mock('@vis.gl/react-google-maps', () => ({
  Map: ({ children }: any) => <div data-testid="map">{children}</div>,
  AdvancedMarker: ({ onClick, children }: any) => (
    <div data-testid="marker" onClick={onClick}>{children}</div>
  ),
  useMap: () => ({ panTo: vi.fn(), setZoom: vi.fn(), fitBounds: vi.fn() }),
  useMapsLibrary: () => null,
}));

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

const makeClimb = (overrides: Partial<Climb> = {}): Climb => ({
  id: '1',
  routeName: 'Test Route',
  grade: 'V4',
  gradeSystem: 'v-scale',
  gradeWarning: false,
  date: '2026-01-01',
  result: 'sent',
  createdAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

describe('ClimbOverviewMap', () => {
  it('returns null when no climbs have location data', () => {
    const { container } = render(
      <ClimbOverviewMap
        climbs={[makeClimb()]}
        onMarkerClick={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders map when at least one climb has location', () => {
    render(
      <ClimbOverviewMap
        climbs={[makeClimb({ location: '抱石基地', locationId: 'place123' })]}
        onMarkerClick={vi.fn()}
      />
    );
    expect(screen.getByTestId('map')).toBeTruthy();
  });

  it('renders map when climb has location name only (no locationId)', () => {
    render(
      <ClimbOverviewMap
        climbs={[makeClimb({ location: '岩館' })]}
        onMarkerClick={vi.fn()}
      />
    );
    expect(screen.getByTestId('map')).toBeTruthy();
  });

  it('shows i18n mapTitle label', () => {
    render(
      <ClimbOverviewMap
        climbs={[makeClimb({ location: '岩館' })]}
        onMarkerClick={vi.fn()}
      />
    );
    expect(screen.getByText('climbList.mapTitle')).toBeTruthy();
  });
});
