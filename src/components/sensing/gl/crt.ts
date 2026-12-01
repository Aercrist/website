import {
  Camera,
  HalfFloatType,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type Object3D,
  type WebGLRenderer,
} from "three";
import type { Palette } from "./colours";
import type { Tier } from "./kit";

/* The CRT pass, ported from the Ternary Bonsai presentation (index.html: blurMat 1004, crtMat 1006–1021, runQuad
   1022, frame order 1191–1206) and toned down for a page that people read:

   - the scene renders into a target, a thresholded blur at quarter size makes the bloom (high tier only);
   - scanlines always; chromatic aberration and the RGB shadow mask only as the event and alert rise, so a quiet
     frame stays green and teal;
   - the vignette fades to the night colour, not black, so the canvas meets the page without a seam;
   - no barrel distortion, power squeeze or glitch: HTML labels must line up with the picture. */

const QUAD_VERTEX = /* glsl */ `varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

export type Post = ReturnType<typeof createPost>;

export function createPost(renderer: WebGLRenderer, palette: Palette, tier: Tier) {
  const webgl2 = renderer.capabilities.isWebGL2;
  const bloom = tier === "high";
  const target = (samples: number, depthBuffer: boolean) =>
    new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter, type: HalfFloatType, samples, depthBuffer });
  const frame = target(bloom && webgl2 ? 4 : 0, true);
  const blurA = target(0, false);
  const blurB = target(0, false);

  const quadScene = new Scene();
  const quadCamera = new Camera();
  const quadGeometry = new PlaneGeometry(2, 2);
  const quad = new Mesh(quadGeometry);
  quad.frustumCulled = false;
  quadScene.add(quad);

  const blur = new ShaderMaterial({
    uniforms: { t: { value: null }, uDir: { value: new Vector2() }, uTh: { value: 0 } },
    vertexShader: QUAD_VERTEX,
    fragmentShader: /* glsl */ `uniform sampler2D t; uniform vec2 uDir; uniform float uTh; varying vec2 vU;
      void main(){
        vec3 s = vec3(0.); float W = 0.;
        for (int i = -6; i <= 6; i++) {
          float f = float(i); float w = exp(-f * f / 14.);
          vec3 c = texture2D(t, vU + uDir * f).rgb;
          if (uTh > 0.) c = max(c - uTh, 0.) * 1.5;
          s += c * w; W += w;
        }
        gl_FragColor = vec4(s / W, 1.);
      }`,
    depthTest: false,
    depthWrite: false,
  });

  const crt = new ShaderMaterial({
    uniforms: {
      tF: { value: frame.texture },
      tB: { value: blurB.texture },
      uT: { value: 0 },
      uEvent: { value: 0 },
      uAlert: { value: 0 },
      uPitch: { value: 3 },
      uBloom: { value: bloom ? 0.7 : 0 },
      uMotion: { value: 1 },
      uNight: { value: new Vector3(...palette.night) },
    },
    vertexShader: QUAD_VERTEX,
    fragmentShader: /* glsl */ `uniform sampler2D tF, tB; uniform float uT, uEvent, uAlert, uPitch, uBloom, uMotion; uniform vec3 uNight;
      varying vec2 vU;
      float h(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 uv = vU;
        vec2 d = (uv - .5) * (.0012 * uEvent + .003 * uAlert);
        vec3 col = vec3(texture2D(tF, uv + d).r, texture2D(tF, uv).g, texture2D(tF, uv - d).b);
        col += texture2D(tB, uv).rgb * uBloom;
        float sl = .5 + .5 * cos(gl_FragCoord.y / uPitch * 6.28318);
        col *= .8 + .2 * sl;
        float m = mod(floor(gl_FragCoord.x), 3.);
        vec3 mk = m < 1. ? vec3(1., .8, .8) : m < 2. ? vec3(.8, 1., .8) : vec3(.8, .8, 1.);
        col *= mix(vec3(1.), mk * 1.15, .3 * uAlert);
        float roll = fract(uv.y * .5 - uT * .05);
        col += uMotion * .014 * smoothstep(0., .08, roll) * smoothstep(.16, .08, roll) * vec3(.55, 1., .85);
        col += uMotion * (h(gl_FragCoord.xy * .013 + fract(uT * 7.3)) - .5) * .03;
        float vig = pow(clamp(16. * uv.x * uv.y * (1. - uv.x) * (1. - uv.y), 0., 1.), .3);
        col = mix(uNight, col, vig);
        gl_FragColor = vec4(max(col, 0.), 1.);
      }`,
    depthTest: false,
    depthWrite: false,
  });

  function pass(material: ShaderMaterial, to: WebGLRenderTarget | null) {
    quad.material = material;
    renderer.setRenderTarget(to);
    renderer.render(quadScene, quadCamera);
  }

  return {
    /** Backing size in device pixels, and the ratio of backing to CSS pixels (for the scanline pitch). */
    setSize(width: number, height: number, ratio: number) {
      frame.setSize(width, height);
      const qw = Math.max(1, Math.ceil(width / 4));
      const qh = Math.max(1, Math.ceil(height / 4));
      blurA.setSize(qw, qh);
      blurB.setSize(qw, qh);
      crt.uniforms.uPitch.value = Math.max(2, Math.round(ratio * 1.5));
    },
    render(scene: Object3D, camera: Camera, state: { time: number; event: number; alert: number; motion: boolean }) {
      renderer.setRenderTarget(frame);
      renderer.clear();
      renderer.render(scene, camera);
      if (bloom) {
        blur.uniforms.t.value = frame.texture;
        blur.uniforms.uDir.value.set(1.5 / blurA.width, 0);
        blur.uniforms.uTh.value = 0.45;
        pass(blur, blurA);
        blur.uniforms.t.value = blurA.texture;
        blur.uniforms.uDir.value.set(0, 1.5 / blurA.height);
        blur.uniforms.uTh.value = 0;
        pass(blur, blurB);
      }
      crt.uniforms.uT.value = state.time;
      crt.uniforms.uEvent.value = state.event;
      crt.uniforms.uAlert.value = state.alert;
      crt.uniforms.uMotion.value = state.motion ? 1 : 0;
      pass(crt, null);
    },
    dispose() {
      frame.dispose();
      blurA.dispose();
      blurB.dispose();
      blur.dispose();
      crt.dispose();
      quadGeometry.dispose();
    },
  };
}
