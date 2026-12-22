import * as THREE from "three";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { picture } from "@/lib/catalogue";
// One draw call per scroll update. The image underneath remains available if WebGL fails.
export function ribbon(host: HTMLElement, silver: boolean) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(1.4, devicePixelRatio));
  const scene = new THREE.Scene(),
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const geometry = new THREE.PlaneGeometry(2, 2);
  let disposed = false;
  const img = host.querySelector("img")!;
  const texture = new THREE.TextureLoader().load(
    picture(silver ? 12 : 5),
    () => {
      if (disposed) return;
      host.append(canvas);
      render();
      img.style.visibility = "hidden";
    },
  );
  const material = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      product: { value: texture },
      phase: { value: 0 },
      silver: { value: silver },
      ratio: { value: 1 },
    },
    vertexShader: `varying vec2 coords;void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 coords;
 uniform float phase,ratio;
 uniform bool silver;
 uniform sampler2D product;
 void main(){
 vec2 p=coords-.5;
 p.x*=ratio;
 float wave=sin(coords.x*5.+phase*6.)*.17;
 float d=silver?length(p*vec2(.72,1.))-phase*1.7+.23:p.y+wave-phase*1.7+.84;
 float rip=sin(56.*d)*exp(-abs(d)*11.);
 vec2 uv=p*1.62+.5;
 vec4 photo=texture2D(product,uv);
 photo.a*=step(0.,min(uv.x,uv.y))*step(max(uv.x,uv.y),1.);
 float spec=sin(25.*d+wave*6.+rip)*.25+.72+.45*pow(abs(cos(d*28.-wave*7.)),16.);
 vec3 metal=(silver?vec3(.88,.92,.97):vec3(1.,.79,.47))*spec;
 float band=(1.-smoothstep(.08,.16,abs(d)))*(silver?.65:.93);
 float opacity=band+photo.a*(1.-band);
 vec3 composite=(metal*band+photo.rgb*photo.a*(1.-band))/max(opacity,.00001);
 gl_FragColor=vec4(composite,opacity);
 }`,
  });
  scene.add(new THREE.Mesh(geometry, material));
  function render() {
    renderer.render(scene, camera);
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    material.uniforms.ratio.value = host.clientWidth / host.clientHeight;
    render();
  });
  resize.observe(host);
  const lost=()=>{img.style.visibility="";canvas.hidden=true};
  canvas.addEventListener("webglcontextlost",lost);
  const trigger = ScrollTrigger.create({
    trigger: host,
    start: "top bottom",
    end: "bottom 25%",
    onUpdate: (t) => {
      material.uniforms.phase.value = t.progress;
      render();
    },
  });
  material.uniforms.phase.value = trigger.progress;
  return () => {
    disposed = true;
    trigger.kill();
    resize.disconnect();
    img.style.visibility = "";
    canvas.removeEventListener("webglcontextlost",lost);canvas.remove();
    geometry.dispose();
    texture.dispose();
    material.dispose();
    renderer.dispose();
  };
}
