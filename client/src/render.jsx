import { createRoot } from 'react-dom/client';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import ShoeModel from './components/three/ShoeModel.jsx';

/**
 * Offline render harness for the product photography.
 * Each product image is a render of the same procedural model the site shows in 3D,
 * captured at high resolution on a #0B0B0B studio background.
 * Query params: accent, body, sole, view (hero | side | top | heel), spin (radians).
 */
const params = new URLSearchParams(window.location.search);
const accent = params.get('accent') || '#FF5A1F';
const body = params.get('body') || '#F1ECE2';
const sole = params.get('sole') || '#F5F2EA';
const view = params.get('view') || 'hero';
const spin = params.has('spin') ? Number(params.get('spin')) : (view === 'hero' ? -0.62 : 0);

const CAMERAS = {
  hero: { position: [1.55, 1.0, 2.5], target: [0, 0.34, 0] },
  side: { position: [0.05, 0.5, 3.1], target: [0, 0.34, 0] },
  top: { position: [0.02, 2.6, 1.35], target: [0, 0.2, 0] },
  heel: { position: [-2.3, 0.9, -1.9], target: [0, 0.34, 0] },
};
let cam = CAMERAS[view] || CAMERAS.hero;
const camOverride = params.get('cam');
if (camOverride) {
  const [x, y, z] = camOverride.split(',').map(Number);
  cam = { position: [x, y, z], target: [0, 0.32, 0] };
}

function Frame() {
  return (
    <Canvas
      dpr={1}
      flat
      gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
      camera={{ position: cam.position, fov: 30 }}
      onCreated={({ camera, gl, scene }) => {
        camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
        camera.updateProjectionMatrix();
        gl.setClearColor('#0B0B0B', 1);
        scene.background = null;
        window.__runnerReady = true;
      }}
    >
      <color attach="background" args={['#0B0B0B']} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[4, 6, 3]} intensity={1.75} color="#fff6ec" />
      <directionalLight position={[-4, 2.4, 2.5]} intensity={0.75} color="#cddcff" />
      <spotLight position={[-3, 4.5, -3.6]} angle={0.85} penumbra={1} intensity={1.9} color={accent} />
      <pointLight position={[0, -0.8, 3]} intensity={0.45} color="#ffffff" />
      <group position={[0, -0.42, 0]} scale={1} rotation={[0, spin, 0]}>
        <ShoeModel accent={accent} body={body} sole={sole} />
      </group>
      <ContactShadows position={[0, -0.56, 0]} opacity={0.55} scale={4.4} blur={2.6} far={1.4} color="#000000" />
    </Canvas>
  );
}

createRoot(document.getElementById('root')).render(<Frame />);
