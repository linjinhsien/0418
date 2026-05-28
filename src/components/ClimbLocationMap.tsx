import React from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  locationName: string;
  locationId?: string | null;
}

export function ClimbLocationMap({ locationName, locationId }: Props) {
  const { t } = useTranslation();

  if (!locationName && !locationId) return null;

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;
  const q = locationId
    ? `place_id:${locationId}`
    : encodeURIComponent(locationName);
  const src = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${q}`;

  return (
    <div className="w-full h-40 md:h-52 rounded-2xl overflow-hidden border border-white/10 mt-3">
      <iframe
        title={t('climbLocationMap.title')}
        src={src}
        width="100%"
        height="100%"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
