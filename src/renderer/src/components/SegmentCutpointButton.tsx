import type { CSSProperties } from 'react';
import type { IconType } from 'react-icons';

import type { SegmentColorIndex } from '../types';

const SegmentCutpointButton = ({ side, Icon, onClick, title, style }: {
  currentCutSeg: SegmentColorIndex | undefined,
  side: 'start' | 'end',
  Icon: IconType,
  onClick?: (() => void) | undefined,
  title?: string | undefined,
  style?: CSSProperties | undefined,
}) => {
  const start = side === 'start';
  const border = '2px solid var(--nn-line3)';
  const backgroundColor = 'var(--nn-bar2)';

  return (
    <Icon
      title={title!}
      role="button"
      style={{ flexShrink: 0, color: 'var(--nn-ink)', padding: start ? '4px 4px 4px 2px' : '4px 2px 4px 4px', borderLeft: start ? border : undefined, borderRight: !start ? border : undefined, background: backgroundColor, borderRadius: 'var(--nn-radius)', ...style }}
      onClick={onClick}
    />
  );
};

export default SegmentCutpointButton;
