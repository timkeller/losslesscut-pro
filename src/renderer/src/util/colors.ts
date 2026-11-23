import color from 'color';
import invariant from 'tiny-invariant';

import type { SegmentColorIndex } from '../types';

// Solid fills that take white label text (Tailwind 700 tier). No pure green or red: those mean status.
const colorStrings = ['#0369a1', '#b45309', '#6d28d9', '#be185d', '#0f766e', '#c2410c', '#4338ca', '#a21caf', '#0e7490', '#be123c', '#4d7c0f', '#475569'];
const colors = colorStrings.map((str) => color(str));

function getColor(n: number) {
  const ret = colors[n % colors.length];
  invariant(ret != null);
  return ret;
}

export function getSegColor(seg: SegmentColorIndex | undefined) {
  if (!seg) {
    return color({
      h: 0,
      s: 0,
      v: 100,
    });
  }
  const { segColorIndex } = seg;

  return getColor(segColorIndex);
}
