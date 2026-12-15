import React from 'react';
import { TypeAnimation } from 'react-type-animation';

const HeroSection3D = ({ onExploreClick, onArchiveClick, heroSlotRef }) => {
  return (
    <section className="relative z-10 flex min-h-screen w-full items-center overflow-hidden px-6 py-12 transition-all duration-500 ease-in lg:px-14">
      {/* Aksen dekoratif latar belakang */}
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-12">
        {/* Kolom Kiri: Konten Teks & CTA */}
        <div className="space-y-5 lg:col-span-7">
          <span className="inline-block rounded-full bg-primary/15 px-3.5 py-1 text-xs font-semibold text-primary dark:bg-primary2/15 dark:text-primary2">
            Interactive 3D Portfolio
          </span>

          <h1 className="text-3xl font-bold leading-tight text-dark dark:text-white sm:text-4xl lg:text-5xl">
            Taufiq Aditya Putra
          </h1>

          <div className="min-h-[32px] text-lg font-semibold text-primary dark:text-primary2 sm:text-xl">
            <TypeAnimation
              sequence={[
                'FrontEnd Developer',
                1200,
                'UI/UX Designer',
                1200,
                'Graphic Designer',
                1200,
                'Social Media Specialist',
                1200,
              ]}
              wrapper="span"
              speed={50}
              repeat={Infinity}
            />
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-secondary sm:text-base">
            Lulusan Sarjana Ilmu Komputer yang berfokus membangun antarmuka web responsif,
            pengalaman pengguna yang intuitif, serta desain visual dan identitas merek yang komunikatif.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {onExploreClick ? (
              <button
                type="button"
                onClick={onExploreClick}
                className="more-btn cursor-pointer"
              >
                Lihat Portofolio
              </button>
            ) : (
              <a href="#portfolio" className="more-btn">
                Lihat Portofolio
              </a>
            )}

            <a
              href="https://drive.google.com/drive/folders/1M_XfxosvBDx4xMqYK0prS2Ku7xGkSZ0p?usp=drive_link"
              target="_blank"
              rel="noreferrer"
              onClick={onArchiveClick}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-dark transition hover:border-primary hover:text-primary dark:border-slate-700 dark:text-white dark:hover:border-primary2 dark:hover:text-primary2"
            >
              My Archive
            </a>
          </div>
        </div>

        {/* Kolom Kanan: Anchor Slot Posisi Awal 3D */}
        <div className="lg:col-span-5">
          <div
            ref={heroSlotRef}
            className="relative h-[340px] w-full overflow-hidden rounded-2xl sm:h-[400px] lg:h-[450px]"
          >
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onExploreClick}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-xs font-medium text-secondary transition hover:text-primary dark:hover:text-primary2"
      >
        Scroll ke bawah ↓
      </button>
    </section>
  );
};

export default HeroSection3D;