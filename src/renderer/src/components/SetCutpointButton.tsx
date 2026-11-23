import type { CSSProperties } from 'react';
import { HiOutlineArrowLeftEndOnRectangle, HiOutlineArrowRightEndOnRectangle } from 'react-icons/hi2';

import SegmentCutpointButton from './SegmentCutpointButton';
import type { SegmentColorIndex } from '../types';

const SetCutpointButton = ({ currentCutSeg, side, title, onClick, style }: {
  currentCutSeg: SegmentColorIndex | undefined,
  side: 'start' | 'end',
  title?: string,
  onClick?: () => void,
  style?: CSSProperties,
}) => (
  <SegmentCutpointButton currentCutSeg={currentCutSeg} side={side} Icon={side === 'start' ? HiOutlineArrowLeftEndOnRectangle : HiOutlineArrowRightEndOnRectangle} onClick={onClick} title={title} style={style} />
);

export default SetCutpointButton;
