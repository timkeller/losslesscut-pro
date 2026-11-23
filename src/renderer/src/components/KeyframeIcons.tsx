import type { IconBaseProps } from 'react-icons';
import { GenIcon } from 'react-icons';

// Heroicons has no keyframe glyph. These follow its outline style:
// 24px grid, 1.5 stroke, round caps. A chevron points the direction, a diamond marks the keyframe.

const svgAttr = { fill: 'none', viewBox: '0 0 24 24', strokeWidth: '1.5', stroke: 'currentColor', 'aria-hidden': 'true' };
const lineAttr = { strokeLinecap: 'round', strokeLinejoin: 'round' };

const prevTree = {
  tag: 'svg',
  attr: svgAttr,
  child: [
    { tag: 'path', attr: { ...lineAttr, d: 'M9.75 7.5 5.25 12l4.5 4.5' }, child: [] },
    { tag: 'path', attr: { ...lineAttr, d: 'M15.75 8.25 19.5 12l-3.75 3.75L12 12l3.75-3.75Z' }, child: [] },
  ],
};

const nextTree = {
  tag: 'svg',
  attr: svgAttr,
  child: [
    { tag: 'path', attr: { ...lineAttr, d: 'm14.25 7.5 4.5 4.5-4.5 4.5' }, child: [] },
    { tag: 'path', attr: { ...lineAttr, d: 'M8.25 8.25 12 12l-3.75 3.75L4.5 12l3.75-3.75Z' }, child: [] },
  ],
};

export const KeyframePrevIcon = (props: IconBaseProps) => GenIcon(prevTree)(props);
export const KeyframeNextIcon = (props: IconBaseProps) => GenIcon(nextTree)(props);
