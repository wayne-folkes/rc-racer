import {
  type AmbientLight,
  Color,
  DataTexture,
  type DirectionalLight,
  MeshToonMaterial,
  type MeshToonMaterialParameters,
  RedFormat,
} from 'three';

// The cel-shaded look: every lit surface is one of three flat tones, picked by how squarely it faces the
// sun. The ink outlines are drawn afterwards, over the whole picture (see inkPass.ts).

/**
 * How much sun a surface gets, from facing straight away from it to facing straight at it: none, half or
 * all. The steps are hard because a data texture isn't smoothed unless asked. A surface the sun only grazes
 * gets none, which hides the speckled shadows it would cast on itself.
 */
export const TOON_RAMP = new DataTexture(new Uint8Array([0, 0, 0, 0, 0, 128, 255, 255]), 8, 1, RedFormat);
TOON_RAMP.needsUpdate = true;

interface ToonOptions extends MeshToonMaterialParameters {
  /** One tone per facet, for low-poly shapes. The renderer supports it, but the toon material's types don't list it. */
  flatShading?: boolean;
}

/** A cel-shaded material. */
export function toon({ flatShading = false, ...options }: ToonOptions): MeshToonMaterial {
  return Object.assign(new MeshToonMaterial({ ...options, gradientMap: TOON_RAMP }), { flatShading });
}

/** A flat colour that ignores the light, for lamps, neon and lava. */
export function glow(color: string): MeshToonMaterial {
  return toon({ color: '#000000', emissive: color });
}

/** The tint of a surface in full sun and in shadow. */
interface Lighting {
  lit: string;
  shade: string;
}

/** White sun, so a surface facing it is exactly its material's colour, and cool violet shadows. */
export const DAYLIGHT: Lighting = { lit: '#ffffff', shade: '#9c9ccb' };
/** Blue moonlight, dim enough for neon and lamps to stand out. */
export const MOONLIGHT: Lighting = { lit: '#d3d7ff', shade: '#7074c0' };

/** Sets the two lights so that ambient alone gives the shade tint, and ambient plus sun the lit one. */
export function applyLighting({ lit, shade }: Lighting, ambient: AmbientLight, sun: DirectionalLight): void {
  ambient.color.set(shade);
  sun.color.set(lit).sub(new Color(shade));
  // Three divides diffuse light by pi, so this makes a colour of 1 mean full brightness.
  ambient.intensity = sun.intensity = Math.PI;
}
