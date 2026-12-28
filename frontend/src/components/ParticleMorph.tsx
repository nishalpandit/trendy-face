import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";

const COUNT = 16000;
const RES = 220;

function sample(img: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = c.height = RES;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, RES, RES);
  const d = g.getImageData(0, 0, RES, RES).data;
  const lit: number[] = [];
  for (let i = 0; i < RES * RES; i++) if (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] > 75) lit.push(i);
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  for (let n = 0; n < COUNT; n++) {
    const i = lit.length ? lit[Math.floor(Math.random() * lit.length)] : 0;
    const r = d[i * 4] / 255, gr = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255;
    pos.set([((i % RES) + Math.random()) / RES * 2 - 1, 1 - (Math.floor(i / RES) + Math.random()) / RES * 2, (r + gr + b) / 3 * 0.35 - 0.15], n * 3);
    col.set([r, gr, b], n * 3);
  }
  return { pos, col };
}

const vertex = /* glsl */ `
  attribute vec3 p1; attribute vec3 p2; attribute vec3 c0; attribute vec3 c1; attribute vec3 c2; attribute float seed;
  uniform float uP; uniform float uT; uniform float uSize;
  varying vec3 vC;
  void main() {
    float s = clamp(uP, 0.0, 2.0);
    float local = s < 1.0 ? s : s - 1.0;
    float k = smoothstep(0.0, 1.0, clamp((local - seed * 0.35) / 0.65, 0.0, 1.0));
    vec3 a = s < 1.0 ? position : p1;
    vec3 b = s < 1.0 ? p1 : p2;
    vec3 p = mix(a, b, k);
    float burst = sin(k * 3.14159);
    float ang = seed * 40.0 + uT * 0.6 + p.y * 3.0;
    p += vec3(cos(ang), sin(ang * 1.3) * 0.6, sin(ang)) * burst * (0.18 + seed * 0.55);
    p.xy += 0.004 * vec2(sin(uT + seed * 60.0), cos(uT * 1.2 + seed * 80.0));
    vC = mix(s < 1.0 ? c0 : c1, s < 1.0 ? c1 : c2, k) * (1.0 + burst * 0.5);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.7 + seed * 0.7) / -mv.z;
  }
`;
const fragment = /* glsl */ `
  uniform float uAlpha; varying vec3 vC;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vC, smoothstep(0.5, 0.2, d) * uAlpha);
  }
`;

/**
 * Three photographs (ingredient → powder → product) shot on black. Between stages the
 * picture breaks into coloured particles and reassembles; at rest the photo resolves.
 * `progress` runs 0..2.
 */
export default function ParticleMorph({ images, progress, className = "" }: { images: string[]; progress: RefObject<number>; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const photos = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch {
      renderer = null;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
    // Distance at which the z=0 plane spanning -1..1 exactly fills the square.
    camera.position.z = 1 / Math.tan((35 * Math.PI) / 360);
    const geo = new THREE.BufferGeometry();
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false,
      uniforms: { uP: { value: 0 }, uT: { value: 0 }, uSize: { value: 10 }, uAlpha: { value: 0 } },
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    if (renderer) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      el.appendChild(renderer.domElement);
    }

    let ready = false, dead = false, visible = true, raf = 0, shown = progress.current ?? 0, mx = 0, my = 0;
    Promise.all(images.map((src) => new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = src;
    }))).then((loaded) => {
      if (dead || !renderer) return;
      const [a, b, c] = loaded.map(sample);
      geo.setAttribute("position", new THREE.BufferAttribute(a.pos, 3));
      geo.setAttribute("p1", new THREE.BufferAttribute(b.pos, 3));
      geo.setAttribute("p2", new THREE.BufferAttribute(c.pos, 3));
      geo.setAttribute("c0", new THREE.BufferAttribute(a.col, 3));
      geo.setAttribute("c1", new THREE.BufferAttribute(b.col, 3));
      geo.setAttribute("c2", new THREE.BufferAttribute(c.col, 3));
      geo.setAttribute("seed", new THREE.BufferAttribute(Float32Array.from({ length: COUNT }, Math.random), 1));
      scene.add(points);
      ready = true;
    }).catch(() => {});

    const resize = () => {
      const w = el.clientWidth;
      renderer?.setSize(w, w, false);
      mat.uniforms.uSize.value = (w / 130) * Math.min(devicePixelRatio, 1.75) * camera.position.z;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const move = (e: PointerEvent) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    };
    addEventListener("pointermove", move);

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      shown += ((progress.current ?? 0) - shown) * 0.09;
      const nearest = Math.round(shown);
      const off = Math.abs(shown - nearest);
      const photo = ready || !renderer ? Math.max(0, 1 - off / 0.14) : 1;
      photos.current.forEach((img, i) => {
        if (!img) return;
        img.style.opacity = String(i === nearest ? photo : 0);
        img.style.transform = `scale(${1 + off * 0.12}) translate(${mx * -8}px, ${my * -8}px)`;
      });
      if (ready && renderer) {
        mat.uniforms.uP.value = shown;
        mat.uniforms.uT.value = t / 1000;
        mat.uniforms.uAlpha.value = 1 - photo;
        points.rotation.y += (mx * 0.45 - points.rotation.y) * 0.05;
        points.rotation.x += (my * 0.25 - points.rotation.x) * 0.05;
        renderer.render(scene, camera);
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("pointermove", move);
      geo.dispose();
      mat.dispose();
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [images, progress]);

  return (
    <div ref={host} className={`relative aspect-square w-full mix-blend-screen ${className}`}>
      {images.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} ref={(n) => { photos.current[i] = n; }} src={src} alt="" className="absolute inset-0 h-full w-full opacity-0 [mask-image:radial-gradient(closest-side,black_82%,transparent)]" />
      ))}
    </div>
  );
}
