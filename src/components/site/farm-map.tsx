"use client";

// Farm location map. Loads the OpenStreetMap embed only when the visitor asks,
// so the Contact page stays light on slow data and nothing is sent to a map
// provider until then.

import { useState } from "react";

export default function FarmMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const [show, setShow] = useState(false);
  const d = 0.008;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik&marker=${lat},${lng}`;

  if (!show)
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-4 rounded border border-line bg-paper p-6 text-center">
        <p className="text-center text-lg">{label}</p>
        <button
          type="button"
          onClick={() => setShow(true)}
          className="min-h-12 rounded border border-volta px-6 text-base font-semibold text-volta hover:bg-teal-50"
        >
          Show the map
        </button>
        <p className="text-center text-sm text-ink-muted">Loads a map from OpenStreetMap.</p>
      </div>
    );

  return (
    <iframe
      title={`Map showing ${label}`}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="aspect-[4/3] w-full rounded border border-line"
    />
  );
}
