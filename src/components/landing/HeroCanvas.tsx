import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Drama, Ticket } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactElement } from "react";
import * as THREE from "three";

import { cloudPoints, pointsFromSvg, pointsFromText } from "./particleShapes";

interface Targets {
  masks: Float32Array;
  ticket: Float32Array;
  text: Float32Array;
  cloud: Float32Array;
  count: number;
}

interface HeroCanvasProps {
  progressRef: MutableRefObject<number>;
  active: boolean;
  onReady?: (count: number) => void;
}

const GOLD = ["#B89B72", "#D8C19C", "#E9D8B4"];
const BORDEAUX = ["#8C1C2B", "#B22B3E", "#C9475A"];

const vertexShader = /* glsl */ `
  attribute vec3 aMasks;
  attribute vec3 aTicket;
  attribute vec3 aText;
  attribute vec3 aCloud;
  attribute vec3 aColor;
  attribute float aSeed;

  uniform float uProgress;
  uniform float uIntro;
  uniform float uTime;
  uniform float uIconScale;
  uniform float uTextScale;
  uniform float uCloudScale;
  uniform float uSize;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  float ease(float t) { return t * t * (3.0 - 2.0 * t); }

  // Passaggio A -> nuvola -> B, con un piccolo sfasamento per particella
  vec3 morph(vec3 a, vec3 b, vec3 cloud, float t, out float scatter) {
    float local = clamp((t - aSeed * 0.18) / 0.82, 0.0, 1.0);
    scatter = sin(local * 3.14159265);
    if (local < 0.5) return mix(a, cloud, ease(local * 2.0));
    return mix(cloud, b, ease((local - 0.5) * 2.0));
  }

  void main() {
    vec3 masks = aMasks * uIconScale;
    vec3 ticket = aTicket * uIconScale;
    vec3 text = aText * uTextScale;
    vec3 cloud = aCloud * uCloudScale;

    float p = uProgress;
    float scatter = 0.0;
    vec3 pos;
    // 0.00-0.12 maschere | 0.12-0.42 -> biglietto | 0.42-0.56 biglietto | 0.56-0.86 -> scritta | 0.86-1 scritta
    if (p < 0.12) {
      pos = masks;
    } else if (p < 0.42) {
      pos = morph(masks, ticket, cloud, (p - 0.12) / 0.30, scatter);
    } else if (p < 0.56) {
      pos = ticket;
    } else if (p < 0.86) {
      pos = morph(ticket, text, cloud, (p - 0.56) / 0.30, scatter);
    } else {
      pos = text;
    }

    // ingresso iniziale: dalla nuvola alla prima forma
    float intro = ease(clamp((uIntro - aSeed * 0.3) / 0.7, 0.0, 1.0));
    pos = mix(cloud * 1.4, pos, intro);
    scatter = max(scatter, 1.0 - intro);

    // respiro leggero, più forte quando sono sciolte
    float amp = 0.012 + scatter * 0.09;
    pos.x += sin(uTime * 0.9 + aSeed * 40.0) * amp;
    pos.y += cos(uTime * 0.8 + aSeed * 31.0) * amp;
    pos.z += sin(uTime * 0.6 + aSeed * 17.0) * amp * 2.0;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.65 + aSeed * 0.7);
    gl_PointSize = size * uPixelRatio * (10.0 / -mv.z);
    vColor = aColor;
    vAlpha = 0.85 - scatter * 0.25;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`;

const coneVertex = /* glsl */ `
  uniform float uHeight;
  varying float vH;
  varying float vFacing;
  void main() {
    vH = (position.y + uHeight * 0.5) / uHeight;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vFacing = abs(dot(n, normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }
`;

const coneFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying float vH;
  varying float vFacing;
  void main() {
    float a = pow(vFacing, 2.0) * (0.25 + 0.75 * vH) * smoothstep(0.0, 0.35, vH) * uStrength;
    gl_FragColor = vec4(uColor, a);
  }
