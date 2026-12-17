import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * The RUNNER sneaker, built as real geometry: a side profile extruded into a last,
 * a separate midsole and outsole, a padded collar, a tongue, laces and the accent
 * stripe. A licensed GLB can replace it (product.model3d.url); this is the honest
 * fallback so the 3D view never depends on a file we do not have the rights to ship.
 */

// Side profile of the upper, toe at +X, ground at y = 0.
function upperProfile() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.98, 0.18);
  shape.bezierCurveTo(-1.0, 0.44, -0.98, 0.62, -0.9, 0.74);   // heel back
  shape.bezierCurveTo(-0.86, 0.8, -0.78, 0.82, -0.72, 0.8);    // heel collar top
  shape.bezierCurveTo(-0.62, 0.77, -0.56, 0.7, -0.5, 0.63);    // collar rim
  shape.bezierCurveTo(-0.44, 0.57, -0.36, 0.56, -0.3, 0.6);    // ankle notch
  shape.bezierCurveTo(-0.22, 0.66, -0.16, 0.72, -0.08, 0.73);  // tongue top
  shape.bezierCurveTo(0.06, 0.74, 0.16, 0.66, 0.3, 0.56);      // vamp
  shape.bezierCurveTo(0.52, 0.42, 0.72, 0.34, 0.86, 0.29);     // toe box
  shape.bezierCurveTo(0.95, 0.26, 1.0, 0.22, 0.99, 0.17);      // toe tip
  shape.lineTo(0.94, 0.13);
  shape.lineTo(-0.92, 0.13);
  shape.closePath();
  return shape;
}

// Footprint: the sole seen from above, wider at the ball of the foot.
function footprint(scale = 1, xScale = 1) {
  const shape = new THREE.Shape();
  const N = 40;
  const widthAt = (t) => 0.13 + 0.2 * Math.sin(Math.PI * Math.pow(t, 0.75)) + 0.05 * t;
  const xAt = (t) => (-0.99 + 2.0 * t) * xScale;
  const pts = [];
  for (let i = 0; i <= N; i += 1) {
    const t = i / N;
    pts.push(new THREE.Vector2(xAt(t), widthAt(t) * scale));
  }
  for (let i = N; i >= 0; i -= 1) {
    const t = i / N;
    pts.push(new THREE.Vector2(xAt(t), -widthAt(t) * scale));
  }
  shape.moveTo(pts[0].x, pts[0].y);
  shape.splineThru(pts.slice(1));
  shape.closePath();
  return shape;
}

function extrude(shape, depth, bevel = 0.03) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    curveSegments: 28,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

const UPPER_WIDTH = 0.46;
const SOLE_WIDTH = 0.5;

