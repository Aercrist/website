/* Generative background music for the Ternary Bonsai presentation.

   One number drives everything: progress, from 0.0 (the first step of the deck) to 1.0 (the last).
   Moving forward raises it, moving back lowers it, and the engine follows any new value smoothly
   (a time constant of MAP.smoothing seconds, so about 95% of the way in 0.65 s). Every sound is
   synthesised in the browser: no samples, no network.

   Layers
     grains   vocal-like fragments made by formant synthesis (four short "voices" that glide through
              vowels), played back as 80-200 ms grains from those buffers and their reversed copies
     pad      three voices of two detuned saws through one low-pass filter, moving through a slow
              cycle of voicings; very slow LFOs (13 to 29 s periods) on cutoff, level and detune
     pulse    soft, irregular clicks of band-passed noise, Poisson-timed so they never form a beat
     unstable bit and sample-rate reduction on the grains, a short feedback delay, micro-stutters
   The harmony and the vocal material are original.

   API (window.BonsaiMusic)
     const m = BonsaiMusic.create(audioContext, { destination })
     await m.ready            buffers synthesised and graph built
     m.start()                begin scheduling (real time)
     m.setProgress(p, now)    target progress in 0..1; now=true jumps without the glide
     m.nudge(delta)           add delta to the target
     m.progress, m.target     current (smoothed) and target progress
     m.setEnabled(on)         fade in or out (the deck's sound switch)
     m.setActive(on)          fade out while the deck is hidden or off screen
     m.setLevel(dB)           output trim, e.g. -10 under a live voiceover
     m.scheduleUntil(t)       schedule every event up to context time t (offline rendering)
     m.update()               one step of the real-time loop, for driving an offline render by hand
     m.stop()

   docs/presentation-music.md in the website repository has the mapping table and the measured
   loudness at each progress value. */
