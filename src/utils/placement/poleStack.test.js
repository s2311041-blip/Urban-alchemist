import { describe, expect, it } from 'vitest';
import { stackedHorizontalPoleY, verticalPoleOnSurfaceY } from './poleStack.js';

describe('stackedHorizontalPoleY', () => {
  it('lifts a horizontal pole by one vertical pole height', () => {
    expect(stackedHorizontalPoleY(0.25)).toBe(0.75);
    expect(stackedHorizontalPoleY(0.75)).toBe(1.25);
  });

  it('follows the support and the placed pole scales', () => {
    expect(stackedHorizontalPoleY(0.25, 2, 1)).toBe(1);
  });
});

describe('verticalPoleOnSurfaceY', () => {
  it('puts the bottom of a vertical pole on the preset surface', () => {
    expect(verticalPoleOnSurfaceY(0.4)).toBe(0.65);
    expect(verticalPoleOnSurfaceY(0.4, 2)).toBe(0.9);
  });
});
