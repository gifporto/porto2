import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { easing } from 'maath';
import * as THREE from 'three';

const MODEL_URL = `${process.env.PUBLIC_URL || ''}/me-patung.glb`;
const WALL_Z = -0.9;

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
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const SmoothScrollPatung = ({
  heroSlotRef,
  sidebarSlotRef,
  shadowOpacity = 0.48,
  lightSensitivity = 1.2,
  torchIntensity = 55,
  modelDarkness = 0.5,
}) => {
  const { scene } = useGLTF(MODEL_URL);
  const { camera, size: viewportSize } = useThree();

  const containerRef = useRef();
  const shadowWallRef = useRef();
  const singleLightRef = useRef();
  const lightTargetRef = useRef(new THREE.Object3D());
  const pointerNormRef = useRef({ x: 0, y: 0 });

  const { clonedScene, unitScale, centerOffset } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material) {
          const matClone = child.material.clone();
          if (matClone.color) {
            matClone.color.multiplyScalar(modelDarkness);
          }
          child.material = matClone;
        }
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;

    return {
      clonedScene: clone,
      unitScale: 1 / maxDim,
      centerOffset: [-center.x, -center.y, -center.z],
    };
  }, [scene, modelDarkness]);

  useEffect(() => {
    if (singleLightRef.current && lightTargetRef.current) {
      singleLightRef.current.target = lightTargetRef.current;
    }
  }, []);

  useEffect(() => {
    const updatePointer = (clientX, clientY) => {
      const { innerWidth, innerHeight } = window;
      const nx = (clientX / Math.max(innerWidth, 1)) * 2 - 1;
      const ny = 1 - (clientY / Math.max(innerHeight, 1)) * 2;
      pointerNormRef.current = { x: nx, y: ny };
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

  const rectToWorld = (rect) => {
    const distance = camera.position.z;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const visibleHeight = 2 * Math.tan(vFov / 2) * distance;
    const visibleWidth = visibleHeight * (viewportSize.width / viewportSize.height);

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const worldX = (centerX / viewportSize.width - 0.5) * visibleWidth;
    const worldY = (0.5 - centerY / viewportSize.height) * visibleHeight;
    const worldHeight = (rect.height / viewportSize.height) * visibleHeight;

    return { worldX, worldY, worldHeight };
  };

  useFrame((_, delta) => {
    if (!containerRef.current) return;

    const heroEl = heroSlotRef?.current;
    const sidebarEl = sidebarSlotRef?.current;
    if (!heroEl) return;

    const heroRect = heroEl.getBoundingClientRect();
    const sidebarRect = sidebarEl?.getBoundingClientRect();

    const rawProgress = THREE.MathUtils.clamp(
      -heroRect.top / Math.max(window.innerHeight * 0.78, 1),
      0,
      1
    );
    const progress = rawProgress * rawProgress * (3 - 2 * rawProgress);

    const heroWorld = rectToWorld(heroRect);
    let targetX = heroWorld.worldX;
    let targetY = heroWorld.worldY;
    let targetWorldSize = heroWorld.worldHeight * 0.78;

    if (sidebarRect && sidebarRect.width > 0 && sidebarRect.height > 0) {
      const sidebarWorld = rectToWorld(sidebarRect);
      const sidebarWorldSize = sidebarWorld.worldHeight * 0.82;

      if (window.innerWidth >= 1024) {
        targetX = THREE.MathUtils.lerp(heroWorld.worldX, sidebarWorld.worldX, progress);
        targetY = THREE.MathUtils.lerp(heroWorld.worldY, sidebarWorld.worldY, progress);
        targetWorldSize = THREE.MathUtils.lerp(targetWorldSize, sidebarWorldSize, progress);
      } else if (progress >= 0.5) {
        targetX = sidebarWorld.worldX;
        targetY = sidebarWorld.worldY;
        targetWorldSize = sidebarWorldSize;
      }
    }

    const desiredScale = unitScale * targetWorldSize;

    easing.damp3(containerRef.current.position, [targetX, targetY, 0], 0.14, delta);
    easing.damp3(
      containerRef.current.scale,
      [desiredScale, desiredScale, desiredScale],
      0.14,
      delta
    );

    if (shadowWallRef.current) {
      shadowWallRef.current.position.set(targetX, targetY, WALL_Z);
    }

    // Hero (progress = 0): kanan atas (+2.6, +1.4)
    // Scroll ke bawah (progress = 1): depan kiri (-2.6, 0)
    const scrollLightOffsetX = THREE.MathUtils.lerp(1.6, -0.1, progress);
    const scrollLightOffsetY = THREE.MathUtils.lerp(0, 0, progress);

    lightTargetRef.current.position.set(targetX, targetY, 0);

    if (singleLightRef.current) {
      const desiredLightX =
        targetX + scrollLightOffsetX + pointerNormRef.current.x * lightSensitivity;
      const desiredLightY =
        targetY + scrollLightOffsetY + pointerNormRef.current.y * lightSensitivity;

      easing.damp3(
        singleLightRef.current.position,
        [desiredLightX, desiredLightY, 5.4],
        0.18,
        delta
      );
    }
  });

  return (
    <>
      <primitive object={lightTargetRef.current} />

      <spotLight
        ref={singleLightRef}
        position={[2.6, 1.4, 5.4]}
        angle={0.52}
        penumbra={0.75}
        intensity={torchIntensity}
        distance={18}
        decay={1.2}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      />

      <group ref={containerRef} rotation={[0, 0, 0]}>
        <primitive object={clonedScene} position={centerOffset} />
      </group>

      <mesh ref={shadowWallRef} position={[0, 0, WALL_Z]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <shadowMaterial transparent opacity={shadowOpacity} />
      </mesh>
    </>
  );
};

useGLTF.preload(MODEL_URL);

const SharedPatungStage = ({
  heroSlotRef,
  sidebarSlotRef,
  shadowOpacity = 0.48,
  lightSensitivity = 1.2,
  torchIntensity = 55,
  modelDarkness = 0.5,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 [&_canvas]:!pointer-events-none">
      <CanvasErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          style={{ pointerEvents: 'none' }}
          gl={{ alpha: true, antialias: true }}
          camera={{ position: [0, 0, 5.5], fov: 42 }}
        >
          <Environment preset="studio" environmentIntensity={0.04} />
          <Suspense fallback={null}>
            <SmoothScrollPatung
              heroSlotRef={heroSlotRef}
              sidebarSlotRef={sidebarSlotRef}
              shadowOpacity={shadowOpacity}
              lightSensitivity={lightSensitivity}
              torchIntensity={torchIntensity}
              modelDarkness={modelDarkness}
            />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};

export default SharedPatungStage;