(function (root) {
  'use strict';

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const dbToGain = (db) => Math.pow(10, db / 20);
  const smoothstep = (t) => t * t * (3 - 2 * t);

  /* Every mapping from progress to sound. A range is [value at 0, value at 1, curve]:
     value = lerp(a, b, progress ^ curve). Frequencies marked log glide on a log scale. */
  const MAP = {
    smoothing: 0.22, // s, how fast the engine follows a new progress value
    paramTau: 0.12, // s, the glide of every audio parameter once progress has moved
    grains: {
      perSecond: [1.1, 12, 1.4], // mean grain rate (Poisson)
      lengthMs: { short: [125, 80], long: [200, 150] }, // each grain lasts between short and long
      positionJitter: [0.025, 0.38, 1], // fraction of the voice buffer around the read head
      scanPerSecond: [0.03, 0.2, 1], // how fast the read head walks through the buffers
      detuneCents: [4, 60, 1.3], // random detune of each grain, +/-
      leapChance: [0, 0.55, 1.2], // chance of an octave or fifth leap away from the chord tone
      reverseChance: [0, 0.45, 1.1],
      panWidth: [0.15, 0.85, 1],
      level: [0.55, 0.66, 1],
      lowpassHz: [2600, 7000, 1], // log
    },
    pad: {
      cutoffHz: [240, 2300, 0.9], // log
      resonance: [0.6, 2.2, 1],
      level: [0.5, 0.66, 1],
      lfoDepth: [0.04, 1, 1.2], // scales every slow LFO
      chordSeconds: 21,
    },
    pulse: { perSecond: [0.22, 2.3, 1.2], level: [0.01, 0.04, 1] },
    crush: { mix: [0, 0.3, 1.4], bits: [14, 7.5, 1], hold: [1, 3.5, 1.4] },
    delay: { seconds: 0.29, send: [0.06, 0.28, 1], feedback: [0.08, 0.42, 1.3] },
    stutter: { perSecond: [0.015, 0.4, 1.6] }, // each stutter is 3 repeats of a 22-33 ms slice, under 100 ms
    reverb: { send: [0.22, 0.32, 1] },
    // Loudness trim in dB at progress 0, .25, .5, .75, 1, measured (ITU-R BS.1770, gated) so the
    // bed sits between about -22 LUFS at the start and -18.5 LUFS at the end.
    trimDb: [-6.4, -6.5, -6.1, -5.6, -5.2],
  };
  const at = (r, p) => lerp(r[0], r[1], Math.pow(clamp(p), r[2] == null ? 1 : r[2]));
  const atLog = (r, p) => r[0] * Math.pow(r[1] / r[0], Math.pow(clamp(p), r[2] == null ? 1 : r[2]));
  const trimAt = (p) => {
    const t = MAP.trimDb, x = clamp(p) * (t.length - 1), i = Math.min(t.length - 2, Math.floor(x));
    return lerp(t[i], t[i + 1], x - i);
  };

  /* Original voicings (MIDI notes), one every chordSeconds, cycling. */
  const VOICINGS = [[41, 56, 63], [37, 53, 60], [39, 55, 58], [36, 55, 63], [41, 60, 65], [34, 53, 61]];

  /* Formants: [centre Hz, bandwidth Hz, gain] for F1-F3. */
  const VOWELS = {
    a: [[730, 90, 1], [1090, 110, 0.5], [2440, 160, 0.28]],
    e: [[530, 70, 1], [1840, 100, 0.45], [2480, 150, 0.3]],
    i: [[300, 60, 1], [2290, 110, 0.35], [3010, 170, 0.3]],
    o: [[570, 80, 1], [840, 90, 0.55], [2410, 160, 0.22]],
    u: [[320, 70, 1], [870, 90, 0.4], [2240, 160, 0.18]],
  };
  const VOICES = [
    { midi: 53, vowels: ['a', 'o', 'u', 'o'] },
    { midi: 56, vowels: ['e', 'i', 'e', 'a'] },
    { midi: 60, vowels: ['o', 'a', 'e', 'i'] },
    { midi: 63, vowels: ['u', 'i', 'a', 'e'] },
  ];
  const VOICE_SECONDS = 1.7;

  /* One vocal-like phrase: a band-limited glottal source with vibrato and breath, through three
     formant band-passes that glide through the vowels, shaped into soft syllables. */
  function synthVoice(sr, voice, seed) {
    const n = Math.floor(sr * VOICE_SECONDS), f0 = mtof(voice.midi);
    let s = 12345 + seed * 7919;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const T = 2048, table = new Float32Array(T + 1), H = Math.max(4, Math.floor(4200 / f0));
    for (let h = 1; h <= H; h++) {
      const a = Math.pow(h, -1.15) * (h % 2 ? 1 : 0.85);
      for (let i = 0; i <= T; i++) table[i] += a * Math.sin((2 * Math.PI * h * i) / T);
    }
    const src = new Float32Array(n);
    let ph = rnd();
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const f = f0 * (1 + 0.005 * Math.sin(2 * Math.PI * 4.7 * t + seed) + 0.003 * Math.sin(2 * Math.PI * 0.9 * t + 2 * seed));
      ph += f / sr;
      ph -= Math.floor(ph);
      const x = ph * T, k = x | 0, fr = x - k;
      src[i] = (table[k] + (table[k + 1] - table[k]) * fr) * 0.6 + (rnd() * 2 - 1) * 0.06;
    }
    const out = new Float32Array(n), segs = voice.vowels.length - 1;
    for (let f = 0; f < 3; f++) {
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0 = 0, a1 = 0, a2 = 0, g = 0;
      for (let i = 0; i < n; i++) {
        if ((i & 31) === 0) {
          const u = (i / n) * segs, j = Math.min(segs - 1, u | 0), fr = smoothstep(clamp(u - j));
          const A = VOWELS[voice.vowels[j]][f], B = VOWELS[voice.vowels[j + 1]][f];
          const fc = lerp(A[0], B[0], fr), bw = lerp(A[1], B[1], fr);
          g = lerp(A[2], B[2], fr);
          const w = (2 * Math.PI * fc) / sr, al = Math.sin(w) / (2 * (fc / bw)), a0 = 1 + al;
          b0 = al / a0;
          a1 = (-2 * Math.cos(w)) / a0;
          a2 = (1 - al) / a0;
        }
        const x = src[i], y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        out[i] += y * g;
      }
    }
    const syl = 3 + (seed % 2);
    let pk = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const e = 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * ((t * syl) % 1)), 0.6);
      out[i] *= e * Math.min(1, t * 30, (1 - t) * 30);
      pk = Math.max(pk, Math.abs(out[i]));
    }
    const k = 0.9 / (pk || 1);
    for (let i = 0; i < n; i++) out[i] *= k;
    return out;
  }

  function impulse(ctx, seconds) {
    const sr = ctx.sampleRate, n = Math.floor(sr * seconds), b = ctx.createBuffer(2, n, sr);
    let s = 777;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr, coef = lerp(0.9, 0.12, t / seconds);
        lp += ((rnd() * 2 - 1) - lp) * coef;
        d[i] = lp * Math.exp(-t / 0.55) * Math.min(1, i / (sr * 0.008));
      }
    }
    return b;
  }

  /* Bit and sample-rate reduction, mixed with the dry signal. */
  const CRUSH_SRC = `class BonsaiCrush extends AudioWorkletProcessor{
    static get parameterDescriptors(){return[{name:'bits',defaultValue:16,minValue:2,maxValue:16,automationRate:'k-rate'},{name:'hold',defaultValue:1,minValue:1,maxValue:16,automationRate:'k-rate'},{name:'mix',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'}];}
    constructor(){super();this.h=[0,0];this.c=[0,0];}
    process(ins,outs,p){const i=ins[0],o=outs[0];const q=Math.pow(2,p.bits[0]-1),hold=p.hold[0],mix=p.mix[0];
      for(let ch=0;ch<o.length;ch++){const y=o[ch];const x=i&&(i[ch]||i[0]);if(!x){y.fill(0);continue;}let hv=this.h[ch],c=this.c[ch];
        for(let k=0;k<y.length;k++){if(c<=0){hv=Math.round(x[k]*q)/q;c+=hold;}c-=1;y[k]=x[k]*(1-mix)+hv*mix;}this.h[ch]=hv;this.c[ch]=c;}
      return true;}}
  registerProcessor('bonsai-crush',BonsaiCrush);`;

  function create(ctx, opts = {}) {
    const dest = opts.destination || ctx.destination;
    const st = {
      target: clamp(opts.progress || 0), cur: clamp(opts.progress || 0), applied: -1, lastT: 0,
      enabled: opts.enabled !== false, active: true, gateClosedAt: -1, idle: false,
      nextGrain: 0, nextPulse: 0, nextStutter: 0, nextChord: 0, chord: 0, head: 0, timer: 0, started: false,
    };
    const N = {};
    const engine = {
      MAP,
      get progress() { return st.cur; },
      get target() { return st.target; },
      setProgress(p, now) {
        st.target = clamp(+p || 0);
        if (now) { st.cur = st.target; apply(ctx.currentTime, true); }
      },
      nudge(d) { engine.setProgress(st.target + d); },
      setEnabled(on) { st.enabled = !!on; gate(); },
      setActive(on) { st.active = !!on; gate(); },
      setLevel(db) { if (N.level) N.level.gain.setTargetAtTime(dbToGain(db), ctx.currentTime, 0.2); },
      scheduleUntil(t) { schedule(t); },
      update() { tick(); }, // one step of the real-time loop; start() calls it every 25 ms
      start() {
        if (st.started) return;
        st.started = true;
        st.lastT = ctx.currentTime;
        const go = () => tick();
        st.timer = setInterval(go, 25);
        go();
      },
      stop() {
        clearInterval(st.timer);
        st.started = false;
        if (N.enable) N.enable.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      },
    };

    engine.ready = (async () => {
      let worklet = false;
      if (ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
        try {
          const url = URL.createObjectURL(new Blob([CRUSH_SRC], { type: 'application/javascript' }));
          await ctx.audioWorklet.addModule(url);
          worklet = true;
        } catch (e) { worklet = false; }
      }
      build(worklet);
      st.applied = -1;
      apply(ctx.currentTime, true);
      setChord(ctx.currentTime, true);
      const t0 = ctx.currentTime + 0.05;
      st.nextGrain = t0; st.nextPulse = t0 + 0.4; st.nextStutter = t0 + 2; st.nextChord = t0 + MAP.pad.chordSeconds;
      return engine;
    })();

    function build(worklet) {
      const sr = ctx.sampleRate;
      N.voices = VOICES.map((v, i) => {
        const data = synthVoice(sr, v, i + 1), n = data.length;
        const fwd = ctx.createBuffer(1, n, sr), rev = ctx.createBuffer(1, n, sr);
        fwd.copyToChannel(data, 0);
        const r = new Float32Array(n);
        for (let k = 0; k < n; k++) r[k] = data[n - 1 - k];
        rev.copyToChannel(r, 0);
        return { fwd, rev, midi: v.midi, seconds: n / sr };
      });
      N.noise = ctx.createBuffer(1, Math.floor(sr * 0.25), sr);
      { const d = N.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

      const G = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
      const F = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; };
      const LFO = (seconds) => { const o = ctx.createOscillator(); o.frequency.value = 1 / seconds; o.start(); return o; };

      // Output: bus -> gentle compressor -> loudness trim -> on/off gate -> user level -> destination
      N.bus = G(1); N.trim = G(1); N.enable = G(0); N.level = G(1);
      N.comp = ctx.createDynamicsCompressor();
      N.comp.threshold.value = -26; N.comp.knee.value = 10; N.comp.ratio.value = 2.5; N.comp.attack.value = 0.02; N.comp.release.value = 0.3;
      N.bus.connect(N.comp); N.comp.connect(N.trim); N.trim.connect(N.enable); N.enable.connect(N.level); N.level.connect(dest);

      // Reverb, cold and short-ish
      N.rev = ctx.createConvolver(); N.rev.buffer = impulse(ctx, 2.6); N.revOut = G(0.45);
      N.revIn = G(1); N.revIn.connect(N.rev); N.rev.connect(N.revOut); N.revOut.connect(N.bus);

      // Feedback delay with a darkening loop
      N.delay = ctx.createDelay(1); N.delay.delayTime.value = MAP.delay.seconds;
      N.dLP = F('lowpass', 2800, 0.5); N.dHP = F('highpass', 220, 0.5); N.fb = G(0.1); N.delayIn = G(1); N.delayOut = G(0.7);
      N.delayIn.connect(N.delay); N.delay.connect(N.dLP); N.dLP.connect(N.dHP); N.dHP.connect(N.fb); N.fb.connect(N.delay);
      N.dHP.connect(N.delayOut); N.delayOut.connect(N.bus);
      N.delayRev = G(0.15); N.dHP.connect(N.delayRev); N.delayRev.connect(N.revIn);

      // Pad
      N.padFilter = F('lowpass', 300, 0.7); N.padAmp = G(0.5);
      N.padFilter.connect(N.padAmp); N.padAmp.connect(N.bus);
      N.padRev = G(0.3); N.padAmp.connect(N.padRev); N.padRev.connect(N.revIn);
      N.oscs = [];
      N.padVoices = [0, 1, 2].map((v) => {
        const vg = G(v === 0 ? 0.2 : 0.14);
        vg.connect(N.padFilter);
        const pair = [-7, 7].map((cents) => {
          const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = cents; o.connect(vg); o.start(); N.oscs.push(o); return o;
        });
        return pair;
      });
      N.lfoCut = LFO(23); N.depthCut = G(0); N.lfoCut.connect(N.depthCut); N.depthCut.connect(N.padFilter.frequency);
      N.lfoAmp = LFO(17); N.depthAmp = G(0); N.lfoAmp.connect(N.depthAmp); N.depthAmp.connect(N.padAmp.gain);
      N.lfoDet = LFO(29); N.depthDet = G(0); N.lfoDet.connect(N.depthDet); N.oscs.forEach((o) => N.depthDet.connect(o.detune));

      // Grains: voices -> crush -> band limits -> level
      N.grainIn = G(1);
      if (worklet) {
        N.crush = new AudioWorkletNode(ctx, 'bonsai-crush', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2] });
        N.grainIn.connect(N.crush);
      } else {
        // Fallback without AudioWorklet: bit reduction only, as a quantising wave shaper in parallel
        N.crush = G(1); N.crushWet = G(0); N.shaper = ctx.createWaveShaper(); N.shaperBits = 0;
        N.grainIn.connect(N.crush); N.grainIn.connect(N.shaper); N.shaper.connect(N.crushWet);
      }
      N.grainHP = F('highpass', 140, 0.5); N.grainLP = F('lowpass', 2600, 0.5); N.grainOut = G(0.55);
      N.crush.connect(N.grainHP);
      if (N.crushWet) N.crushWet.connect(N.grainHP);
      N.grainHP.connect(N.grainLP); N.grainLP.connect(N.grainOut); N.grainOut.connect(N.bus);
      N.lfoGrain = LFO(13); N.depthGrain = G(0); N.lfoGrain.connect(N.depthGrain); N.depthGrain.connect(N.grainLP.frequency);
      N.grainDelay = G(0.06); N.grainOut.connect(N.grainDelay); N.grainDelay.connect(N.delayIn);
      N.grainRev = G(0.22); N.grainOut.connect(N.grainRev); N.grainRev.connect(N.revIn);
      N.lfoDelay = LFO(19); N.depthDelay = G(0); N.lfoDelay.connect(N.depthDelay); N.depthDelay.connect(N.delay.delayTime);

      // Pulse
      N.pulseBus = G(1); N.pulseHP = F('highpass', 1500, 0.5);
      N.pulseBus.connect(N.pulseHP); N.pulseHP.connect(N.bus);
      N.pulseDelay = G(0.3); N.pulseHP.connect(N.pulseDelay); N.pulseDelay.connect(N.delayIn);
    }

    function setParam(param, v, now, immediate) {
      if (immediate) { param.cancelScheduledValues(now); param.setValueAtTime(v, now); }
      else param.setTargetAtTime(v, now, MAP.paramTau);
    }

    function apply(now, immediate) {
      if (!N.bus) return;
      const p = st.cur;
      if (!immediate && Math.abs(p - st.applied) < 0.0015) return;
      st.applied = p;
      const P = MAP.pad, Gm = MAP.grains, lfo = at(P.lfoDepth, p);
      const cut = atLog(P.cutoffHz, p), level = at(P.level, p);
      setParam(N.padFilter.frequency, cut, now, immediate);
      setParam(N.padFilter.Q, at(P.resonance, p), now, immediate);
      setParam(N.padAmp.gain, level, now, immediate);
      setParam(N.depthCut.gain, cut * 0.45 * lfo, now, immediate);
      setParam(N.depthAmp.gain, level * 0.3 * lfo, now, immediate);
      setParam(N.depthDet.gain, 14 * lfo, now, immediate);
      setParam(N.grainOut.gain, at(Gm.level, p), now, immediate);
      setParam(N.grainLP.frequency, atLog(Gm.lowpassHz, p), now, immediate);
      setParam(N.depthGrain.gain, 900 * lfo, now, immediate);
      setParam(N.depthDelay.gain, 0.0025 * lfo, now, immediate);
      setParam(N.grainDelay.gain, at(MAP.delay.send, p), now, immediate);
      setParam(N.fb.gain, at(MAP.delay.feedback, p), now, immediate);
      setParam(N.grainRev.gain, at(MAP.reverb.send, p), now, immediate);
      setParam(N.trim.gain, dbToGain(trimAt(p)), now, immediate);
      const C = MAP.crush, mix = at(C.mix, p), bits = at(C.bits, p);
      if (N.crush.parameters) {
        setParam(N.crush.parameters.get('mix'), mix, now, immediate);
        setParam(N.crush.parameters.get('bits'), bits, now, immediate);
        setParam(N.crush.parameters.get('hold'), at(C.hold, p), now, immediate);
      } else {
        setParam(N.crushWet.gain, mix, now, immediate);
        setParam(N.crush.gain, 1 - mix, now, immediate);
        const b = Math.round(bits);
        if (b !== N.shaperBits) {
          N.shaperBits = b;
          const c = new Float32Array(4097), q = Math.pow(2, b - 1);
          for (let i = 0; i < c.length; i++) { const x = (i / 2048) - 1; c[i] = Math.round(x * q) / q; }
          N.shaper.curve = c;
        }
      }
    }

    function setChord(t, immediate) {
      const v = VOICINGS[st.chord];
      N.padVoices.forEach((pair, i) => pair.forEach((o) => {
        if (immediate) o.frequency.setValueAtTime(mtof(v[i]), t);
        else o.frequency.setTargetAtTime(mtof(v[i]), t, 2.5);
      }));
    }

    function gate() {
      if (!N.enable) return;
      const now = ctx.currentTime, open = st.enabled && st.active;
      N.enable.gain.setTargetAtTime(open ? 1 : 0, now, open ? 0.35 : 0.25);
      if (open) {
        if (st.idle) {
          st.idle = false;
          const t0 = now + 0.05;
          st.nextGrain = Math.max(st.nextGrain, t0); st.nextPulse = Math.max(st.nextPulse, t0); st.nextStutter = Math.max(st.nextStutter, t0);
        }
        st.gateClosedAt = -1;
      } else if (st.gateClosedAt < 0) st.gateClosedAt = now;
    }

    function tick() {
      const now = ctx.currentTime, dt = Math.max(0, now - st.lastT);
      st.lastT = now;
      st.cur += (st.target - st.cur) * (1 - Math.exp(-dt / MAP.smoothing));
      if (Math.abs(st.target - st.cur) < 1e-4) st.cur = st.target;
      st.head = (st.head + at(MAP.grains.scanPerSecond, st.cur) * dt / VOICE_SECONDS) % 1;
      apply(now, false);
      if (st.gateClosedAt >= 0 && now - st.gateClosedAt > 1.5) { st.idle = true; return; }
      schedule(now + 0.15);
    }

    function schedule(T) {
      if (!N.bus) return;
      const now = ctx.currentTime, Gm = MAP.grains;
      const exp = (rate) => -Math.log(1 - Math.random()) / Math.max(1e-3, rate);
      if (st.nextGrain < now) st.nextGrain = now + 0.01;
      while (st.nextGrain < T) { grain(st.nextGrain); st.nextGrain += exp(at(Gm.perSecond, st.cur)); }
      if (st.nextPulse < now) st.nextPulse = now + 0.01;
      while (st.nextPulse < T) { pulse(st.nextPulse); st.nextPulse += exp(at(MAP.pulse.perSecond, st.cur)); }
      if (st.nextStutter < now) st.nextStutter = now + 0.01;
      while (st.nextStutter < T) { stutter(st.nextStutter); st.nextStutter += exp(at(MAP.stutter.perSecond, st.cur)); }
      while (st.nextChord < T) { st.chord = (st.chord + 1) % VOICINGS.length; setChord(st.nextChord, false); st.nextChord += MAP.pad.chordSeconds; }
    }

    /* A grain's pitch: a tone of the current voicing near the voice's own pitch, sometimes leaping
       an octave or a fifth, with a small random detune. */
    function grainRate(voice, p) {
      const pcs = VOICINGS[st.chord].map((m) => m % 12), opts = [];
      for (let m = voice.midi - 4; m <= voice.midi + 8; m++) if (pcs.includes(m % 12)) opts.push(m);
      let semis = (opts.length ? opts[(Math.random() * opts.length) | 0] : voice.midi) - voice.midi;
      if (Math.random() < at(MAP.grains.leapChance, p)) semis += [12, -12, 7, -5][(Math.random() * 4) | 0];
      semis = clamp(semis, -12, 14);
      const cents = (Math.random() * 2 - 1) * at(MAP.grains.detuneCents, p);
      return Math.pow(2, semis / 12 + cents / 1200);
    }

    function play(voice, rev, pos, len, rate, t, peak, attack, release, pan) {
      const src = ctx.createBufferSource(), g = ctx.createGain(), pn = ctx.createStereoPanner();
      src.buffer = rev ? voice.rev : voice.fwd;
      src.playbackRate.value = rate;
      const span = len * rate, start = clamp(pos, 0, Math.max(0, voice.seconds - span - 0.001));
      const offset = rev ? Math.max(0, voice.seconds - start - span) : start;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.setValueAtTime(peak, t + Math.max(attack, len - release));
      g.gain.linearRampToValueAtTime(0, t + len);
      pn.pan.value = pan;
      src.connect(g); g.connect(pn); pn.connect(N.grainIn);
      src.start(t, offset);
      src.stop(t + len + 0.005);
      src.onended = () => { src.disconnect(); g.disconnect(); pn.disconnect(); };
    }

    function grain(t) {
      const p = st.cur, Gm = MAP.grains;
      const voice = N.voices[(Math.random() * N.voices.length) | 0];
      const len = lerp(lerp(Gm.lengthMs.short[0], Gm.lengthMs.short[1], p), lerp(Gm.lengthMs.long[0], Gm.lengthMs.long[1], p), Math.random()) / 1000;
      const rev = Math.random() < at(Gm.reverseChance, p);
      const jitter = (Math.random() * 2 - 1) * at(Gm.positionJitter, p);
      const pos = (((st.head + jitter) % 1) + 1) % 1 * voice.seconds;
      const peak = 0.42 / Math.sqrt(1 + at(Gm.perSecond, p) * len * 0.8);
      play(voice, rev, pos, len, grainRate(voice, p), t, peak, len * 0.3, len * 0.3, (Math.random() * 2 - 1) * at(Gm.panWidth, p));
    }

    function stutter(t) {
      const p = st.cur, voice = N.voices[(Math.random() * N.voices.length) | 0];
      const slice = 0.022 + Math.random() * 0.011, pos = Math.random() * (voice.seconds - 0.1);
      const rate = grainRate(voice, p), pan = (Math.random() * 2 - 1) * 0.6, rev = Math.random() < at(MAP.grains.reverseChance, p);
      for (let k = 0; k < 3; k++) play(voice, rev, pos, slice, rate, t + k * slice, 0.26, 0.002, 0.004, pan);
    }

    function pulse(t) {
      const p = st.cur, src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(), pn = ctx.createStereoPanner();
      src.buffer = N.noise;
      bp.type = 'bandpass'; bp.frequency.value = 2600 + Math.random() * 3400; bp.Q.value = 1.8 + Math.random() * 2;
      const lvl = at(MAP.pulse.level, p) * (0.6 + 0.4 * Math.random()), decay = 0.015 + Math.random() * 0.025;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(lvl, t + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0005, t + decay);
      pn.pan.value = (Math.random() * 2 - 1) * 0.6;
      src.connect(bp); bp.connect(g); g.connect(pn); pn.connect(N.pulseBus);
      src.start(t, Math.random() * 0.18);
      src.stop(t + decay + 0.01);
      src.onended = () => { src.disconnect(); bp.disconnect(); g.disconnect(); pn.disconnect(); };
    }

    return engine;
  }

  root.BonsaiMusic = { create, MAP };
})(typeof window !== 'undefined' ? window : globalThis);
