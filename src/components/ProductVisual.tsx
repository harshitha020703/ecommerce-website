import { useState } from 'react';
import type { GarmentSilhouette } from '../data/products';

interface ProductVisualProps {
  src?: string;
  alt: string;
  silhouette: GarmentSilhouette | string;
  palette: {
    backdrop: string;
    fabric: string;
    accent?: string;
    zari?: string;
  };
  viewMode?: 'photo' | 'weave' | 'silhouette';
  fabricName?: string;
  craftName?: string;
  imagePosition?: string;
  className?: string;
  priority?: boolean;
}

function GarmentSilhouetteIllustration({
  silhouette,
  fabric,
  accent,
}: {
  silhouette: string;
  fabric: string;
  accent: string;
}) {
  if (silhouette === 'formal-trousers') {
    return (
      <svg viewBox="0 0 240 320" className="h-[72%] w-auto" aria-hidden="true">
        <rect x="74" y="38" width="92" height="18" fill={fabric} stroke={accent} strokeWidth="1.2" />
        <line x1="92" y1="38" x2="92" y2="56" stroke={accent} strokeWidth="1.1" />
        <line x1="120" y1="38" x2="120" y2="56" stroke={accent} strokeWidth="1.1" />
        <line x1="148" y1="38" x2="148" y2="56" stroke={accent} strokeWidth="1.1" />
        <path
          d="M74 56 L166 56 L162 282 L130 282 L120 132 L110 282 L78 282 Z"
          fill={fabric}
          stroke={accent}
          strokeWidth="1.2"
        />
        <line x1="94" y1="74" x2="94" y2="280" stroke={accent} strokeOpacity="0.4" strokeWidth="1" />
        <line x1="146" y1="74" x2="146" y2="280" stroke={accent} strokeOpacity="0.4" strokeWidth="1" />
      </svg>
    );
  }

  if (silhouette === 'lehenga' || silhouette === 'dress' || silhouette === 'kids-frock') {
    const isKids = silhouette === 'kids-frock';
    return (
      <svg viewBox="0 0 240 320" className="h-[72%] w-auto" aria-hidden="true">
        <path
          d={
            isKids
              ? 'M88 64 L104 54 L120 62 L136 54 L152 64 L144 128 L96 128 Z'
              : 'M86 44 L104 34 L120 46 L136 34 L154 44 L142 118 L98 118 Z'
          }
          fill={fabric}
          stroke={accent}
          strokeWidth="1.2"
        />
        <path
          d={
            isKids
              ? 'M96 128 L144 128 L184 246 Q120 264 56 246 Z'
              : 'M98 118 L142 118 L188 278 Q120 292 52 278 Z'
          }
          fill={fabric}
          stroke={accent}
          strokeWidth="1.2"
        />
        <line
          x1="96"
          y1={isKids ? 128 : 118}
          x2="144"
          y2={isKids ? 128 : 118}
          stroke={accent}
          strokeWidth="1.8"
        />
        <line x1="120" y1={isKids ? 128 : 118} x2="120" y2={isKids ? 254 : 284} stroke={accent} strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 320" className="h-[72%] w-auto" aria-hidden="true">
      <path
        d="M98 44 L120 62 L142 44 L132 34 L108 34 Z"
        fill={fabric}
        stroke={accent}
        strokeWidth="1.2"
      />
      <path
        d="M70 60 L108 42 L132 42 L170 60 L192 208 L170 214 L158 124 L158 266 Q120 278 82 266 L82 124 L70 214 L48 208 Z"
        fill={fabric}
        stroke={accent}
        strokeWidth="1.2"
      />
      <line x1="120" y1="62" x2="120" y2="266" stroke={accent} strokeOpacity="0.4" strokeWidth="1" />
      {[78, 106, 134, 162, 190, 218, 246].map((y) => (
        <circle key={y} cx="120" cy={y} r="2.1" fill={accent} />
      ))}
    </svg>
  );
}

function getSilhouetteLabel(silhouette: string): string {
  switch (silhouette) {
    case 'formal-trousers':
      return 'Trousers';
    case 'casual-shirt':
      return 'Casual & Jackets';
    case 'lehenga':
      return 'Tailored Suiting';
    case 'dress':
      return 'Blazers & Dresses';
    case 'kids-frock':
      return 'Kids Western';
    default:
      return 'Formal & Jackets';
  }
}

export function ProductVisual({
  src,
  alt,
  silhouette,
  palette,
  viewMode = 'photo',
  fabricName,
  craftName,
  imagePosition,
  className = '',
  priority = false,
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);
  const accent = palette.accent ?? palette.zari ?? '#D9B26F';

  if (viewMode === 'weave') {
    return (
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#111D1B] p-5 text-[#F5EFE4] ${className}`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(217,178,111,0.06) 0px, rgba(217,178,111,0.06) 1px, transparent 1px, transparent 10px)',
        }}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3 text-[10px] uppercase tracking-[0.18em] text-[#D9B26F]">
          <span>Fabric Study</span>
          <span>{getSilhouetteLabel(silhouette)}</span>
        </div>

        <div className="my-auto flex flex-col items-center justify-center py-4">
          <div
            className="h-32 w-32 border border-[#D9B26F]/50"
            style={{
              backgroundColor: palette.fabric,
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 4px)',
            }}
          />
          <p className="mt-4 text-center font-editorial text-xl text-[#F5EFE4]">
            {fabricName ?? 'Fine Fabric Weave'}
          </p>
          {craftName && (
            <p className="mt-1 text-center text-xs text-[#A6B5B0]">
              {craftName}
            </p>
          )}
        </div>

        <div className="border-t border-white/10 pt-3 text-center text-[10px] uppercase tracking-[0.2em] text-[#A6B5B0]">
          BHAGAWAN DRESSES
        </div>
      </div>
    );
  }

  if (viewMode === 'photo' && src && !imgError) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setImgError(true)}
        style={imagePosition ? { objectPosition: imagePosition } : undefined}
        className={`h-full w-full object-cover object-top ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#111D1B] p-5 text-[#F5EFE4] ${className}`}
    >
      <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#D9B26F]">
        <span>Atelier Sketch</span>
        <span>{getSilhouetteLabel(silhouette)}</span>
      </div>

      <div className="flex flex-1 items-center justify-center w-full">
        <GarmentSilhouetteIllustration
          silhouette={silhouette}
          fabric={palette.fabric}
          accent={accent}
        />
      </div>

      <div className="w-full border-t border-white/10 pt-2 text-center">
        <span className="text-[11px] text-[#A6B5B0] truncate block">
          {alt}
        </span>
      </div>
    </div>
  );
}
