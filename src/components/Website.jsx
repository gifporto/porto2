import React, { useRef } from 'react';
import All from './All';
import HeroSection3D from './HeroSection3D';
import SharedPatungStage from './SharedPatungStage';

const Website = () => {
  const portfolioSectionRef = useRef(null);
  const heroSlotRef = useRef(null);
  const sidebarSlotRef = useRef(null);

  const handleExploreClick = () => {
    portfolioSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {/* Satu stage 3D mengambang yang bergerak dari Hero ke Sidebar */}
      <SharedPatungStage
        heroSlotRef={heroSlotRef}
        sidebarSlotRef={sidebarSlotRef}
      />

      <HeroSection3D
        heroSlotRef={heroSlotRef}
        onExploreClick={handleExploreClick}
      />

      <div ref={portfolioSectionRef} id="portfolio" className="relative z-10">
        <All sidebarSlotRef={sidebarSlotRef} />
      </div>
    </div>
  );
};

export default Website;