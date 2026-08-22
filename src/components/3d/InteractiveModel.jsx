import { useRef, useState, useMemo, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import * as THREE from 'three';

/* ══════════════════════════════════════════════
   BINARY ORBIT RING
   — binary tokens flying in a tilted ring around the crystal
══════════════════════════════════════════════ */
const BINARY_TOKENS = ['01', '10', '1010', '0011', '1100', '0101', '11', '00', '1001', '0110', '111', '000'];

function BinaryOrbitRing({ radius = 2.35, speed = 0.28, tiltX = 0.35 }) {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * speed;
      groupRef.current.rotation.x = tiltX;
    }
  });

  return (
    <group ref={groupRef}>
      {BINARY_TOKENS.map((token, i) => {
        const angle = (i / BINARY_TOKENS.length) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(angle * 0.5) * 0.4;
        return (
          <Text
            key={i}
            position={[x, y, z]}
            fontSize={0.18}
            color="#ffffff"
            fillOpacity={0.45}
            anchorX="center"
            anchorY="middle"
            font="https://fonts.gstatic.com/s/roboto/v32/KFOmCnqEu92Fr1Mu4mxP.ttf"
          >
            {token}
          </Text>
        );
      })}
    </group>
  );
}

/* ══════════════════════════════════════════════
   FLOATING CODE SYMBOLS
   — </>, {}, [], => at outer positions
══════════════════════════════════════════════ */
const CODE_GLYPHS = [
  { symbol: '</>', radius: 3.1, angleOffset: 0,                 speed: 0.11,  y:  0.2, size: 0.28, opacity: 0.35 },
  { symbol: '{ }', radius: 3.3, angleOffset: Math.PI / 2,       speed: -0.09, y: -0.3, size: 0.26, opacity: 0.30 },
  { symbol: '[ ]', radius: 3.0, angleOffset: Math.PI,           speed: 0.13,  y:  0.5, size: 0.22, opacity: 0.28 },
  { symbol: '=>',  radius: 3.2, angleOffset: Math.PI * 1.5,     speed: -0.10, y: -0.1, size: 0.22, opacity: 0.28 },
  { symbol: '//',  radius: 3.5, angleOffset: Math.PI * 0.75,    speed: 0.08,  y:  0.3, size: 0.2,  opacity: 0.22 },
];

function FloatingCodeGlyphs() {
  const refs = useRef(CODE_GLYPHS.map(() => ({ current: null })));

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    CODE_GLYPHS.forEach((g, i) => {
      const mesh = refs.current[i]?.current;
      if (!mesh) return;
      const angle = t * g.speed + g.angleOffset;
      mesh.position.x = Math.cos(angle) * g.radius;
      mesh.position.z = Math.sin(angle) * g.radius;
      mesh.position.y = g.y + Math.sin(t * 0.5 + i) * 0.15;
      mesh.lookAt(0, mesh.position.y, 0); // face inward
    });
  });

  return (
    <>
      {CODE_GLYPHS.map((g, i) => (
        <Text
          key={i}
          ref={refs.current[i]}
          fontSize={g.size}
          color="#ffffff"
          fillOpacity={g.opacity}
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/roboto/v32/KFOmCnqEu92Fr1Mu4mxP.ttf"
        >
          {g.symbol}
        </Text>
      ))}
    </>
  );
}

/* ══════════════════════════════════════════════
   GRID PIXEL PARTICLES  (binary dot-matrix field)
══════════════════════════════════════════════ */
function PixelField({ count = 180 }) {
  const meshRef = useRef();
  const dummy   = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() =>
    Array.from({ length: count }, (_, i) => ({
      pos: new THREE.Vector3(
        (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 10 - 3
      ),
      phase: Math.random() * Math.PI * 2,
      // alternate between round (0) and tiny cube (1) — "binary" look
      isBit: i % 2 === 0,
      size: 0.008 + Math.random() * 0.016,
    })), [count]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    particles.forEach((p, i) => {
      dummy.position.copy(p.pos);
      // Binary blink: every particle cycles between bright and dim
      const blink = p.isBit
        ? (Math.sin(t * 1.1 + p.phase) > 0.2 ? 1 : 0.15)
        : 0.55;
      const s = p.size * blink;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
    </instancedMesh>
  );
}

/* ══════════════════════════════════════════════
   WIREFRAME SHELL  (glowing edge geometry)
══════════════════════════════════════════════ */
function WireShell({ GeoType, geoArgs, speedY = 0.2, speedX = 0.05, speedZ = 0, opacity = 0.5 }) {
  const ref  = useRef();
  const edges = useMemo(() => {
    const base = new GeoType(...geoArgs);
    return new THREE.EdgesGeometry(base);
  }, []); // eslint-disable-line

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.x = t * speedX;
      ref.current.rotation.y = t * speedY;
      ref.current.rotation.z = t * speedZ;
    }
  });

  return (
    <lineSegments ref={ref}>
      <primitive object={edges} attach="geometry" />
      <lineBasicMaterial color="#ffffff" transparent opacity={opacity} />
    </lineSegments>
  );
}