`;

function useLayout(): { iconScale: number; textScale: number; cloudScale: number; offsetY: number; viewH: number; viewW: number } {
  const { viewport, camera, size } = useThree();
  const view = viewport.getCurrentViewport(camera, new THREE.Vector3(0, 0, 0));
  const viewW = view.width;
  const viewH = view.height;
  const mobile = size.width < 768;
  const iconScale = Math.min(viewW * (mobile ? 0.36 : 0.3), viewH * (mobile ? 0.2 : 0.23));
  const textScale = Math.min(viewW * (mobile ? 0.37 : 0.3), viewH * 0.55);
  const offsetY = viewH * (mobile ? 0.12 : 0.1);
  return { iconScale, textScale, cloudScale: Math.min(Math.max(iconScale * 1.2, textScale * 0.7), viewW * 0.42), offsetY, viewH, viewW };
}

function Particles({ targets, progressRef }: { targets: Targets; progressRef: MutableRefObject<number> }): ReactElement {
  const group = useRef<THREE.Group>(null);
  const smooth = useRef(progressRef.current);
  const layout = useLayout();
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const { count } = targets;
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const color = new THREE.Color();
    for (let i = 0; i < count; i += 1) {
      const palette = Math.random() < 0.68 ? GOLD : BORDEAUX;
      color.set(palette[Math.floor(Math.random() * palette.length)]);
      colors.set([color.r, color.g, color.b], i * 3);
      seeds[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(targets.masks, 3));
    g.setAttribute("aMasks", new THREE.BufferAttribute(targets.masks, 3));
    g.setAttribute("aTicket", new THREE.BufferAttribute(targets.ticket, 3));
    g.setAttribute("aText", new THREE.BufferAttribute(targets.text, 3));
    g.setAttribute("aCloud", new THREE.BufferAttribute(targets.cloud, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    return g;
  }, [targets]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: {
          uProgress: { value: 0 },
          uIntro: { value: 0 },
          uTime: { value: 0 },
          uIconScale: { value: 1 },
          uTextScale: { value: 1 },
          uCloudScale: { value: 1 },
          uSize: { value: 3 },
          uPixelRatio: { value: 1 },
        },
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state, delta) => {
    const u = material.uniforms;
    const dt = Math.min(delta, 0.1);
    // lerp verso il valore dello scroll: movimento fluido anche all'indietro
    smooth.current += (progressRef.current - smooth.current) * (1 - Math.exp(-dt * 5));
    u.uProgress.value = smooth.current;
    u.uIntro.value = Math.min(1, u.uIntro.value + dt / 1.6);
    u.uTime.value = state.clock.elapsedTime;
    u.uIconScale.value = layout.iconScale;
    u.uTextScale.value = layout.textScale;
    u.uCloudScale.value = layout.cloudScale;
    u.uPixelRatio.value = dpr;
    u.uSize.value = targets.count < 4000 ? 3.4 : 3.1;
    if (group.current) {
      group.current.position.y = layout.offsetY;
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.14 * (1 - smooth.current * 0.7);
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.05;
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

function Spotlight(): ReactElement {
  const layout = useLayout();
  const top = layout.viewH / 2 + 0.4;
  const bottom = layout.offsetY - layout.viewH * 0.32;
  const height = top - bottom;
  const radius = Math.min(layout.viewW * 0.48, layout.iconScale * 1.9);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: coneVertex,
        fragmentShader: coneFragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uHeight: { value: 1 },
          uColor: { value: new THREE.Color("#F3E3C3") },
          uStrength: { value: 0.16 },
        },
      }),
    [],
  );
  material.uniforms.uHeight.value = height;

  // cono con la punta in alto (radius top quasi 0, base larga in basso)
  return (
    <group position={[0, bottom + height / 2, -1.5]}>
      <mesh material={material} renderOrder={-1}>
        <cylinderGeometry args={[0.12, radius, height, 64, 1, true]} />
      </mesh>
    </group>
  );
}

export default function HeroCanvas({ progressRef, active, onReady }: HeroCanvasProps): ReactElement {
  const dramaRef = useRef<SVGSVGElement>(null);
  const ticketRef = useRef<SVGSVGElement>(null);
  const [targets, setTargets] = useState<Targets | null>(null);

  useEffect(() => {
    let cancelled = false;
    const count = window.innerWidth < 768 ? 2500 : 7000;
    async function build(): Promise<void> {
      if (!dramaRef.current || !ticketRef.current) return;
      const [masks, ticket, text] = await Promise.all([
        pointsFromSvg(dramaRef.current, count),
        pointsFromSvg(ticketRef.current, count),
        pointsFromText("NON C'È", count),
      ]);
      if (!cancelled) {
        setTargets({ masks, ticket, text, cloud: cloudPoints(count), count });
        onReady?.(count);
      }
    }
    build().catch((error: unknown) => {
      console.warn("Animazione particelle non disponibile", error);
    });
    return () => {
      cancelled = true;
    };
  }, [onReady]);

  return (
    <>
      <div aria-hidden="true" className="hidden">
        <Drama ref={dramaRef} />
        <Ticket ref={ticketRef} />
      </div>
      <Canvas
        data-testid="hero-canvas"
        className="!absolute inset-0"
        dpr={[1, 1.75]}
        frameloop={active ? "always" : "never"}
        camera={{ fov: 45, position: [0, 0, 10], near: 0.1, far: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      >
        <Spotlight />
        {targets ? <Particles targets={targets} progressRef={progressRef} /> : null}
      </Canvas>
    </>
  );
}
