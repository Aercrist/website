"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";

/* The study as a presentation (public/presentations/ternary-bonsai-27b, served at `href`). A still of its
   title slide stands in until the reader asks for it, so the post loads no three.js and starts no WebGL by
   itself. On a wide screen with a mouse it plays in place; on phones and tablets, and without script, the
   link opens the presentation's own page, which fills the screen. */
export function DeckEmbed({ href, poster, title }: { href: string; poster: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  function play(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!window.matchMedia("(min-width: 48rem) and (pointer: fine)").matches) return;
    event.preventDefault();
    setPlaying(true);
  }

  return (
    <div className="note__frame note__frame--dark note__deck">
      {playing ? (
        <iframe
          ref={frame}
          src={`${href}?embed=1`}
          title={title}
          allow="fullscreen"
          allowFullScreen
          onLoad={() => frame.current?.focus()}
        />
      ) : (
        <a href={href} className="note__deck-play" onClick={play}>
          <Image src={poster} alt="" fill sizes="(min-width: 64rem) 60rem, 100vw" unoptimized />
          <span className="btn btn--accent note__deck-cta">Play the presentation</span>
        </a>
      )}
    </div>
  );
}
