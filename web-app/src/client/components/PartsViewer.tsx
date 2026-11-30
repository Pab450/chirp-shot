import { Bounds, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useLoader, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Color, DoubleSide, FrontSide, Mesh, MeshStandardMaterial, Object3D, Plane, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { explodeOffset } from "../explore/partCatalogue.js";
import { FEEDER_MODEL_URL } from "./FeederViewer.js";

export type PartsViewerProps = {
  hidden: ReadonlySet<string>;
  selected: string | null;
  /** 0 = assembled, 1 = fully open. */
  explode: number;
  /** Cut plane position, 0 to 1 across the feeder; null = whole. */
  cut: number | null;
  onSelect: (id: string | null) => void;
};

type Part = { node: Object3D; base: Vector3; direction: number[] };

const HIGHLIGHT = new Color("#f2b632");
const NO_GLOW = new Color("#000000");
// The feeder spans about -0.09 to +0.09 m across (x): the cut sweeps that width.
const CUT_HALF_WIDTH = 0.095;

/** Shows, hides, highlights and cuts the parts. */
function paint(parts: Map<string, Part>, state: Pick<PartsViewerProps, "hidden" | "selected" | "cut">, plane: Plane) {
  const { hidden, selected, cut } = state;
  if (cut !== null) plane.constant = -CUT_HALF_WIDTH + cut * 2 * CUT_HALF_WIDTH;
  for (const [id, part] of parts) {
    part.node.visible = !hidden.has(id);
    for (const material of ownMaterials(part.node)) {
      material.emissive = id === selected ? HIGHLIGHT : NO_GLOW;
      material.emissiveIntensity = id === selected ? 0.35 : 0;
      material.clippingPlanes = cut === null ? [] : [plane];
      // A cut part shows its inside faces.
      material.side = cut === null ? FrontSide : DoubleSide;
      material.needsUpdate = true;
    }
  }
}

/** The materials of a part, copied once per mesh: a highlight or a cut touches this part only. */
function ownMaterials(node: Object3D): MeshStandardMaterial[] {
  const materials: MeshStandardMaterial[] = [];
  node.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    if (!child.userData.ownMaterial) {
      child.material = (child.material as MeshStandardMaterial).clone();
      child.userData.ownMaterial = true;
    }
    materials.push(child.material as MeshStandardMaterial);
  });
  return materials;
}

/** Moves every part along its assembly direction. amount: 0 = assembled, 1 = open. */
function place(parts: Map<string, Part>, amount: number) {
  for (const part of parts.values()) {
    const [x, y, z] = explodeOffset(part.direction, amount, 40);
    part.node.position.set(part.base.x + x, part.base.y + y, part.base.z + z);
  }
}

function Model({ hidden, selected, explode, cut, onSelect }: PartsViewerProps) {
  const { scene } = useLoader(GLTFLoader, FEEDER_MODEL_URL);
  const plane = useMemo(() => new Plane(new Vector3(-1, 0, 0), 0), []);
  const parts = useMemo(() => {
    const found = new Map<string, Part>();
    for (const node of scene.children) {
      const extras = node.userData as { explode?: number[] };
      found.set(node.name, { node, base: node.position.clone(), direction: extras.explode ?? [0, 0, 0] });
    }
    return found;
  }, [scene]);

  const shown = useRef(explode);
  const reduceMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    paint(parts, { hidden, selected, cut }, plane);
  }, [parts, hidden, selected, cut, plane]);

  useFrame((_, delta) => {
    // Glide to the asked opening, unless the visitor asks for less motion.
    const step = reduceMotion ? 1 : Math.min(1, delta * 5);
    shown.current += (explode - shown.current) * step;
    place(parts, shown.current);
  });

  const pick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    let node: Object3D = event.object;
    while (node.parent && node.parent !== scene) node = node.parent;
    onSelect(node.name);
  };

  return <primitive object={scene} onClick={pick} onPointerMissed={() => { onSelect(null); }} />;
}

/** The whole feeder, part by part: open it, cut it, hide parts, pick one. Loaded lazily. */
export default function PartsViewer(props: PartsViewerProps) {
  return (
    <Canvas
      camera={{ position: [0.5, 0.32, 0.5], fov: 32, near: 0.005, far: 20 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
    >
      <hemisphereLight args={["#ffffff", "#2f6b3f", 1.5]} />
      <directionalLight position={[2, 3, 2]} intensity={2.2} />
      <directionalLight position={[-2, 1, -1]} intensity={0.7} />
      <Suspense fallback={null}>
        <Bounds fit clip margin={1.35}>
          <Model {...props} />
        </Bounds>
      </Suspense>
      <OrbitControls makeDefault enablePan={false} minDistance={0.15} maxDistance={1.4} />
    </Canvas>
  );
}
