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

export default function ShoeModel({ accent = '#FF5A1F', body = '#F1ECE2' }) {
  const geo = useMemo(() => {
    const upper = extrude(upperProfile(), UPPER_WIDTH, 0.045);
    const midsole = extrude(footprint(1, 1.02), SOLE_WIDTH, 0.03);
    const outsole = extrude(footprint(0.97, 1.0), SOLE_WIDTH * 0.94, 0.02);
    const welt = extrude(footprint(1.015, 1.015), SOLE_WIDTH * 1.02, 0.008);

    // The accent stripe: a wedge that runs from the midfoot to the toe on each side.
    const stripe = new THREE.Shape();
    stripe.moveTo(-0.34, 0.42);
    stripe.bezierCurveTo(-0.1, 0.3, 0.3, 0.24, 0.72, 0.27);
    stripe.lineTo(0.7, 0.15);
    stripe.bezierCurveTo(0.3, 0.13, -0.06, 0.19, -0.3, 0.3);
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
        x: -0.26 + t * 0.42,
        y: 0.74 - t * 0.19,
        z: 0,
        rot: -0.34 + t * 0.12,
      });
    }
    return out;
  }, []);

  return (
    <group>
      {/* outsole */}
      <mesh geometry={geo.outsole} position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#141414" roughness={0.85} metalness={0.02} />
      </mesh>

      {/* midsole: light, so the silhouette reads on a black page */}
      <mesh geometry={geo.midsole} position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#EFEAE0" roughness={0.55} metalness={0.02} />
      </mesh>

      {/* accent welt between midsole and outsole */}
      <mesh geometry={geo.welt} position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={accent} roughness={0.35} metalness={0.15} />
      </mesh>

      {/* upper */}
      <mesh geometry={geo.upper} position={[0, 0.2, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={body}
          roughness={0.42}
          metalness={0.04}
          clearcoat={0.35}
          clearcoatRoughness={0.5}
          sheen={0.4}
          sheenColor="#ffffff"
        />
      </mesh>

      {/* accent stripes on both sides */}
      {[0.245, -0.245].map((z, i) => (
        <mesh key={z} geometry={geo.stripe} position={[0, 0.2, z]} rotation={[0, i === 0 ? 0 : Math.PI, 0]}>
          <meshStandardMaterial color={accent} roughness={0.3} metalness={0.2} />
        </mesh>
      ))}

      {/* padded collar rim */}
      <mesh position={[-0.6, 1.0, 0]} rotation={[Math.PI / 2, 0, 0.1]} scale={[1.5, 1, 0.92]}>
        <torusGeometry args={[0.15, 0.035, 12, 32]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.6} />
      </mesh>

      {/* tongue */}
      <mesh position={[-0.2, 0.94, 0]} rotation={[0, 0, -0.28]}>
        <boxGeometry args={[0.2, 0.26, 0.3]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.7} />
      </mesh>

      {/* lace panel */}
      <mesh position={[0, 0.85, 0]} rotation={[0, 0, -0.32]} scale={[1, 1, 1]}>
        <boxGeometry args={[0.5, 0.05, 0.26]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.65} />
      </mesh>

      {/* laces */}
      {laces.map((lace, i) => (
        <mesh key={i} position={[lace.x, lace.y, lace.z]} rotation={[0, 0, lace.rot + Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 0.3, 10]} />
          <meshStandardMaterial color="#FBFAF7" roughness={0.8} />
        </mesh>
      ))}

      {/* heel tab */}
      <mesh position={[-0.92, 0.96, 0]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.05, 0.16, 0.12]} />
        <meshStandardMaterial color={accent} roughness={0.35} metalness={0.15} />
      </mesh>

      {/* toe cap seam */}
      <mesh position={[0.72, 0.36, 0]} rotation={[0, 0, -0.22]}>
        <boxGeometry args={[0.03, 0.02, 0.42]} />
        <meshStandardMaterial color="#cfc7b8" roughness={0.7} />
      </mesh>
    </group>
  );
}
