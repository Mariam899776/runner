import { ContactShadows, Float, PresentationControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect, useState } from 'react';
import ShoeModel from './ShoeModel.jsx';

/**
 * The interactive 3D showroom: drag to rotate, pinch or scroll to zoom, floats when idle.
 * Lighting is set so a light upper and the orange accents separate from the dark page,
 * with a contact shadow grounding the shoe.
 */
export default function ShoeViewer({ accent = '#FF5A1F', body = '#F1ECE2', className = '', height = 420, hint = true }) {
  const [ready, setReady] = useState(false);
  const [boxHeight, setBoxHeight] = useState(height);

  useEffect(() => {
    const fit = () => {
      const w = typeof window === 'undefined' ? 1024 : window.innerWidth;
      setBoxHeight(w < 640 ? Math.round(height * 0.72) : height);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [height]);

  return (
    <div className={`relative ${className}`} style={{ height: boxHeight }}>
      <Canvas
        dpr={[1, 1.8]}
        camera={{ position: [0.5, 1.15, 3.15], fov: 32 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => setReady(true)}
      >
        <ambientLight intensity={0.75} />
        {/* key light */}
        <directionalLight position={[4, 6, 3]} intensity={3.1} color="#fff6ec" />
        {/* cool fill from the left */}
        <directionalLight position={[-4, 2, 2.5]} intensity={1.1} color="#cddcff" />
        {/* rim light in the brand accent, from behind */}
        <spotLight position={[-3, 4.5, -4]} angle={0.8} penumbra={1} intensity={3.4} color={accent} />
        <pointLight position={[0, -1, 3]} intensity={0.6} color="#ffffff" />

        <Suspense fallback={null}>
          <PresentationControls
            global
            snap
            speed={1.2}
            zoom={0.9}
            polar={[-0.4, 0.4]}
            azimuth={[-1.1, 1.1]}
            config={{ mass: 2, tension: 320 }}
          >
            <Float speed={1.3} rotationIntensity={0.22} floatIntensity={0.35}>
              <group position={[0, -0.42, 0]} scale={1.0} rotation={[0, -0.42, 0]}>
                <ShoeModel accent={accent} body={body} />
              </group>
            </Float>
          </PresentationControls>
          <ContactShadows position={[0, -0.55, 0]} opacity={0.72} scale={4.6} blur={2.3} far={1.6} color="#000000" />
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