/* ══════════════════════════════════════════════
   VERTEX GLOW DOTS
══════════════════════════════════════════════ */
function VertexDots({ radius = 1.18, speed = 0.22 }) {
  const groupRef = useRef();
  const meshRef  = useRef();
  const dummy    = useMemo(() => new THREE.Object3D(), []);

  const positions = useMemo(() => {
    const geo  = new THREE.IcosahedronGeometry(radius, 0);
    const pos  = geo.getAttribute('position');
    const seen = new Map();
    const pts  = [];
    for (let i = 0; i < pos.count; i++) {
      const v   = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
      const key = `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;
      if (!seen.has(key)) { seen.set(key, true); pts.push(v); }
    }
    return pts;
  }, [radius]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * speed;
      groupRef.current.rotation.x = t * speed * 0.4;
    }
    positions.forEach((v, i) => {
      dummy.position.copy(v);
      const s = 0.028 + 0.016 * Math.abs(Math.sin(t * 1.3 + i * 0.7));
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      if (meshRef.current) meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    if (meshRef.current) meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[null, null, positions.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.5} roughness={1} metalness={0} />
      </instancedMesh>
    </group>
  );
}

/* ══════════════════════════════════════════════
   FROSTED GLASS CORE
══════════════════════════════════════════════ */
function CrystalCore() {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.x = t * 0.18;
      ref.current.rotation.y = t * 0.26;
      ref.current.material.emissiveIntensity = 0.07 + 0.04 * Math.sin(t * 1.4);
    }
  });
  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.75, 0]} />
      <meshPhysicalMaterial
        color="#ffffff"
        emissive="#cccccc"
        emissiveIntensity={0.08}
        roughness={0.05}
        metalness={0}
        transmission={0.85}
        thickness={0.6}
        transparent
        opacity={0.55}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* ══════════════════════════════════════════════
   SCAN SWEEP
══════════════════════════════════════════════ */
function ScanPlane() {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) {
      ref.current.position.y = Math.sin(t * 0.75) * 1.5;
      ref.current.material.opacity = 0.035 + 0.02 * Math.abs(Math.sin(t * 0.75));
    }
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[5, 5]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.04} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* ══════════════════════════════════════════════
   MAIN EXPORT
══════════════════════════════════════════════ */
export default function InteractiveModel({ scrollProgress = 0, particleCount = 180 }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const target = hovered ? 1.07 : 1.0;
    groupRef.current.scale.lerp(new THREE.Vector3(target, target, target), delta * 5);
    groupRef.current.rotation.y = scrollProgress * Math.PI * 0.6;
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Binary blink particle field */}
      <PixelField count={particleCount} />

      <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.45}>

        {/* Frosted core */}
        <CrystalCore />

        {/* Wireframe shell 1 — icosahedron */}
        <WireShell GeoType={THREE.IcosahedronGeometry} geoArgs={[1.18, 0]} speedY={0.22} speedX={0.07} speedZ={0.04} opacity={0.48} />

        {/* Wireframe shell 2 — octahedron, counter-rotating */}
        <WireShell GeoType={THREE.OctahedronGeometry} geoArgs={[1.62, 0]} speedY={-0.14} speedX={0.09} speedZ={-0.05} opacity={0.28} />

        {/* Wireframe shell 3 — outer icosahedron cage */}
        <WireShell GeoType={THREE.IcosahedronGeometry} geoArgs={[2.08, 1]} speedY={0.08} speedX={-0.05} speedZ={0.03} opacity={0.12} />

        {/* Vertex glow dots */}
        <VertexDots radius={1.18} speed={0.22} />

        {/* Scan sweep */}
        <ScanPlane />

        {/* ── TECH IDENTITY LAYER ── */}
        <Suspense fallback={null}>
          {/* Binary token orbit ring */}
          <BinaryOrbitRing radius={2.35} speed={0.25} tiltX={0.3} />
        </Suspense>

        <Suspense fallback={null}>
          {/* Code symbol drifters */}
          <FloatingCodeGlyphs />
        </Suspense>

      </Float>
    </group>
  );
}