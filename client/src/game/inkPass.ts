import {
  DepthTexture,
  HalfFloatType,
  type OrthographicCamera,
  type Scene,
  ShaderMaterial,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';

// Draws the scene, then inks the outlines over it. The lines come from the depth buffer alone. The camera
// is orthographic, so across any flat surface depth changes at a steady rate, and a point's depth is the
// average of its neighbours' either side. Where it isn't, there's a crease or the edge of an object.
// Anything see-through leaves no depth, so smoke and glows are never outlined.

/** Width of the line round an object, and of the lighter one along a crease (m), so a small screen gets finer lines. */
const CONTOUR_WIDTH = 0.14;
const CREASE_WIDTH = 0.08;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const inkShader = /* glsl */ `
  uniform sampler2D picture;
  uniform sampler2D depth;
  uniform vec2 texel;
  uniform float depthRange;
  uniform float metresPerTexel;
  uniform float contourReach;
  uniform float creaseReach;
  varying vec2 vUv;

  float pair(vec2 offset) {
    // Both neighbours stay on screen, or the border would look like an edge.
    vec2 room = min(vUv, 1.0 - vUv);
    vec2 step = clamp(offset * texel, -room, room);
    return texture2D(depth, vUv + step).r + texture2D(depth, vUv - step).r;
  }

  // The most that the depth here is off the average of any two opposite neighbours, in metres.
  float bend(float reach) {
    float twice = 2.0 * texture2D(depth, vUv).r;
    vec4 pairs = vec4(pair(vec2(reach, 0.0)), pair(vec2(0.0, reach)), pair(vec2(0.7, 0.7) * reach), pair(vec2(0.7, -0.7) * reach));
    vec4 off = abs(pairs - twice);
    return max(max(off.x, off.y), max(off.z, off.w)) * depthRange;
  }

  void main() {
    // A contour is a jump in depth. A crease is only a change of slope, so it counts per metre across the screen.
    float contour = smoothstep(0.3, 0.5, bend(contourReach));
    float crease = 0.55 * smoothstep(0.7, 1.1, bend(creaseReach) / (creaseReach * metresPerTexel));
    gl_FragColor = vec4(mix(texture2D(picture, vUv).rgb, vec3(0.008, 0.006, 0.02), max(contour, crease)), 1.0);
    gl_FragColor = sRGBTransferOETF(gl_FragColor);
  }
`;

export class InkPass {
  private readonly picture = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    depthTexture: new DepthTexture(1, 1),
  });
  private readonly inked = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  private readonly ink = new FullScreenQuad(
    new ShaderMaterial({
      uniforms: {
        picture: { value: this.picture.texture },
        depth: { value: this.picture.depthTexture },
        texel: { value: new Vector2() },
        depthRange: { value: 0 },
        metresPerTexel: { value: 0 },
        contourReach: { value: 0 },
        creaseReach: { value: 0 },
      },
      vertexShader,
      fragmentShader: inkShader,
    }),
  );
  /** Smooths every edge, so the picture needs no multisampling, which wouldn't help the lines anyway. */
  private readonly smooth = new FullScreenQuad(new ShaderMaterial(FXAAShader));
  private readonly size = new Vector2();

  constructor(private readonly renderer: WebGLRenderer) {}

  render(scene: Scene, camera: OrthographicCamera): void {
    const { renderer, picture, inked, size } = this;
    renderer.getDrawingBufferSize(size);
    picture.setSize(size.x, size.y);
    inked.setSize(size.x, size.y);

    const { uniforms } = this.ink.material as ShaderMaterial;
    uniforms.texel.value.set(1 / size.x, 1 / size.y);
    uniforms.depthRange.value = camera.far - camera.near;
    const metresPerTexel = (camera.top - camera.bottom) / size.y;
    uniforms.metresPerTexel.value = metresPerTexel;
    // Half a line away, so the two sides of an edge make one line between them.
    uniforms.contourReach.value = Math.max(1, CONTOUR_WIDTH / 2 / metresPerTexel);
    uniforms.creaseReach.value = Math.max(1, CREASE_WIDTH / 2 / metresPerTexel);
    const smoothing = (this.smooth.material as ShaderMaterial).uniforms;
    smoothing.tDiffuse.value = inked.texture;
    smoothing.resolution.value.set(1 / size.x, 1 / size.y);

    renderer.setRenderTarget(picture);
    renderer.render(scene, camera);
    renderer.setRenderTarget(inked);
    this.ink.render(renderer);
    renderer.setRenderTarget(null);
    this.smooth.render(renderer);
  }
}
