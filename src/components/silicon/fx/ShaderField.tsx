"use client";

import { useEffect, useRef, useState } from "react";
import {
  Aurora,
  CursorTrail,
  FilmGrain,
  FloatingParticles,
  Godrays,
  HexGrid,
  MeshGradient,
  Shader,
} from "shaders/react";
import { useMotionEnabled } from "@/components/silicon/fx/Reveal";
import { cn } from "@/lib/silicon/cn";

type Field = "hero" | "ideas" | "close";

const STOPS = [
  { color: "#05110d", position: 0 },
  { color: "#06281c", position: 0.42 },
  { color: "#00BE75", position: 0.72 },
  { color: "#d7ffe8", position: 1 },
];

export function ShaderField({ variant, className }: { variant: Field; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [gone, setGone] = useState(false);
  const motion = useMotionEnabled();

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setLive(entry.isIntersecting),
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={host} aria-hidden className={cn("si-shader pointer-events-none absolute inset-0", className)}>
      {live && !gone ? (
        <Shader
          className="size-full"
          colorSpace="srgb"
          toneMapping="neutral"
          onUnavailable={() => setGone(true)}
        >
          <MeshGradient
            colorA="#05110d"
            colorB="#00BE75"
            stops={STOPS}
            count={variant === "ideas" ? 3 : 5}
            smoothness={2.4}
            variation={0.2}
            swirl={variant === "close" ? -0.2 : 0.22}
            drift={0.35}
            speed={motion ? (variant === "hero" ? 0.28 : 0.16) : 0}
            seed={variant === "close" ? 4 : 1}
          />
          {variant !== "ideas" ? (
            <Aurora
              colorA="#03140e"
              colorB="#00BE75"
              colorC="#e7fff3"
              intensity={variant === "hero" ? 42 : 70}
              curtainCount={3}
              speed={motion ? 1.1 : 0}
              waviness={36}
              rayDensity={14}
              height={variant === "hero" ? 90 : 140}
              center={variant === "close" ? { x: 0.5, y: 1 } : { x: 0.72, y: 0.15 }}
              blendMode="screen"
              opacity={0.72}
            />
          ) : null}
          {variant === "hero" ? (
            <Godrays
              center={{ x: 0.78, y: 0.05 }}
              density={0.22}
              intensity={0.45}
              spotty={0.35}
              speed={motion ? 0.25 : 0}
              rayColor="#7dffc3"
              backgroundColor="transparent"
              blendMode="screen"
              opacity={0.45}
            />
          ) : null}
          {variant !== "close" ? (
            <HexGrid
              colorA="#05110d"
              colorB="#00BE75"
              cells={variant === "hero" ? 14 : 18}
              thickness={0.6}
              softness={0.35}
              opacity={variant === "hero" ? 0.18 : 0.28}
              blendMode="screen"
            />
          ) : null}
          <FloatingParticles
            count={variant === "hero" ? 90 : 48}
            speed={motion ? 0.12 : 0}
            angle={90}
            angleVariance={40}
            randomness={0.4}
            twinkle={0.65}
            particleSize={variant === "hero" ? 1.4 : 0.9}
            softness={0.85}
            shape="glow"
            particleColor="#b8ffd9"
            cursorStrength={variant === "hero" && motion ? 0.55 : 0}
            blendMode="screen"
            opacity={0.85}
          />
          <FilmGrain strength={0.18} bias={1.2} animated={motion} blendMode="overlay" opacity={0.55} />
          {variant === "hero" && motion ? (
            <CursorTrail colorA="#00BE75" colorB="#e7fff3" radius={0.7} length={0.8} softness={0.8} blendMode="screen" opacity={0.7} />
          ) : null}
        </Shader>
      ) : null}
    </div>
  );
}
