import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";

/*
  Photo-true 3D room: a dense plane is pushed out to each pixel's real distance (from the
  depth map), so the actual listing photo becomes a 3D surface. The camera follows the
  pointer and drifts slowly, giving real parallax. Colours are written straight from the
  photo (no lighting), so nothing is altered or added.
*/

const vert = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uNear, uFar, uTanHalf, uAspect;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float disp = texture2D(uDepth, uv).r;
    float d = 1.0 / mix(1.0 / uFar, 1.0 / uNear, disp);
    vec3 p = vec3((uv.x - 0.5) * 2.0 * uTanHalf * uAspect * d,
                  (uv.y - 0.5) * 2.0 * uTanHalf * d,
                  -d);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const frag = /* glsl */ `
  uniform sampler2D uImage;
  varying vec2 vUv;
  void main() { gl_FragColor = vec4(texture2D(uImage, vUv).rgb, 1.0); }
`;

const PHOTO_ASPECT = 0.75; // all listing photos are 3:4 portrait
const FOV_CROP = 0.88;     // render slightly tighter than the photo so its edges never show

function Room({ scene, pointer, reduced }) {
  const [img, depth] = useLoader(THREE.TextureLoader, [scene.image, scene.depth]);
  const { camera, size } = useThree();
  useMemo(() => {
    for (const t of [img, depth]) {
      t.colorSpace = THREE.NoColorSpace; // write photo bytes unchanged
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = 4;
      t.needsUpdate = true;
    }
  }, [img, depth]);

  const uniforms = useMemo(() => ({
    uImage: { value: img }, uDepth: { value: depth },
    uNear: { value: scene.near }, uFar: { value: scene.far },
    uTanHalf: { value: Math.tan(THREE.MathUtils.degToRad(scene.fovV) / 2) },
    uAspect: { value: PHOTO_ASPECT },
  }), [img, depth, scene]);

  // fit: show the photo's full height when the box is 3:4, crop sides on narrower boxes
  useEffect(() => {
    const boxAspect = size.width / size.height;
    let fov = scene.fovV * FOV_CROP;
    if (boxAspect > PHOTO_ASPECT) {
      const tanH = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * PHOTO_ASPECT / boxAspect;
      fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanH));
    }
    camera.fov = fov; camera.near = 0.05; camera.far = 100;
    camera.updateProjectionMatrix();
  }, [camera, size, scene]);

  const cur = useRef(new THREE.Vector3());
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const px = reduced ? 0 : pointer.current.x, py = reduced ? 0 : pointer.current.y;
    const drift = reduced ? 0 : 1;
    const target = new THREE.Vector3(
      px * 0.09 + Math.sin(t * 0.35) * 0.03 * drift,
      py * 0.05 + Math.sin(t * 0.27) * 0.015 * drift,
      -(0.08 + 0.07 * (0.5 - 0.5 * Math.cos(t * 0.3))) * drift
    );
    cur.current.lerp(target, 1 - Math.exp(-dt * 3));
    camera.position.copy(cur.current);
    camera.rotation.set(-py * 0.015, -px * 0.025, 0);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[1, 1, 300, 400]} />
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} />
    </mesh>
  );
}

class GLBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function DepthScene({ scene, className = "" }) {
  const pointer = useRef({ x: 0, y: 0 });
  const wrap = useRef(null);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = wrap.current;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = ((e.clientY - r.top) / r.height) * 2 - 1;
      pointer.current = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, -y)) };
    };
    const leave = () => (pointer.current = { x: 0, y: 0 });
    const up = (e) => { if (e.pointerType === "touch") leave(); };
    // phones: tilt the device to look around
    const tilt = (e) => {
      if (e.gamma == null) return;
      pointer.current = { x: Math.max(-1, Math.min(1, e.gamma / 25)), y: Math.max(-1, Math.min(1, (45 - e.beta) / 35)) };
    };
    window.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("deviceorientation", tilt);
    return () => {
      window.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("deviceorientation", tilt);
    };
  }, []);

  const fallback = <img src={scene.image} alt={scene.label} className="h-full w-full object-cover" />;
  return (
    <div ref={wrap} className={`relative touch-pan-y overflow-hidden ${className}`}>
      <img src={scene.image} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
      <GLBoundary fallback={fallback}>
        <Canvas className="!absolute inset-0" dpr={[1, 2]} flat linear
                gl={{ antialias: true, powerPreference: "high-performance" }}
                camera={{ position: [0, 0, 0], fov: 60 }}>
          <Suspense fallback={null}>
            <Room key={scene.key} scene={scene} pointer={pointer} reduced={reduced} />
          </Suspense>
        </Canvas>
      </GLBoundary>
    </div>
  );
}
