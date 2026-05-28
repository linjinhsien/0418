import React, { useEffect, useState, useCallback } from 'react';
import { Map, AdvancedMarker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useTranslation } from 'react-i18next';
import { Climb } from '@/climbs/types';

interface Props {
  climbs: Climb[];
  activeId?: string | null;
  onMarkerClick: (id: string) => void;
}

interface LatLng { lat: number; lng: number }

// Inner component that has access to the map instance
function OverviewMapInner({ climbs, activeId, onMarkerClick }: Props) {
  const map = useMap();
  const places = useMapsLibrary('places');
  const [positions, setPositions] = useState<Record<string, LatLng>>({});

  // Resolve all climb locations to LatLng, cached in state
  useEffect(() => {
    if (!places) return;
    const climbsWithLocation = climbs.filter(c => c.location || c.locationId);
    if (climbsWithLocation.length === 0) return;

    async function resolveAll() {
      const { Place } = await (window as any).google.maps.importLibrary('places');
      const resolved: Record<string, LatLng> = {};

      await Promise.allSettled(
        climbsWithLocation.map(async (c) => {
          if (positions[c.id]) return; // already cached
          try {
            if (c.locationId) {
              const place = new Place({ id: c.locationId });
              await place.fetchFields({ fields: ['location'] });
              if (place.location) resolved[c.id] = place.location.toJSON();
            } else if (c.location) {
              const { places: found } = await Place.searchByText({
                textQuery: c.location,
                fields: ['location'],
                maxResultCount: 1,
              });
              if (found?.[0]?.location) resolved[c.id] = found[0].location.toJSON();
            }
          } catch {
            // skip unresolvable location
          }
        })
      );

      if (Object.keys(resolved).length > 0) {
        setPositions(prev => ({ ...prev, ...resolved }));
      }
    }

    resolveAll();
  }, [places, climbs]); // eslint-disable-line react-hooks/exhaustive-deps

  // T003: fit bounds when positions change
  useEffect(() => {
    if (!map || Object.keys(positions).length === 0) return;
    const bounds = new (window as any).google.maps.LatLngBounds();
    Object.values(positions).forEach(pos => bounds.extend(pos));
    map.fitBounds(bounds, 60);
  }, [map, positions]);

  // T007: pan+zoom when activeId changes
  useEffect(() => {
    if (!map || !activeId || !positions[activeId]) return;
    map.panTo(positions[activeId]);
    map.setZoom(15);
  }, [map, activeId, positions]);

  return (
    <>
      {Object.entries(positions).map(([id, pos]) => (
        <AdvancedMarker
          key={id}
          position={pos}
          onClick={() => onMarkerClick(id)}
          title={climbs.find(c => c.id === id)?.location ?? ''}
        >
          {/* T004: active marker = blue pin, others = default */}
          {activeId === id ? (
            <div style={{
              width: 16, height: 16, borderRadius: '50%',
              background: '#3b82f6', border: '3px solid white',
              boxShadow: '0 0 0 3px rgba(59,130,246,0.4)',
            }} />
          ) : (
            <div style={{
              width: 12, height: 12, borderRadius: '50%',
              background: '#94a3b8', border: '2px solid white',
            }} />
          )}
        </AdvancedMarker>
      ))}
    </>
  );
}

export function ClimbOverviewMap({ climbs, activeId, onMarkerClick }: Props) {
  const { t } = useTranslation();
  const hasLocations = climbs.some(c => c.location || c.locationId);

  // T001: return null when no location data (FR-004)
  if (!hasLocations) return null;

  return (
    <div className="w-full">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 pl-1">
        {t('climbList.mapTitle')}
      </p>
      <div className="w-full h-48 md:h-72 rounded-2xl overflow-hidden border border-white/10 shadow-inner bg-slate-900">
        <Map
          defaultCenter={{ lat: 23.6, lng: 121 }}
          defaultZoom={7}
          mapId="df149255a011a687"
          disableDefaultUI={true}
        >
          <OverviewMapInner
            climbs={climbs}
            activeId={activeId}
            onMarkerClick={onMarkerClick}
          />
        </Map>
      </div>
    </div>
  );
}
