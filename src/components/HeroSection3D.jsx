import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { TypeAnimation } from 'react-type-animation';
import { easing } from 'maath';

const MODEL_URL = `${process.env.PUBLIC_URL || ''}/robocat.glb`;

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('3D Canvas error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-slate-100/80 p-6 text-center text-sm text-secondary dark:border-primary2/40 dark:bg-slate-800/60">
          Model 3D tidak dapat dimuat pada perangkat atau browser ini.
        </div>
      );
    }
    return this.props.children;
  }
}

const CameraRig3D = ({ children }) => {
  const groupRef = useRef();
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const updatePointer = (clientX, clientY) => {
      const { innerWidth, innerHeight } = window;
      pointerRef.current = {
        x: (clientX / innerWidth) * 1.5 - 0.5,
        y: -(clientY / innerHeight) * 1.5 + 0.5,
      };
    };

    const handleMouseMove = (event) => {
      updatePointer(event.clientX, event.clientY);
    };

    const handleTouchMove = (event) => {
      if (event.touches.length > 0) {
        updatePointer(event.touches[0].clientX, event.touches[0].clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    easing.dampE(
      groupRef.current.rotation,
      [pointerRef.current.y, pointerRef.current.x, 0],
      0.2,
      delta
    );
    groupRef.current.rotation.y += delta * 0.5;
  });

  return <group ref={groupRef}>{children}</group>;
};

const RobocatModel = () => {
  const { nodes, materials } = useGLTF(MODEL_URL);
  const [scale, setScale] = useState([0.005, 0.005, 0.005]);
  const modelRef = useRef();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setScale([0.004, 0.004, 0.004]);
      } else {
        setScale([0.005, 0.005, 0.005]);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useFrame((_, delta) => {
    if (modelRef.current) {
      modelRef.current.rotation.y += delta * 0.35;
    }
  });

  const meshNodes = Object.values(nodes || {}).filter((node) => node.isMesh);

  return (
    <group ref={modelRef} scale={scale} position={[0, 0, 0]}>
      {nodes?.defaultMaterial_1?.geometry ? (
        <mesh
          geometry={nodes.defaultMaterial_1.geometry}
          material={materials?.wire_134006006}
        />
      ) : (
        meshNodes.map((meshNode, index) => (
          <mesh
            key={meshNode.uuid || index}
            geometry={meshNode.geometry}
            material={meshNode.material || materials?.wire_134006006}
          />
        ))
      )}
    </group>
  );
};

useGLTF.preload(MODEL_URL);

const HeroSection3D = ({ onExploreClick, onArchiveClick }) => {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-6 py-10 shadow-sm transition-all duration-500 ease-in dark:border-slate-800 dark:bg-dark lg:px-10 lg:py-14">
      {/* Aksen dekoratif latar belakang */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-2xl dark:bg-primary2/15" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-2xl dark:bg-primary2/10" />

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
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

        {/* Kolom Kanan: Viewport 3D Robocat */}
        <div className="lg:col-span-5">
          <div className="relative h-[320px] w-full overflow-hidden rounded-2xl bg-slate-100/90 dark:bg-slate-800/70 sm:h-[380px] lg:h-[420px]">
            <CanvasErrorBoundary>
              <Canvas camera={{ position: [0, 0, -10], fov: 50 }}>
                <ambientLight intensity={1.0} />
                <Environment preset="city" />
                <Suspense fallback={null}>
                  <CameraRig3D>
                    <RobocatModel />
                  </CameraRig3D>
                </Suspense>
              </Canvas>
            </CanvasErrorBoundary>

            <span className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-white/80 px-2.5 py-1 text-[11px] font-medium text-secondary backdrop-blur dark:bg-slate-900/80">
              Gerakkan kursor atau sentuh untuk memutar model 3D
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection3D;