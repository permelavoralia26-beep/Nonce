import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { externalLinkProps, links, siteConfig } from "@/lib/config";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { cn } from "@/lib/utils";

import { WhatsAppIcon } from "./icons";

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = lazy(() => import("./HeroCanvas"));

type Stage = 0 | 1 | 2;

function stageFor(progress: number): Stage {
  if (progress < 0.3) return 0;
  if (progress < 0.7) return 1;
  return 2;
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function HeroActions({ className }: { className?: string }): ReactElement {
  return (
    <div className={cn("flex flex-col items-center gap-3 sm:flex-row sm:justify-center", className)}>
      <Button asChild variant="gold" className="w-64 sm:w-auto">
        <a href="#eventi">Scopri gli eventi</a>
      </Button>
      <Button asChild variant="outlineLight" className="w-64 sm:w-auto">
        <a {...externalLinkProps(links.whatsapp)} data-testid="hero-whatsapp">
          <WhatsAppIcon />
          Scrivici su WhatsApp
        </a>
      </Button>
    </div>
  );
}

const heroBackground =
  "bg-ink bg-[radial-gradient(ellipse_at_50%_20%,#4a1a22_0%,#2A0E12_55%,#1c080b_100%)]";

/** Versione ferma: solo la scritta finale (riduci movimento o niente WebGL). */
function StaticHero(): ReactElement {
  return (
    <section
      id="top"
      data-testid="hero"
      data-hero-mode="static"
      className={cn("relative flex min-h-svh flex-col items-center justify-center px-4 pt-16 text-center text-ivory", heroBackground)}
    >
      <h1 className="sr-only">{siteConfig.name} — spazio culturale e teatrale a Torino</h1>
      <p
        aria-hidden="true"
        data-testid="hero-static-title"
        className="font-display text-[clamp(4rem,18vw,11rem)] leading-none font-semibold text-gold-light"
      >
        NON C'È
      </p>
      <p className="mt-6 font-display text-3xl text-ivory sm:text-4xl">Teatro. Musica. Incontri.</p>
      <HeroActions className="mt-10" />
    </section>
  );
}

function AnimatedHero(): ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [stage, setStage] = useState<Stage>(0);
  const [active, setActive] = useState(true);
  const [particles, setParticles] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progressRef.current = self.progress;
        setStage(stageFor(self.progress));
      },
      onRefresh: (self) => {
        progressRef.current = self.progress;
        setStage(stageFor(self.progress));
      },
    });
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      rootMargin: "100px",
    });
    observer.observe(section);
    return () => {
      trigger.kill();
      observer.disconnect();
    };
  }, []);

  const onReady = useCallback((count: number) => setParticles(count), []);

  const layer = "absolute inset-x-0 px-4 text-center transition-all duration-700 ease-out";
  const shown = "opacity-100 translate-y-0";
  const hidden = "pointer-events-none opacity-0 translate-y-4";

  return (
    <section
      id="top"
      ref={sectionRef}
      data-testid="hero"
      data-hero-mode="animated"
      data-particles={particles}
      data-stage={stage}
      className="relative h-[300vh] bg-ink"
    >
      <div className={cn("sticky top-0 h-svh overflow-hidden", heroBackground)}>
        <Suspense fallback={null}>
          <HeroCanvas progressRef={progressRef} active={active} onReady={onReady} />
        </Suspense>

        <h1 className="sr-only">{siteConfig.name} — spazio culturale e teatrale a Torino</h1>

        <div className="pointer-events-none absolute inset-x-0 bottom-24 h-44 sm:bottom-[max(2.5rem,7svh)] text-ivory sm:h-40">
          <p
            aria-hidden={stage !== 0}
            className={cn(layer, "bottom-8 font-display text-[clamp(2rem,7vw,4rem)] leading-tight", stage === 0 ? shown : hidden)}
          >
            Uno spazio dove
            <br className="sm:hidden" /> succedono cose
          </p>
          <p
            aria-hidden={stage !== 1}
            className={cn(layer, "bottom-8 font-display text-[clamp(2rem,7vw,4rem)] leading-tight text-gold-light", stage === 1 ? shown : hidden)}
          >
            Teatro. Musica. Incontri.
          </p>
          <div className={cn(layer, "bottom-0", stage === 2 ? cn(shown, "pointer-events-auto") : hidden)}>
            <HeroActions />
          </div>
        </div>

        <div
          aria-hidden="true"
          className={cn(
            "absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-semibold tracking-[0.3em] text-muted-dark uppercase transition-opacity duration-500",
            stage === 0 ? "opacity-80" : "opacity-0",
          )}
        >
          Scorri
        </div>
      </div>
    </section>
  );
}

export function Hero(): ReactElement {
  const reduced = useReducedMotion();
  const [webgl, setWebgl] = useState(true);
  useEffect(() => setWebgl(hasWebGL()), []);
  return reduced || !webgl ? <StaticHero /> : <AnimatedHero />;
}
