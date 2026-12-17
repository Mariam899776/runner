import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * The RUNNER sneaker, built as real geometry.
 * If a product carries a licensed GLB (product.model3d.url) the viewer loads that instead;
 * this procedural shoe is the honest fallback so the 3D experience never depends on a file
 * we do not have the rights to ship.
 */
const LENGTH = 0.62;

function sideProfile() {
  const shape = new THREE.Shape();
  shape.moveTo(-1.42, 0.04);
  shape.bezierCurveTo(-1.44, 0.36, -1.34, 0.66, -1.12, 0.8);
  shape.bezierCurveTo(-0.94, 0.92, -0.72, 0.96, -0.52, 0.9);
  shape.bezierCurveTo(-0.22, 0.8, -0.02, 0.66, 0.2, 0.56);
  shape.bezierCurveTo(0.52, 0.42, 0.96, 0.36, 1.3, 0.28);
  shape.bezierCurveTo(1.54, 0.22, 1.7, 0.14, 1.7, 0.04);
  shape.bezierCurveTo(1.7, -0.05, 1.58, -0.08, 1.42, -0.08);
  shape.lineTo(-1.22, -0.08);
  shape.bezierCurveTo(-1.36, -0.08, -1.41, -0.04, -1.42, 0.04);
  return shape;
}

const widthAt = (t) => 0.15 + 0.19 * Math.sin(Math.PI * Math.pow(t, 0.8)) + 0.035 * t;

function footprint(scale = 1) {
  const points = [];
  const N = 30;
  for (let i = 0; i <= N; i += 1) {
    const t = i / N;
    points.push(new THREE.Vector2((-1 + 2.05 * t) * scale, widthAt(t) * scale));
  }
  for (let i = N; i >= 0; i -= 1) {
    const t = i / N;
    points.push(new THREE.Vector2((-1 + 2.05 * t) * scale, -widthAt(t) * scale));
  }
  const shape = new THREE.Shape();
  shape.moveTo(points[0].x, points[0].y);
  shape.splineThru(points.slice(1));
  shape.closePath();
  return shape;
}

function extrude(shape, depth, bevel) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, curveSegments: 22,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3,
  });
  geo.computeVertexNormals();
  return geo;
}

export default function ShoeModel({ accent = '#FF5A1F', body = '#141414', sole = '#0d0d0d' }) {
  const { bodyGeo, soleGeo, midGeo, weltGeo, topY, bodyY } = useMemo(() => {
    const profile = sideProfile();
    const bodyGeometry = extrude(profile, 0.34, 0.08);
    bodyGeometry.scale(LENGTH, LENGTH, 1);
    bodyGeometry.computeBoundingBox();
    const y = 0.155 - bodyGeometry.boundingBox.min.y - 0.008;

    const pts = profile.getPoints(120);
    const xs = [];
    const ys = [];
    for (const p of pts) {
      const x = p.x * LENGTH;
      const py = p.y * LENGTH + y;
      let idx = -1;
      for (let i = 0; i < xs.length; i += 1) if (Math.abs(xs[i] - x) < 0.05) { idx = i; break; }
      if (idx >= 0) ys[idx] = Math.max(ys[idx], py);
      else { xs.push(x); ys.push(py); }
    }
    const top = (x) => {
      let best = 0.2; let bestD = Infinity;
      for (let i = 0; i < xs.length; i += 1) {
        const d = Math.abs(xs[i] - x);
        if (d < bestD) { bestD = d; best = ys[i]; }
      }
      return best;
    };

    return {
      bodyGeo: bodyGeometry,
      soleGeo: extrude(footprint(1), 0.07, 0.02),
      midGeo: extrude(footprint(1.02), 0.07, 0.024),
      weltGeo: extrude(footprint(1.03), 0.011, 0.005),
      topY: top,
      bodyY: y,
    };
  }, []);

  const laces = useMemo(() => {
    const out = [];
    for (let i = 0; i < 5; i += 1) {
      const x = -0.42 + i * 0.115;
      out.push({ x, y: topY(x) + 0.012, tilt: i % 2 === 0 ? 0.16 : -0.16 });
    }
    return out;
  }, [topY]);

  return (
    <group>
      <mesh geometry={soleGeo} position={[0, 0, -0.17]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={sole} roughness={0.95} metalness={0.05} />
      </mesh>
      <mesh geometry={midGeo} position={[0, 0.07, -0.17]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#1b1b1b" roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh geometry={weltGeo} position={[0, 0.142, -0.17]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color={accent} metalness={0.9} roughness={0.3} />
      </mesh>

      <mesh geometry={bodyGeo} position={[0, bodyY, -0.17]}>
        <meshPhysicalMaterial color={body} roughness={0.45} metalness={0.06} clearcoat={0.5} clearcoatRoughness={0.35} />
      </mesh>

      {/* accent chevron on both sides */}
      {[0.26, -0.26].map((z, i) => (
        <mesh key={z} position={[0.1, 0.33, z]} rotation={[0, i === 0 ? 0 : Math.PI, 0]}>
          <boxGeometry args={[0.34, 0.05, 0.02]} />
          <meshStandardMaterial color={accent} metalness={0.85} roughness={0.28} />
        </mesh>
      ))}

      {/* laces */}
      {laces.map((lace, i) => (
        <mesh key={i} position={[lace.x, lace.y, 0]} rotation={[0, lace.tilt, Math.PI / 2]}>
          <cylinderGeometry args={[0.013, 0.013, 0.32, 8]} />
          <meshStandardMaterial color="#efece2" roughness={0.85} />
        </mesh>
      ))}

      {/* collar ring */}
      <mesh position={[-0.58, topY(-0.58) + 0.004, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.35, 1, 0.9]}>
        <torusGeometry args={[0.125, 0.02, 10, 28]} />
        <meshStandardMaterial color={body} roughness={0.5} />
      </mesh>

      {/* heel tab */}
      <mesh position={[-0.92, topY(-0.92) - 0.03, 0]} rotation={[0, 0, 0.06]}>
        <boxGeometry args={[0.045, 0.12, 0.14]} />
        <meshStandardMaterial color={accent} metalness={0.85} roughness={0.3} />
      </mesh>
    </group>
  );
}