export default function ShoeModel({ accent = '#FF5A1F', body = '#F1ECE2', sole = '#F6F2E9' }) {
  const geo = useMemo(() => {
    const upper = extrude(upperProfile(), UPPER_WIDTH, 0.045);
    const midsole = extrude(footprint(1.0, 1.02), 0.13, 0.022);
    const outsole = extrude(footprint(0.96, 1.0), 0.07, 0.016);
    const welt = extrude(footprint(1.02, 1.015), 0.022, 0.006);

    // The accent stripe: a wedge that runs from the midfoot to the toe on each side.
    const stripe = new THREE.Shape();
    stripe.moveTo(-0.42, 0.46);
    stripe.bezierCurveTo(-0.1, 0.32, 0.32, 0.25, 0.8, 0.3);
    stripe.lineTo(0.78, 0.14);
    stripe.bezierCurveTo(0.32, 0.1, -0.1, 0.17, -0.36, 0.3);
    stripe.closePath();

    return {
      upper,
      midsole,
      outsole,
      welt,
      stripe: extrude(stripe, 0.03, 0.006),
    };
  }, []);

  const laces = useMemo(() => {
    const out = [];
    for (let i = 0; i < 5; i += 1) {
      const t = i / 4;
      out.push({
        x: -0.18 + t * 0.4,
        y: 0.69 - t * 0.19,
        z: 0,
        rot: -0.34 + t * 0.12,
      });
    }
    return out;
  }, []);

  return (
    <group>
      {/* outsole */}
      <mesh geometry={geo.outsole} position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#151515" roughness={0.9} metalness={0.02} />
      </mesh>

      {/* accent welt, the orange line that runs around the sole */}
      <mesh geometry={geo.welt} position={[0, 0.083, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={accent} roughness={0.35} metalness={0.2} />
      </mesh>

      {/* midsole: light, so the silhouette reads on a black page */}
      <mesh geometry={geo.midsole} position={[0, 0.158, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={sole} roughness={0.5} metalness={0.02} />
      </mesh>

      <group position={[0, 0.09, 0]}>
        {/* upper */}
        <mesh geometry={geo.upper} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={body}
            roughness={0.45}
            metalness={0.03}
            clearcoat={0.3}
            clearcoatRoughness={0.55}
            sheen={0.5}
            sheenColor="#ffffff"
          />
        </mesh>

        {/* accent stripes on both sides */}
        {[0.288, -0.288].map((z, i) => (
          <mesh key={z} geometry={geo.stripe} position={[0, 0, z]} rotation={[0, i === 0 ? 0 : Math.PI, 0]}>
            <meshStandardMaterial color={accent} roughness={0.32} metalness={0.15} />
          </mesh>
        ))}

        {/* ankle opening */}
        <mesh position={[-0.5, 0.79, 0]} rotation={[-Math.PI / 2 + 0.18, 0, 0.08]} scale={[1.9, 1, 1]}>
          <circleGeometry args={[0.115, 32]} />
          <meshStandardMaterial color="#0e0e0e" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>

        {/* padded collar rim */}
        <mesh position={[-0.62, 0.78, 0]} rotation={[Math.PI / 2, 0, 0.12]} scale={[1.55, 1, 0.95]}>
          <torusGeometry args={[0.135, 0.032, 12, 32]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.6} />
        </mesh>

        {/* tongue */}
        <mesh position={[-0.24, 0.62, 0]} rotation={[0, 0, -0.3]}>
          <boxGeometry args={[0.22, 0.2, 0.28]} />
          <meshStandardMaterial color="#1c1c1c" roughness={0.7} />
        </mesh>

        {/* lace panel */}
        <mesh position={[0, 0.63, 0]} rotation={[0, 0, -0.34]}>
          <boxGeometry args={[0.44, 0.045, 0.25]} />
          <meshStandardMaterial color="#242424" roughness={0.65} />
        </mesh>

        {/* laces */}
        {laces.map((lace, i) => (
          <mesh key={i} position={[lace.x, lace.y, lace.z]} rotation={[0, 0, lace.rot + Math.PI / 2]}>
            <cylinderGeometry args={[0.015, 0.015, 0.27, 10]} />
            <meshStandardMaterial color="#FBFAF7" roughness={0.8} />
          </mesh>
        ))}

        {/* heel tab */}
        <mesh position={[-0.93, 0.72, 0]} rotation={[0, 0, 0.14]}>
          <boxGeometry args={[0.05, 0.16, 0.11]} />
          <meshStandardMaterial color={accent} roughness={0.35} metalness={0.15} />
        </mesh>

        {/* heel counter panel */}
        <mesh position={[-0.86, 0.4, 0]} rotation={[0, 0, 0.06]}>
          <boxGeometry args={[0.1, 0.3, 0.44]} />
          <meshStandardMaterial color="#242424" roughness={0.6} />
        </mesh>

        {/* toe cap seam */}
        <mesh position={[0.66, 0.24, 0]} rotation={[0, 0, -0.16]}>
          <boxGeometry args={[0.025, 0.02, 0.4]} />
          <meshStandardMaterial color="#c9c1b2" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}
