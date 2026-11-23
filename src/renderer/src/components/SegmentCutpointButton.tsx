import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import type { IconType } from 'react-icons';

import { useSegColors } from '../contexts';
import type { SegmentColorIndex } from '../types';

const SegmentCutpointButton = ({ currentCutSeg, side, Icon, onClick, title, style }: {
  currentCutSeg: SegmentColorIndex | undefined,
  side: 'start' | 'end',
  Icon: IconType,
  onClick?: (() => void) | undefined,
  title?: string | undefined,
  style?: CSSProperties | undefined,
}) => {
  const { getSegColor } = useSegColors();
  const segColor = useMemo(() => getSegColor(currentCutSeg), [currentCutSeg, getSegColor]);

  const start = side === 'start';
  const border = `2px solid ${segColor.darken(0.3).string()}`;
  const backgroundColor = segColor.string();

  return (
    <Icon
      size={13}
      title={title!}
      role="button"
      style={{ flexShrink: 0, color: 'white', padding: start ? '4px 4px 4px 2px' : '4px 2px 4px 4px', borderLeft: start ? border : undefined, borderRight: !start ? border : undefined, background: backgroundColor, borderRadius: 'var(--nn-radius)', ...style }}
      onClick={onClick}
    />
  );
};

export default SegmentCutpointButton;
