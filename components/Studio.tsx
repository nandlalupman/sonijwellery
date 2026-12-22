"use client";
import { largeMotion, choreography } from "@/lib/motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as THREE from "three";
import { useRef, useMemo, useEffect, RefObject } from "react";

type Props = {
  color: string;
  zoom: number;
  progress: RefObject<number>;
  reset: number;
  ready: (v: boolean) => void;
  lost: (v: boolean) => void;
};
function applyEnvironment(scene: THREE.Scene, texture: THREE.Texture | null) {
  scene.environment = texture;
}
function Ring({ color, zoom, progress, reset, ready, lost }: Props) {
  const { gl, scene, camera } = useThree();
  const reduced = useMemo(
    () => matchMedia("(prefers-reduced-motion:reduce)").matches,
    [],
  );
  const metal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#daa451",
        metalness: 1,
        roughness: 0.19,
        envMapIntensity: 1.7,
      }),
    [],
  );
  const target = useMemo(() => new THREE.Color(color), [color]);
  const jewel = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `
 varying vec3 local;
 varying vec3 eye;
 void main(){
   local=position;
   vec4 p=modelViewMatrix*vec4(position,1.);
   eye=-p.xyz;
   gl_Position=projectionMatrix*p;
 }`,
        fragmentShader: `
 varying vec3 local;
 varying vec3 eye;
 // Approximate the secondary reflections from a brilliant-cut pavilion.
 void main(){
   vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
   vec3 ray=reflect(-normalize(eye),n);
   vec2 uv=local.xz/length(local);
   float angle=atan(uv.y,uv.x)*3.81972;
   float sector=floor(angle);
   float wedge=abs(fract(angle)*2.-1.);
   float radius=length(uv);
   float layer=step(.67,radius+.26*wedge)+step(.94,radius+.12*wedge);
   float facet=sector+layer*17.+step(.5,fract(angle))*2.;
   float flash=sin(facet*24.65+ray.x*8.+ray.y*5.);
   float light=.09+1.35*pow(abs(flash),3.)+.35*max(0.,ray.y);
   vec3 tint=mix(vec3(1.,.93,.84),vec3(1.,.58,.18),step(.2,length(local))*.84);
   vec3 rgb=light*tint+vec3(.94,.98,1.)*pow(abs(ray.z),12.)*.58;
   gl_FragColor=vec4(rgb,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`,
      }),
    [],
  );
  const group = useRef<THREE.Group>(null);
  const gem = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, -0.26),
          new THREE.Vector2(0.49, 0),
          new THREE.Vector2(0.5, 0.03),
          new THREE.Vector2(0.32, 0.2),
          new THREE.Vector2(0, 0.2),
        ],
        12,
      ).toNonIndexed(),
    [],
  );
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.02);
    applyEnvironment(scene, env.texture);
    room.dispose();
    pmrem.dispose();
    const unavailable = () => lost(true);
    gl.domElement.addEventListener("webglcontextlost", unavailable);
    ready(true);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", unavailable);
      env.dispose();
      applyEnvironment(scene, null);
    };
  }, [gl, scene, ready, lost]);
  useEffect(
    () => () => {
      gem.dispose();
      jewel.dispose();
      metal.dispose();
    },
    [gem, jewel, metal],
  );
  useEffect(() => {
    camera.position.set(0, 0, 6.4);
    camera.lookAt(0, 0, 0);
  }, [camera, reset]);
  const frames = useRef(0);
  useFrame(({ camera, viewport, setDpr }, dt) => {
    if (dt > 0.04 && dt < 0.5) frames.current++;
    else frames.current = Math.max(0, frames.current - 1);
    if (frames.current > 14 && viewport.dpr > 1) {
      setDpr(1);
      frames.current = 0;
    }
    const f = reduced ? 1 : 1 - Math.exp(-dt * 7);
    metal.color.lerp(target, f);
    const k = progress.current - 0.5;
    group.current!.rotation.y = THREE.MathUtils.lerp(
      group.current!.rotation.y,
      0.5 + k * 0.9,
      f,
    );
    camera.zoom = THREE.MathUtils.lerp(camera.zoom, zoom * (1 + 0.11 * k), f);
    camera.updateProjectionMatrix();
  });
  return (
    <>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping={!reduced}
        rotateSpeed={0.72}
      />
      <directionalLight position={[3, 6, 4]} intensity={3} />
      <group
        ref={group}
        position={[0.08, -0.12, 0]}
        rotation={[0.72, 0.5, 0.44]}
      >
        <mesh material={metal}>
          <torusGeometry args={[1, 0.13, 24, 96]} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0, 0, s * 0.102]} material={metal}>
              <torusGeometry args={[1, 0.042, 12, 96]} />
            </mesh>
            {Array.from({ length: 24 }, (_, i) => (
              <group rotation-z={s * (i * 0.079 + 0.35)} key={i}>
                <mesh position={[0, 1.122, 0]} material={metal}>
                  <sphereGeometry args={[0.039, 10, 8]} />
                </mesh>
              </group>
            ))}
            <mesh
              position={[s * 0.57, 0.865, 0]}
              rotation-z={s * 0.92}
              scale={[0.13, 0.41, 0.19]}
              material={metal}
            >
              <sphereGeometry args={[1, 24, 16]} />
            </mesh>
          </group>
        ))}
        <group position={[0, 1.13, 0]} scale={[1, 1, 1.15]}>
          <mesh material={metal}>
            <cylinderGeometry args={[0.62, 0.39, 0.24, 48]} />
          </mesh>
          <mesh material={metal} position-y={0.15} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.505, 0.04, 12, 64]} />
          </mesh>
          <mesh material={jewel} geometry={gem} position-y={0.18} />
          {Array.from({ length: 16 }, (_, i) => (
            <group key={i} rotation-y={(i * Math.PI) / 8}>
              <mesh position={[0.625, 0.13, 0]} material={metal}>
                <cylinderGeometry args={[0.13, 0.095, 0.16, 16]} />
              </mesh>
              <mesh position={[0.625, 0.226, 0]} material={jewel}>
                <icosahedronGeometry args={[0.106, 1]} />
              </mesh>
              {i % 4 === 0 && (
                <mesh
                  position={[0.477, 0.235, 0]}
                  scale={[1, 1.9, 1]}
                  material={metal}
                >
                  <sphereGeometry args={[0.046, 16, 12]} />
                </mesh>
              )}
              <mesh position={[0.615, 0.219, 0.122]} material={metal}>
                <sphereGeometry args={[0.032, 10, 8]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </>
  );
}
export default function Studio(props: Props) {
  const root = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const canvas = useRef<import("@react-three/fiber").RootState | null>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      canvas.current?.setFrameloop(visible.current ? "always" : "never");
    });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);
  return (
    <div
      ref={root}
      className="absolute inset-0"
      aria-label="Drag to rotate the demonstration model"
    >
      <Canvas
        camera={{ position: [0, 0, 6.4], fov: 36 }}
        dpr={[
          1,
          matchMedia(largeMotion).matches
            ? choreography.dpr.desktop
            : choreography.dpr.touch,
        ]}
        gl={{ antialias: true, alpha: true }}
        onCreated={(state) => {
          canvas.current = state;
          state.setFrameloop(visible.current ? "always" : "never");
        }}
      >
        <Ring {...props} />
      </Canvas>
    </div>
  );
}
