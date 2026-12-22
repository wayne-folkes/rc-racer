import { AmbientLight, DirectionalLight } from 'three';
import { describe, expect, it } from 'vitest';
import { applyLighting, DAYLIGHT, MOONLIGHT, toon, TOON_RAMP } from './toon';

describe('toon lighting', () => {
  it('shows a material in its own colour in full sun by day', () => {
    const ambient = new AmbientLight();
    const sun = new DirectionalLight();
    applyLighting(DAYLIGHT, ambient, sun);
    // Three divides diffuse light by pi.
    for (const channel of ['r', 'g', 'b'] as const) {
      const lit = (ambient.color[channel] * ambient.intensity + sun.color[channel] * sun.intensity) / Math.PI;
      expect(lit).toBeCloseTo(1);
    }
  });

  it.each([DAYLIGHT, MOONLIGHT])('never needs negative sunlight', (lighting) => {
    const sun = new DirectionalLight();
    applyLighting(lighting, new AmbientLight(), sun);
    expect(Math.min(sun.color.r, sun.color.g, sun.color.b)).toBeGreaterThan(0);
  });

  it('shades every material in the same three tones', () => {
    expect(new Set(TOON_RAMP.image.data).size).toBe(3);
    expect(toon({ color: '#ff0000' }).gradientMap).toBe(TOON_RAMP);
  });
});
