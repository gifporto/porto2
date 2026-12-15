import React, { useEffect, useState, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';

const MODEL_PATH = `${process.env.PUBLIC_URL || ''}/robocat.glb`;

const Shirt = () => {
  const { nodes, materials } = useGLTF(MODEL_PATH);
  const [scale, setScale] = useState([0.005, 0.005, 0.005]);
  const groupRef = useRef();

  useEffect(() => {
    console.log('GLTF nodes:', nodes);
    console.log('GLTF materials:', materials);
  }, [nodes, materials]);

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
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <group ref={groupRef} scale={scale} position={[0, 0, 0]}>
      <mesh
        geometry={nodes.defaultMaterial_1?.geometry}
        material={materials.wire_134006006}
      />
    </group>
  );
};

useGLTF.preload(MODEL_PATH);

export default Shirt;