import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function ParcelModel({ stage }) {
  const parcel = useRef();
  const flaps = useRef([]);
  const truck = useRef();
  const sealed = ['sealing', 'label', 'dispatch', 'success'].includes(stage);
  const dispatched = ['dispatch', 'success'].includes(stage);

  useFrame((state, delta) => {
    const reduceMotion = document.documentElement.classList.contains('reduce-motion');
    if (parcel.current) {
      const target = dispatched ? 1.4 : 0;
      const rotationY = state.pointer.x * 0.22 + (reduceMotion ? 0 : state.clock.elapsedTime * 0.08);
      parcel.current.rotation.y = THREE.MathUtils.damp(parcel.current.rotation.y, rotationY, 3, delta);
      parcel.current.rotation.x = THREE.MathUtils.damp(parcel.current.rotation.x, reduceMotion ? 0 : -state.pointer.y * 0.08, 3, delta);
      if (reduceMotion) {
        parcel.current.position.x = target;
      } else {
        parcel.current.position.x = THREE.MathUtils.damp(parcel.current.position.x, target, 2, delta);
      }
    }
    flaps.current.forEach((flap, index) => {
      if (flap) {
        const openAngle = index === 0 || index === 3 ? -Math.PI / 2 : Math.PI / 2;
        const axis = index < 2 ? 'x' : 'z';
        const target = sealed ? 0 : openAngle;
        flap.rotation[axis] = reduceMotion ? target : THREE.MathUtils.damp(flap.rotation[axis], target, 3, delta);
      }
    });
    if (truck.current) {
      const target = dispatched ? 0.2 : 2.8;
      truck.current.position.x = reduceMotion ? target : THREE.MathUtils.damp(truck.current.position.x, target, 2, delta);
    }
  });

  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <group ref={parcel} position={[-0.55, -0.02, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.45, 1.12, 1.2]} />
          <meshStandardMaterial color="#c98b50" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0, 0.604]}>
          <boxGeometry args={[0.12, 1.11, 0.012]} />
          <meshStandardMaterial color="#f0c780" roughness={0.62} />
        </mesh>
        <group ref={node => { flaps.current[0] = node; }} position={[0, 0.56, 0.58]}>
          <mesh position={[0, 0, -0.28]}>
            <boxGeometry args={[1.45, 0.06, 0.58]} />
            <meshStandardMaterial color="#dca568" roughness={0.74} />
          </mesh>
        </group>
        <group ref={node => { flaps.current[1] = node; }} position={[0, 0.56, -0.58]}>
          <mesh position={[0, 0, 0.28]}>
            <boxGeometry args={[1.45, 0.06, 0.58]} />
            <meshStandardMaterial color="#bd7d43" roughness={0.74} />
          </mesh>
        </group>
        <group ref={node => { flaps.current[2] = node; }} position={[0.7, 0.56, 0]}>
          <mesh position={[-0.28, 0, 0]}>
            <boxGeometry args={[0.58, 0.06, 1.16]} />
            <meshStandardMaterial color="#c98b50" roughness={0.74} />
          </mesh>
        </group>
        <group ref={node => { flaps.current[3] = node; }} position={[-0.7, 0.56, 0]}>
          <mesh position={[0.28, 0, 0]}>
            <boxGeometry args={[0.58, 0.06, 1.16]} />
            <meshStandardMaterial color="#d6a065" roughness={0.74} />
          </mesh>
        </group>
        {['label', 'dispatch', 'success'].includes(stage) && (
          <mesh position={[0.02, 0.57, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.57, 0.36, 0.025]} />
            <meshStandardMaterial color="#fffdf8" roughness={0.4} />
          </mesh>
        )}
      </group>
      {dispatched && (
        <group ref={truck} position={[2.8, -0.22, -0.2]}>
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[1.3, 0.76, 0.82]} />
            <meshStandardMaterial color="#3478f6" roughness={0.52} />
          </mesh>
          <mesh position={[0.83, 0, 0]}>
            <boxGeometry args={[0.5, 0.56, 0.82]} />
            <meshStandardMaterial color="#255ec8" roughness={0.5} />
          </mesh>
          <mesh position={[0.9, 0.13, 0.42]}>
            <boxGeometry args={[0.25, 0.2, 0.025]} />
            <meshStandardMaterial color="#c6e7ff" roughness={0.24} />
          </mesh>
          {[-0.36, 0.72].map(x => (
            <mesh key={x} position={[x, -0.34, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.09, 20]} />
              <meshStandardMaterial color="#263448" roughness={0.85} />
            </mesh>
          ))}
        </group>
      )}
      <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.8, 48]} />
        <meshBasicMaterial color="#eaf0fb" />
      </mesh>
    </>
  );
}

export default function ParcelCanvas({ stage }) {
  return <Canvas camera={{ position: [3.1, 2.2, 4.2], fov: 40 }} dpr={[1, 1.5]}><ParcelModel stage={stage} /></Canvas>;
}
