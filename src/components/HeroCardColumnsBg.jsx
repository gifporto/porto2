import React, { useMemo } from 'react';
import dataweb from '../data/frontend.json';
import datauiux from '../data/uiux.json';
import datadesain from '../data/desain.json';
import datasertif from '../data/sertif.json';

const BASE_URL = process.env.PUBLIC_URL || '';

const resolveAssetPath = (path) => {
  if (!path || typeof path !== 'string') return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const cleanPath = path.replace(/^\.?\//, '').replace(/^public\//, '');
  return `${BASE_URL}/${cleanPath}`;
};

const buildImagesFromPortfolio = () => {
  const webImages = (Array.isArray(dataweb) ? dataweb : []).map((item, idx) => ({
    id: `web-${idx}`,
    image: resolveAssetPath(item.imageweb),
    accent: 'bg-primary/20 dark:bg-primary2/20',
  }));

  const uiuxImages = (Array.isArray(datauiux) ? datauiux : []).map((item, idx) => ({
    id: `uiux-${idx}`,
    image: resolveAssetPath(item.imageuiux),
    accent: 'bg-amber-400/20 dark:bg-amber-300/15',
  }));

  const desainImages = (Array.isArray(datadesain) ? datadesain : []).map((item, idx) => ({
    id: `desain-${idx}`,
    image: resolveAssetPath(item.imagedesain),
    accent: 'bg-sky-400/20 dark:bg-sky-300/15',
  }));

  const sertifImages = (Array.isArray(datasertif) ? datasertif : []).map((item, idx) => ({
    id: `sertif-${idx}`,
    image: resolveAssetPath(item.imagesertif),
    accent: 'bg-emerald-400/20 dark:bg-emerald-300/15',
  }));

  const combined = [...webImages, ...uiuxImages, ...desainImages, ...sertifImages].filter(
    (card) => Boolean(card.image)
  );

  if (combined.length > 0) return combined;

  return [
    { id: 'f-1', image: '', accent: 'bg-primary/25' },
    { id: 'f-2', image: '', accent: 'bg-amber-400/25' },
    { id: 'f-3', image: '', accent: 'bg-sky-400/25' },
    { id: 'f-4', image: '', accent: 'bg-emerald-400/25' },
  ];
};

const CardTile = ({ card }) => (
  <div className="mb-3 overflow-hidden rounded-xl border border-white/25 bg-white/75 shadow-sm backdrop-blur-sm dark:border-slate-700/60 dark:bg-slate-900/75">
    {card.image ? (
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
        <img
          src={card.image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="h-full w-full object-cover opacity-90"
        />
      </div>
    ) : (
      <div className={`aspect-[4/3] w-full ${card.accent}`} />
    )}
  </div>
);

const MarqueeColumn = ({ cards, direction = 'down', duration = 22, className = '' }) => {
  const repeatedCards = useMemo(() => {
    const base = cards.length >= 3 ? cards : [...cards, ...cards, ...cards];
    return [...base, ...base];
  }, [cards]);

  return (
    <div className={`relative h-full overflow-hidden ${className}`}>
      <div
        style={{
          animation: `${direction === 'down' ? 'heroCardDown' : 'heroCardUp'} ${duration}s linear infinite`,
        }}
        className="will-change-transform"
      >
        {repeatedCards.map((card, index) => (
          <CardTile key={`${card.id}-${index}`} card={card} />
        ))}
      </div>
    </div>
  );
};

const HeroCardColumnsBg = () => {
  const { col1, col2, col3 } = useMemo(() => {
    const allCards = buildImagesFromPortfolio();
    const c1 = [];
    const c2 = [];
    const c3 = [];

    allCards.forEach((card, idx) => {
      if (idx % 3 === 0) c1.push(card);
      else if (idx % 3 === 1) c2.push(card);
      else c3.push(card);
    });

    return {
      col1: c1.length ? c1 : allCards,
      col2: c2.length ? c2 : allCards,
      col3: c3.length ? c3 : allCards,
    };
  }, []);

  return (
    <div className="pointer-events-none h-screen w-full overflow-hidden opacity-55 dark:opacity-40">
      <style>{`
        @keyframes heroCardDown {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(0, -50%, 0); }
        }
        @keyframes heroCardUp {
          0% { transform: translate3d(0, -50%, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="heroCardDown"],
          [style*="heroCardUp"] {
            animation: none !important;
          }
        }
      `}</style>

      <div className="grid h-full grid-cols-2 gap-2.5 px-2.5 sm:grid-cols-3">
        <MarqueeColumn cards={col1} direction="down" duration={22} />
        <MarqueeColumn cards={col2} direction="up" duration={26} className="-mt-8" />
        <MarqueeColumn cards={col3} direction="down" duration={24} className="hidden sm:block" />
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-100/80 via-transparent to-slate-100/60 dark:from-slate-900/85 dark:via-transparent dark:to-slate-900/65" />
    </div>
  );
};

export default HeroCardColumnsBg;