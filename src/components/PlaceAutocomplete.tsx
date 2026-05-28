import React, { useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin, Search } from 'lucide-react';
import { ApiTargetBlockedMapError } from '@/shared/errorTypes';
import { feloSearchService, PlaceResult } from '@/shared/feloSearchService';

interface Props {
  onPlaceSelect: (placeName: string, placeId?: string) => void;
  defaultValue?: string;
  placeholder?: string;
}

export const PlaceAutocomplete = ({ onPlaceSelect, placeholder }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const places = useMapsLibrary('places');
  const [fallbackQuery, setFallbackQuery] = useState('');
  const [fallbackResults, setFallbackResults] = useState<PlaceResult[]>([]);
  const [usingFallback, setUsingFallback] = useState(false);

  async function handleFeloSearch(query: string) {
    if (!query.trim()) return;
    try {
      const results = await feloSearchService.search(query);
      setFallbackResults(results);
    } catch (err) {
      console.warn('Felo Search failed:', err);
      setFallbackResults([]);
    }
  }

  useEffect(() => {
    if (!places || !containerRef.current) return;

    containerRef.current.innerHTML = '';

    if (!(places as any).PlaceAutocompleteElement) {
      console.warn('Google Maps PlaceAutocompleteElement unavailable, switching to fallback.');
      setUsingFallback(true);
      return;
    }

    let autocompleteElement: any;
    try {
      autocompleteElement = new (places as any).PlaceAutocompleteElement();
    } catch (err) {
      console.warn('Failed to create PlaceAutocompleteElement:', err);
      setUsingFallback(true);
      return;
    }

    if (placeholder) {
      autocompleteElement.setAttribute('placeholder', placeholder);
    }
    autocompleteElement.classList.add('premium-autocomplete-element');

    autocompleteElement.addEventListener('gmp-select', async (event: any) => {
      try {
        const placePrediction = event.placePrediction;
        if (!placePrediction) return;
        const place = placePrediction.toPlace();
        await place.fetchFields({ fields: ['displayName', 'formattedAddress'] });
        const name = place.displayName || place.formattedAddress || '';
        onPlaceSelect(name, place.id);
      } catch (err) {
        console.warn('Google Maps place fetch failed, switching to fallback:', err);
        setUsingFallback(true);
        throw new ApiTargetBlockedMapError();
      }
    });

    containerRef.current.appendChild(autocompleteElement);
  }, [places, onPlaceSelect, placeholder]);

  // Fallback UI using Felo Search
  if (usingFallback) {
    return (
      <div className="relative w-full">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 z-10 pointer-events-none" />
          <input
            value={fallbackQuery}
            onChange={e => setFallbackQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleFeloSearch(fallbackQuery)}
            placeholder={placeholder ?? '搜尋岩館（備用搜尋）'}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-slate-50 text-sm outline-none focus:border-blue-500/50"
          />
        </div>
        {fallbackResults.length > 0 && (
          <ul className="absolute z-50 w-full mt-1 bg-slate-800 border border-white/10 rounded-xl overflow-hidden shadow-xl">
            {fallbackResults.map((r, i) => (
              <li
                key={i}
                className="px-4 py-3 text-sm text-slate-200 hover:bg-white/10 cursor-pointer"
                onClick={() => {
                  onPlaceSelect(r.name, r.placeId);
                  setFallbackResults([]);
                  setFallbackQuery(r.name);
                }}
              >
                {r.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // Primary Google Maps UI
  return (
    <div className="relative w-full autocomplete-group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none icon-transition">
        <MapPin className="w-4 h-4" />
      </div>
      <div ref={containerRef} className="autocomplete-wrapper-custom" />
      <style>{`
        .autocomplete-wrapper-custom {
          width: 100%;
          min-height: 3rem;
        }
        .autocomplete-wrapper-custom gmp-place-autocomplete {
          width: 100%;
        }
        .autocomplete-wrapper-custom gmp-place-autocomplete::part(input) {
          padding: 0.75rem 1rem 0.75rem 3rem;
          border-radius: 0.75rem;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.05);
          color: #f8fafc;
          font-family: inherit;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .autocomplete-wrapper-custom gmp-place-autocomplete::part(input):focus {
          border-color: #3b82f6;
          background: rgba(255, 255, 255, 0.08);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }
        .autocomplete-group:focus-within .icon-transition {
          color: #3b82f6;
        }
      `}</style>
    </div>
  );
};
