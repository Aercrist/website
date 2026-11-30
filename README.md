# Aercrist

Aercrist builds an AI lab's model into a brain-inspired core, so the lab can ship it as a chip with no weights file to hand over.

We design neuromorphic cores for transformers and large language models, with memory next to the circuits that use it. Our first customers are AI labs and AI software vendors: they can use our design services, as a single run or a core production line that ships a new core every three months, and our design licences. Teams that run models can buy our cores, tuned for power, speed or context capacity. Every core ships with its measured energy per token and the conditions behind it.

The design system is locked in `DESIGN.md`; the tokens are in `src/app/tokens.css`.

The public site is this app. The domain is expected to be [aercrist.com](https://aercrist.com). Contact mail is ben@aercrist.com.

## Register interest form

The form posts to a Google Form. Its `formResponse` URL, entry IDs and choice values are in `src/lib/interest-config.ts`, and they must match the live form exactly. The form posts with `no-cors`, so Google's reply can't be read and a mismatch fails without an error.

## Blog

Each post is a page at `src/app/blog/<slug>/page.tsx`, with its share card in `opengraph-image.tsx` beside it. Posts share `src/app/blog/post.css` and the figure components in `src/components/blog`. There is no index page yet: `/blog` redirects to the first post in `next.config.ts`.

The Ternary Bonsai post has a presentation of the study: a self-contained three.js page in `public/presentations/ternary-bonsai-27b`, served at `/blog/ternary-bonsai-27b-silicon/presentation` by a rewrite in `next.config.ts`. The post shows a still of its title slide (`public/images/notes/ternary-bonsai-presentation.webp`) and loads the presentation only when a reader plays it. Its share card is `card.jpg` beside it. Its background music is generated in the browser by `music.js` beside it, driven by the deck's position; `docs/presentation-music.md` documents it.
