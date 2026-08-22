import { Suspense, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import InteractiveModel from './InteractiveModel';
import { useDeviceCapability } from '../../hooks/useDeviceCapability';

/* ── Camera that responds to mouse/touch movement ── */
function ResponsiveCamera() {
  const { camera } = useThree();
  const mouseTarget = useRef({ x: 0, y: 0 });
  const mouseCurrent = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => {
      const clientX = e.touches ? e.touches[0]?.clientX : e.clientX;
      const clientY = e.touches ? e.touches[0]?.clientY : e.clientY;
      if (clientX !== undefined) {
        mouseTarget.current.x = (clientX / window.innerWidth) * 2 - 1;
        mouseTarget.current.y = -(clientY / window.innerHeight) * 2 + 1;
      }
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('touchmove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('touchmove', handleMove);
    };
  }, []);

  useFrame(() => {
    mouseCurrent.current.x += (mouseTarget.current.x - mouseCurrent.current.x) * 0.03;
    mouseCurrent.current.y += (mouseTarget.current.y - mouseCurrent.current.y) * 0.03;
    camera.position.x = mouseCurrent.current.x * 0.4;
    camera.position.y = mouseCurrent.current.y * 0.25 + 0.2;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function HeroScene({ scrollProgress = 0 }) {
  const { pixelRatio, particleCount } = useDeviceCapability();

  return (
    <Canvas
      dpr={[1, Math.min(pixelRatio, 2)]}
      camera={{ position: [0, 0.2, 6], fov: 45 }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'auto',
      }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
    >
      {/* Camera parallax */}
      <ResponsiveCamera />

      {/* Lighting tuned for frosted glass crystal */}
      <ambientLight intensity={0.55} />

      {/* Key light — top right */}
      <directionalLight position={[4, 6, 3]} intensity={1.0} color="#ffffff" />

      {/* Fill — left side */}
      <directionalLight position={[-5, 1, 2]} intensity={0.3} color="#dddddd" />

      {/* Strong back light — shines THROUGH the glass core */}
      <pointLight position={[0, 0, -6]} intensity={1.8} color="#ffffff" distance={20} />

      {/* Subtle under-glow */}
      <pointLight position={[0, -4, 2]} intensity={0.35} color="#aaaaaa" distance={12} />

      {/* Main model */}
      <Suspense fallback={null}>
        <InteractiveModel
          scrollProgress={scrollProgress}
          particleCount={particleCount}
        />
      </Suspense>

      {/* Light depth fog */}
      <fog attach="fog" args={['#050505', 8, 24]} />
    </Canvas>
  );
}