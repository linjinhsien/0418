import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ClimbLocationMap } from '../ClimbLocationMap';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
}));

// Mock import.meta.env
vi.stubGlobal('import', { meta: { env: { VITE_GOOGLE_MAPS_API_KEY: 'TEST_KEY' } } });

describe('ClimbLocationMap', () => {
  it('renders null when no location data', () => {
    const { container } = render(<ClimbLocationMap locationName="" />);
    expect(container.firstChild).toBeNull();
  });

  it('uses place_id when locationId is provided', () => {
    render(<ClimbLocationMap locationName="Test Gym" locationId="ChIJ123" />);
    const iframe = screen.getByTitle('climbLocationMap.title') as HTMLIFrameElement;
    expect(iframe.src).toContain('place_id:ChIJ123');
  });

  it('uses encoded locationName when no locationId', () => {
    render(<ClimbLocationMap locationName="台北攀岩館" />);
    const iframe = screen.getByTitle('climbLocationMap.title') as HTMLIFrameElement;
    expect(iframe.src).toContain(encodeURIComponent('台北攀岩館'));
  });
});
