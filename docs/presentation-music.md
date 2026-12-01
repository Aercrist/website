# The Ternary Bonsai presentation's music

The presentation at `/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation` plays a generative background bed made in the browser by `public/presentations/ternary-bonsai-27b/music.js`. It is cold, clinical and a little unstable at every step, and it builds as the deck moves forward and releases as it moves back. Every sound is synthesised with the Web Audio API: no samples, no network, nothing to license. The mood takes after Radiohead's "Everything in Its Right Place"; the harmony and the vocal material are original.

## How the deck drives it

One number drives the music: `progress`, from 0.0 to 1.0. The deck sets it to the position of the current step among all its steps (`deckProgress()` in `index.html`): 0 on the first step of the first slide, 1 on the last step of the last, one step of 1/36 in between. Moving forward raises it, moving back lowers it, and a jump (Home, End, the slide grid, a link to `#energy-2`) sets it directly. The engine follows any new value with a time constant of 0.22 s, so it is about 95% of the way there in 0.65 s, and every audio parameter then glides with a time constant of 0.12 s. There are no hard cuts.

- The music starts on the reader's first key press, click or tap, as browsers require, and fades in over about a second.
- M, or the Sound button at the bottom left, switches it (and the deck's interface sounds) on and off. On the deck's own page sound starts on; inside the blog post (`?embed=1`) it starts off until the reader presses Sound.
- When the deck is scrolled off screen or the tab is hidden, the music fades out and the audio context is suspended after 1.5 s; it resumes when the deck comes back.

## API

`music.js` defines `window.BonsaiMusic`. The deck exposes its running engine as `window.bonsaiMusic`, so it can be driven from the browser console.

```js
const m = BonsaiMusic.create(audioContext, { destination: audioContext.destination, progress: 0 });
await m.ready;          // vocal buffers synthesised, audio graph built
m.start();              // begin scheduling (a 25 ms loop with 150 ms of look-ahead)
m.setEnabled(true);     // fade in (false fades out)
m.setProgress(0.4);     // glide toward 0.4; setProgress(0.4, true) jumps without the glide
m.nudge(+1 / 36);       // move the target by a step
m.progress; m.target;   // the smoothed value and the target
m.setActive(false);     // fade out while the page is hidden
m.setLevel(-10);        // output trim in dB, for example under a live voiceover
m.stop();
```

For offline rendering, `m.scheduleUntil(t)` schedules every event up to context time `t`, and `m.update()` runs one step of the real-time loop by hand.

## The layers

| Layer | What it is |
| --- | --- |
| Grains | Four vocal-like phrases of 1.7 s, made by formant synthesis: a band-limited glottal source with vibrato and breath noise, through three formant band-passes that glide through vowels, shaped into soft syllables. Each is pitched on a note of the key (F3, A♭3, C4, E♭4) and also kept reversed. Grains of 80–200 ms are read from these buffers with a Hann-like envelope and a random pan, at a pitch that lands on a tone of the current pad voicing. |
| Pad | Three voices, each two sawtooth oscillators detuned ±7 cents, through one low-pass filter. The voicing changes every 21 s through six original voicings, each voice gliding to its new note with a 2.5 s time constant. Slow sine LFOs with periods of 23 s (cutoff), 17 s (level) and 29 s (detune) move it. |
| Pulse | Short bursts of band-passed noise (2.6–6 kHz, 15–40 ms decay) at Poisson-random times, so they never line up into a beat, with a little of each sent to the delay. |
| Instability | Bit and sample-rate reduction on the grains (an AudioWorklet; where worklets are not available, bit reduction alone by a wave shaper), a 0.29 s feedback delay with a darkening loop whose time drifts by up to 2.5 ms (a 19 s LFO), and micro-stutters: three repeats of a 22–33 ms slice, always under 100 ms. A 13 s LFO moves the grains' low-pass. |
| Space and output | A generated 2.6 s reverb, a gentle compressor (−26 dB threshold, ratio 2.5), the loudness trim below, the on/off gate and the output level. |

## Progress to sound

Each value is `lerp(a, b, progress ^ curve)`; frequencies marked log move on a log scale. The ranges live in `MAP` at the top of `music.js`.

| Parameter | At 0 | At 0.5 | At 1 | Curve |
| --- | --- | --- | --- | --- |
| Grain rate, per second (mean, Poisson) | 1.1 | 5.2 | 12.0 | 1.4 |
| Grain length, ms | 125–200 | 103–175 | 80–150 | 1 |
| Grain read-position jitter, share of the voice | 0.03 | 0.20 | 0.38 | 1 |
| Read-head scan, voices per second | 0.03 | 0.12 | 0.20 | 1 |
| Grain detune, ± cents | 4 | 27 | 60 | 1.3 |
| Chance of an octave or fifth leap | 0.00 | 0.24 | 0.55 | 1.2 |
| Chance a grain plays reversed | 0.00 | 0.21 | 0.45 | 1.1 |
| Grain pan width | 0.15 | 0.50 | 0.85 | 1 |
| Grain layer level | 0.55 | 0.60 | 0.66 | 1 |
| Grain low-pass, Hz | 2600 | 4266 | 7000 | 1, log |
| Pad low-pass cutoff, Hz | 240 | 806 | 2300 | 0.9, log |
| Pad filter resonance (Q) | 0.60 | 1.40 | 2.20 | 1 |
| Pad level | 0.50 | 0.58 | 0.66 | 1 |
| Slow-LFO depth (scales all five LFOs) | 0.04 | 0.46 | 1.00 | 1.2 |
| Pulse rate, per second (Poisson) | 0.22 | 1.13 | 2.30 | 1.2 |
| Pulse level | 0.010 | 0.025 | 0.040 | 1 |
| Crush mix (wet share) | 0.00 | 0.11 | 0.30 | 1.4 |
| Crush bit depth | 14.0 | 10.8 | 7.5 | 1 |
| Crush sample hold, samples | 1.0 | 1.9 | 3.5 | 1.4 |
| Delay send from grains | 0.06 | 0.17 | 0.28 | 1 |
| Delay feedback | 0.08 | 0.22 | 0.42 | 1.3 |
| Micro-stutters per second (Poisson) | 0.015 | 0.142 | 0.400 | 1.6 |
| Reverb send from grains | 0.22 | 0.27 | 0.32 | 1 |
| Loudness trim, dB | −6.4 | −6.1 | −5.2 | measured, see below |

The LFO depths scale with the slow-LFO depth: the cutoff LFO swings 45% of the cutoff, the level LFO 30% of the pad level, the detune LFO 14 cents, the grain low-pass LFO 900 Hz and the delay time 2.5 ms.

## Loudness and stability

Measured on offline renders at 48 kHz (ITU-R BS.1770 K-weighting with the absolute and relative gates), 23 s at each value after a 3 s warm-up. The trim sets the bed between about −21.5 LUFS at the first step and −18.5 LUFS at the last, so it rises by 3 LU as it builds and keeps the same headroom under a voice.

| Progress | 0 | 0.1 | 0.25 | 0.4 | 0.5 | 0.6 | 0.75 | 0.9 | 1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Integrated loudness, LUFS | −21.5 | −21.1 | −20.8 | −20.3 | −20.1 | −19.7 | −19.2 | −18.8 | −18.5 |
| Sample peak, dBFS | −12.7 | −12.1 | −11.9 | −10.9 | −10.5 | −9.7 | −8.8 | −8.4 | −7.5 |

Held for four minutes, the loudness of each minute stays within 0.35 LU at progress 0 (−21.4 to −21.8 LUFS) and within 0.1 LU at progress 1 (−18.7 to −18.8 LUFS): the feedback is bounded below 0.5 and darkens on every pass, the read head and the voicings cycle, and no value walks. A render that steps progress up from 0 to 1 and back down in eighths shows the brightness of the bed rising and falling with it in both directions.

To sit the bed under a recorded voiceover at about −16 LUFS, lower it with `setLevel(-10)` or so; the mapping keeps its shape.

## Changing it

Edit `MAP` in `music.js` and reload the deck. If a change moves the level, re-measure and update `MAP.trimDb` (one value per 0.25 of progress). The deck's own file, `index.html` in the same folder, loads `music.js` with a plain script tag.
