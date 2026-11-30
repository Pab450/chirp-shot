import { Bounds, OrbitControls } from "@react-three/drei";
import { Canvas, useLoader } from "@react-three/fiber";
import { Suspense, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const FEEDER_MODEL_URL = `${import.meta.env.BASE_URL}models/chirp-shot.glb`;

function Feeder() {
  // three's own loader: typed by @types/three, and no Draco decoder fetched from a CDN.
  const { scene } = useLoader(GLTFLoader, FEEDER_MODEL_URL);
  return <primitive object={scene} />;
}

/**
 * The 3D feeder, turned by dragging. It starts on a fixed front three-quarter view, camera window visible.
 * Loaded lazily: three.js is the heaviest part of the page.
 */
export default function FeederViewer() {
  // The square window on small screens needs more room around the tilted roof.
  const margin = window.matchMedia("(max-width: 960px)").matches ? 1.3 : 0.95;
  // Turns slowly until the visitor grabs it; never moves for people who ask for less motion.
  const [spinning, setSpinning] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return (
    <Canvas camera={{ position: [0.42, 0.22, 0.42], fov: 32, near: 0.01, far: 20 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <hemisphereLight args={["#ffffff", "#2f6b3f", 1.6]} />
      <directionalLight position={[2, 3, 2]} intensity={2.2} />
      <directionalLight position={[-2, 1, -1]} intensity={0.6} />
      <Suspense fallback={null}>
        <Bounds fit clip observe margin={margin}>
          <Feeder />
        </Bounds>
      </Suspense>
      <OrbitControls
        makeDefault
        enableZoom={false}
        enablePan={false}
        minPolarAngle={0.6}
        maxPolarAngle={1.75}
        autoRotate={spinning}
        autoRotateSpeed={0.6}
        onStart={() => {
          setSpinning(false);
        }}
      />
    </Canvas>
  );
}
