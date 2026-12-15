import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, useGLTF } from '@react-three/drei';
import { easing } from 'maath';
import * as THREE from 'three';

const DEFAULT_MODEL_URL = `${process.env.PUBLIC_URL || ''}/me-patung.glb`;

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

const CameraRig3D = ({ children }) => {
  const groupRef = useRef();
  const pointerXRef = useRef(0);

  useEffect(() => {
    const updatePointer = (clientX) => {
      const { innerWidth } = window;
      pointerXRef.current = (clientX / innerWidth) * 1.2 - 0.6;
    };

    const handleMouseMove = (event) => updatePointer(event.clientX);
    const handleTouchMove = (event) => {
      if (event.touches.length > 0) {
        updatePointer(event.touches[0].clientX);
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
      [0, pointerXRef.current, 0],
      0.25,
      delta
    );
  });

  return <group ref={groupRef}>{children}</group>;
};

const PatungModel = ({
  modelUrl = DEFAULT_MODEL_URL,
  targetHeight = 3.2,
  scaleMultiplier = 1,
  offsetPosition = [0, 0, 0],
}) => {
  const { scene } = useGLTF(modelUrl);
  const spinRef = useRef();

  const { clonedScene, autoScale, centerOffset } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();

    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const computedScale = targetHeight / maxDim;

    return {
      clonedScene: clone,
      autoScale: computedScale,
      centerOffset: [-center.x, -center.y, -center.z],
    };
  }, [scene, targetHeight]);

  useFrame((_, delta) => {
    if (spinRef.current) {
      spinRef.current.rotation.y += delta * 0.45;
    }
  });

  const finalScale = autoScale * scaleMultiplier;

  return (
    <group position={offsetPosition}>
      <group ref={spinRef} scale={[finalScale, finalScale, finalScale]}>
        <primitive object={clonedScene} position={centerOffset} />
      </group>
    </group>
  );
};

useGLTF.preload(DEFAULT_MODEL_URL);

const Patung3DViewer = ({
  className = 'w-44 h-44 mx-auto',
  modelUrl = DEFAULT_MODEL_URL,
  modelScale = 1,
  modelPosition = [0, 0, 0],
  shadowOpacity = 0.28,
}) => {
  return (
    <div className={className}>
      <CanvasErrorBoundary>
        <Canvas
          shadows
          gl={{ alpha: true, antialias: true }}
          camera={{ position: [0, 0, 5.2], fov: 40 }}
        >
          <ambientLight intensity={1.0} />
          <directionalLight
            position={[3.2, 1.4, 5]}
            intensity={1.3}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-near={0.5}
            shadow-camera-far={15}
            shadow-camera-left={-3}
            shadow-camera-right={3}
            shadow-camera-top={3}
            shadow-camera-bottom={-3}
            shadow-bias={-0.0005}
          />
          <Environment preset="city" />

          {/* Bidang penerima bayangan di belakang patung */}
          <mesh position={[0, 0, -1.6]} receiveShadow>
            <planeGeometry args={[8, 8]} />
            <shadowMaterial transparent opacity={shadowOpacity} />
          </mesh>

          <Suspense fallback={null}>
            <CameraRig3D>
              <PatungModel
                modelUrl={modelUrl}
                scaleMultiplier={modelScale}
                offsetPosition={modelPosition}
              />
            </CameraRig3D>
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};

export default Patung3DViewer;