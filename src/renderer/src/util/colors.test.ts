import { describe, expect, test } from 'vitest';
import color from 'color';

import { getSegColor } from './colors';

const white = color('#ffffff');
const panels = [color('#121419'), color('#ffffff')];

describe('getSegColor', () => {
  // 24 covers wrapping past the end of the palette
  test.each(Array.from({ length: 24 }, (_, i) => i))('segment %i takes white text and stands off both panels', (i) => {
    const c = getSegColor({ segColorIndex: i });
    expect(c.contrast(white)).toBeGreaterThanOrEqual(4.5);
    for (const panel of panels) expect(c.contrast(panel)).toBeGreaterThanOrEqual(1.5);
  });
});
