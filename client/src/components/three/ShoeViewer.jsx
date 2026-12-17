import { ContactShadows, Float, PresentationControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useState } from 'react';
import ShoeModel from './ShoeModel.jsx';

/**
 * The interactive 3D showroom: drag to rotate, scroll/pinch to zoom, floats when idle.
 * Pauses off-screen (frameloop="demand" style is per-frame here, but the canvas is lazy).
 */
export default function ShoeViewer({ accent = '#FF5A1F', body = '#141414', className = '', height = 420, hint = true }) {
  const [ready, setReady] = useState(false);

  return (
    <div className={`relative ${className}`} style={{ height }}>
      <Canvas
        dpr={[1, 1.8]}
        camera={{ position: [2.1, 1.0, 2.3], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => setReady(true)}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 2]} intensity={2.2} color="#fff4e8" />
        <directionalLight position={[-4, 2, -3]} intensity={0.9} color={accent} />
        <spotLight position={[0, 6, 0]} angle={0.6} penumbra={1} intensity={1.4} />

        <Suspense fallback={null}>
          <PresentationControls
            global
            snap
            speed={1.2}
            zoom={0.9}
            polar={[-0.35, 0.35]}
            azimuth={[-0.9, 0.9]}
            config={{ mass: 2, tension: 320 }}
          >
            <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.4}>
              <group position={[0, -0.1, 0]}>
                <ShoeModel accent={accent} body={body} />
              </group>
            </Float>
          </PresentationControls>
          <ContactShadows position={[0, -0.16, 0]} opacity={0.55} scale={4.2} blur={2.6} far={1.6} color="#000000" />
        </Suspense>
      </Canvas>

      {!ready && <div className="absolute inset-0 grid place-items-center"><span className="h-7 w-7 animate-spin rounded-full border-2 border-white/15 border-t-accent" /></div>}
      {hint && ready && (
        <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/15 bg-ink-950/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-accent backdrop-blur">
          Drag to rotate
        </span>
      )}
    </div>
  );
}
