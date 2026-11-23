import type { CSSProperties, ClipboardEvent, Dispatch, SubmitEvent, KeyboardEvent, SetStateAction } from 'react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HiOutlineArrowLeft, HiOutlineArrowLeftEndOnRectangle, HiOutlineArrowRight, HiOutlineArrowRightEndOnRectangle, HiOutlineArrowUturnRight, HiOutlineArrowsRightLeft, HiOutlineBackward, HiOutlineCamera, HiOutlineChartBar, HiOutlineChevronDoubleLeft, HiOutlineChevronDoubleRight, HiOutlineChevronLeft, HiOutlineChevronRight, HiOutlineClipboardDocumentCheck, HiOutlineExclamationTriangle, HiOutlineFilm, HiOutlineForward, HiOutlineKey, HiOutlinePause, HiOutlinePlay, HiOutlineRectangleStack, HiOutlineViewfinderCircle } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
// import useTraceUpdate from 'use-trace-update';
import invariant from 'tiny-invariant';

import { darkModeTransition, dangerColor } from './colors';
import ExportButton from './components/ExportButton';
import Select from './components/Select';
import ToolButton, { ToolGroup } from './components/ToolButton';
import { KeyframeNextIcon, KeyframePrevIcon } from './components/KeyframeIcons';
import { withBlur } from './util';
import getSwal, { errorToast } from './swal';
import { UserFacingError } from '../errors';
import { isExactTimecodeMatch } from './util/duration';
import useUserSettings from './hooks/useUserSettings';
import useActionTitle from './hooks/useActionTitle';
import { askForPlaybackRate, checkAppPath } from './dialogs';
import type { FormatTimecode, GetFrameCount, ParseTimecode, PlaybackMode, SegmentColorIndex, SegmentToExport, StateSegment } from './types';
import type { WaveformMode } from '../../common/types';
import type { Frame } from './ffmpeg';
import mainApi from './mainApi';


const zoomOptions = Array.from({ length: 13 }, (_unused, z) => 2 ** z);

const barStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4, padding: '4px 6px' };
const rowStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 4, minHeight: 26 };
const sideStyle: CSSProperties = { display: 'flex', alignItems: 'center', flex: '1 1 0', minWidth: 0 };
const centerStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 };
const groupGapStyle: CSSProperties = { width: 8, flexShrink: 0 };
const playheadStyle: CSSProperties = { fontFamily: 'var(--nn-font-mono)', fontSize: 16, lineHeight: '24px', color: 'var(--nn-ink)', whiteSpace: 'nowrap' };
const playheadMetaStyle: CSSProperties = { fontSize: 12, color: 'var(--nn-ink3)', marginLeft: 8 };
const durationStyle: CSSProperties = { fontFamily: 'var(--nn-font-mono)', fontSize: 12, color: 'var(--nn-ink3)', minWidth: 64, textAlign: 'center' };
const segCounterStyle: CSSProperties = { fontFamily: 'var(--nn-font-mono)', fontSize: 12, color: 'var(--nn-ink2)', padding: '0 8px', lineHeight: '22px', whiteSpace: 'nowrap' };
const readoutStyle: CSSProperties = { fontFamily: 'var(--nn-font-mono)', fontSize: 12, padding: '0 4px', whiteSpace: 'nowrap' };


// eslint-disable-next-line react/display-name
const CutTimeInput = memo(({ disabled, cutTime, setCutTime, startTimeOffset, seekAbs, currentCutSeg, isStart, formatTimecode, parseTimecode }: {
  disabled: boolean,
  cutTime: number | undefined,
  setCutTime: (type: 'start' | 'end', v: number | undefined) => void,
  startTimeOffset: number,
  seekAbs: (a: number) => void,
  currentCutSeg: StateSegment | undefined,
  isStart?: boolean,
  formatTimecode: FormatTimecode,
  parseTimecode: ParseTimecode,
}) => {
  const { t } = useTranslation();
  const { timecodeFormat } = useUserSettings();

  const [cutTimeManual, setCutTimeManual] = useState<string>();
  const [error, setError] = useState<boolean>(false);
  const skipCommitOnBlurRef = useRef(false);

  // Clear manual overrides if upstream cut time has changed
  useEffect(() => {
    // todo
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCutTimeManual(undefined);
    setError(false);
  }, [currentCutSeg?.segId, currentCutSeg?.start, currentCutSeg?.end]);

  const isCutTimeManualSet = cutTimeManual !== undefined;

  const border = '1px solid var(--nn-line2)';

  const setTime = useCallback((timeWithOffset: number | undefined, seek: boolean) => {
    // Note: If we get an error from setCutTime, remain in the editing state (cutTimeManual)
    // https://github.com/mifi/lossless-cut/issues/988

    if (timeWithOffset == null) { // clear time
      invariant(!isStart);
      setCutTime('end', undefined);
    } else {
      const timeWithoutOffset = Math.max(timeWithOffset - startTimeOffset, 0);
      setCutTime(isStart ? 'start' : 'end', timeWithoutOffset);
      if (seek) seekAbs(timeWithoutOffset);
    }
    setCutTimeManual(undefined);
    setError(false);
  }, [isStart, seekAbs, setCutTime, startTimeOffset]);

  const isEmptyEndTime = useCallback((v: string | undefined) => !isStart && v?.trim() === '', [isStart]);

  const parseAndSetCutTime = useCallback((text: string, seek = true) => {
    if (isEmptyEndTime(text)) {
      setTime(undefined, seek); // clear time
      return true;
    }

    // Don't proceed if not a valid time value
    const timeWithOffset = parseTimecode(text);
    if (timeWithOffset === undefined || !Number.isFinite(timeWithOffset)) return false;

    setTime(timeWithOffset, seek);
    return true;
  }, [isEmptyEndTime, parseTimecode, setTime]);

  const handleSubmit = useCallback((e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      if (cutTimeManual != null && !parseAndSetCutTime(cutTimeManual)) return;

      // release focus, so that keyboard shortcuts work again https://github.com/mifi/lossless-cut/issues/2942
      skipCommitOnBlurRef.current = true; // already committed
      e.currentTarget.querySelector('input')?.blur();
    } catch (err) {
      console.warn('Cannot submit cut time', err);
      setError(true);
    }
  }, [cutTimeManual, parseAndSetCutTime]);

  const handleCutTimeInput = useCallback((text: string) => {
    try {
      // In frame count mode, every prefix of a number is also a valid frame number (typing 123 would commit 1, 12, 123), so wait for enter/blur
      if ((timecodeFormat !== 'frameCount' && isExactTimecodeMatch(text, parseTimecode, formatTimecode)) || isEmptyEndTime(text)) {
        parseAndSetCutTime(text);
        return;
      }
    } catch (err) {
      console.warn(err);
      setError(true);
    }

    // else or if error, just set manual value, to make sure it doesn't jump to end https://github.com/mifi/lossless-cut/issues/988#issuecomment-3475870072
    setCutTimeManual(text);
  }, [formatTimecode, isEmptyEndTime, parseAndSetCutTime, parseTimecode, timecodeFormat]);

  const handleInputKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    // escape cancels the edit instead of committing it on blur
    if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
      skipCommitOnBlurRef.current = true;
      e.currentTarget.blur();
    }
  }, []);

  const handleInputBlur = useCallback(() => {
    const skipCommit = skipCommitOnBlurRef.current;
    skipCommitOnBlurRef.current = false;
    if (!skipCommit) {
      // keep the text if the whole window lost focus (e.g. switching app to copy a timecode). Focus will be restored to the input
      if (!document.hasFocus()) return;

      // commit input when focus is lost (e.g. clicking elsewhere), so that it's not silently lost. Don't seek, because that would override where the user clicked
      if (cutTimeManual != null) {
        try {
          if (!parseAndSetCutTime(cutTimeManual, false)) {
            setError(true); // keep the text, so the user can see and fix it
            return;
          }
        } catch (err) {
          console.warn('Cannot set cut time on blur', err);
          if (err instanceof UserFacingError) errorToast(err.message);
          setError(true);
          return;
        }
      }
    }
    setCutTimeManual(undefined);
    setError(false);
  }, [cutTimeManual, parseAndSetCutTime]);

  const pasteCutTime = useCallback((text: string) => {
    try {
      setCutTimeManual(text);
      parseAndSetCutTime(text);
      setError(false);
    } catch (err) {
      console.warn(err);
      setError(true);
    }
  }, [parseAndSetCutTime]);

  const handleCutTimePaste = useCallback((e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    pasteCutTime(e.clipboardData.getData('Text'));
  }, [pasteCutTime]);

  const handleContextMenu = useCallback(async () => {
    const text = await mainApi.readClipboardText();
    if (text) pasteCutTime(text);
  }, [pasteCutTime]);

  const style = useMemo<CSSProperties>(() => ({
    border,
    borderRadius: 'var(--nn-radius)',
    backgroundColor: 'var(--nn-app)',
    transition: darkModeTransition,
    fontSize: 12,
    textAlign: 'center',
    height: 24,
    padding: '0 4px',
    margin: 0,
    boxSizing: 'border-box',
    fontFamily: 'var(--nn-font-mono)',
    width: 104,
    color: error ? dangerColor : (isCutTimeManualSet ? 'var(--nn-ink)' : 'var(--nn-ink2)'),
  }), [border, error, isCutTimeManualSet]);

  function renderValue() {
    if (isCutTimeManualSet) return cutTimeManual;
    if (cutTime == null) return formatTimecode({ seconds: 0 }); // marker, see https://github.com/mifi/lossless-cut/issues/2590
    return formatTimecode({ seconds: cutTime + startTimeOffset });
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        disabled={disabled}
        style={style}
        type="text"
        title={t(isStart ? 'Manually input current segment\'s start time' : 'Manually input current segment\'s end time')}
        onChange={(e) => handleCutTimeInput(e.target.value)}
        onPaste={handleCutTimePaste}
        onBlur={handleInputBlur}
        onKeyDown={handleInputKeyDown}
        onContextMenu={handleContextMenu}
        value={renderValue()}
      />
    </form>
  );
});

function BottomBar({
  zoom, setZoom, timelineToggleComfortZoom,
  isRotationSet, rotation, areWeCutting, increaseRotation,
  captureSnapshot, onExportPress, segmentsToExport, hasVideo,
  seekAbs, currentSegIndexSafe, cutSegments, currentCutSeg, setCutStart, setCutEnd,
  setCurrentSegIndex,
  jumpTimelineStart, jumpTimelineEnd, jumpCutEnd, jumpCutStart, startTimeOffset, setCutTime,
  playing, shortStep, togglePlay, toggleLoopSelectedSegments, hasAudio,
  keyframesEnabled, toggleShowKeyframes, seekClosestKeyframe, detectedFps, isFileOpened,
  toggleShowThumbnails, toggleWaveformMode, waveformMode, showThumbnails,
  outputPlaybackRate, setOutputPlaybackRate,
  formatTimecode, parseTimecode, playbackRate,
  currentFrame, playbackMode, displayTime, fileDurationNonZero, getFrameCount,
}: {
  zoom: number,
  setZoom: (fn: (z: number) => number) => void,
  timelineToggleComfortZoom: () => void,
  isRotationSet: boolean,
  rotation: number,
  areWeCutting: boolean,
  increaseRotation: () => void,
  captureSnapshot: () => void,
  onExportPress: () => void,
  segmentsToExport: SegmentToExport[],
  hasVideo: boolean,
  seekAbs: (a: number) => void,
  currentSegIndexSafe: number,
  cutSegments: StateSegment[],
  currentCutSeg: StateSegment | undefined,
  setCutStart: () => void,
  setCutEnd: () => void,
  setCurrentSegIndex: Dispatch<SetStateAction<number>>,
  jumpTimelineStart: () => void,
  jumpTimelineEnd: () => void,
  jumpCutEnd: () => void,
  jumpCutStart: () => void,
  startTimeOffset: number,
  setCutTime: (type: 'start' | 'end', v: number | undefined) => void,
  playing: boolean,
  shortStep: (a: number) => void,
  togglePlay: () => void,
  toggleLoopSelectedSegments: () => void,
  hasAudio: boolean,
  keyframesEnabled: boolean,
  toggleShowKeyframes: () => void,
  seekClosestKeyframe: (a: number) => void,
  detectedFps: number | undefined,
  isFileOpened: boolean,
  selectedSegments: SegmentColorIndex[],
  toggleShowThumbnails: () => void,
  toggleWaveformMode: () => void,
  waveformMode: WaveformMode | undefined,
  showThumbnails: boolean,
  outputPlaybackRate: number,
  setOutputPlaybackRate: (v: number) => void,
  formatTimecode: FormatTimecode,
  parseTimecode: ParseTimecode,
  playbackRate: number,
  currentFrame: Frame | undefined,
  playbackMode: PlaybackMode | undefined,
  displayTime: number,
  fileDurationNonZero: number,
  getFrameCount: GetFrameCount,
}) {
  const { t } = useTranslation();

  const isZoomed = zoom > 1;

  const { invertCutSegments, setInvertCutSegments, simpleMode, toggleSimpleMode, exportConfirmEnabled, toggleExportConfirmEnabled, captureFormat, toggleCaptureFormat } = useUserSettings();
  const actionTitle = useActionTitle();

  const rotationStr = `${rotation}°`;

  useEffect(() => {
    checkAppPath();
  }, []);

  const handleChangePlaybackRateClick = useCallback(async () => {
    const newRate = await askForPlaybackRate({ detectedFps, outputPlaybackRate });
    if (newRate != null) setOutputPlaybackRate(newRate);
  }, [detectedFps, outputPlaybackRate, setOutputPlaybackRate]);

  const onInvertClick = useCallback(() => {
    setInvertCutSegments((v) => {
      const newVal = !v;
      getSwal().toast.fire({
        title: t(newVal ? 'When you export, selected segments on the timeline will be REMOVED - the surrounding areas will be KEPT' : 'When you export, selected segments on the timeline will be KEPT - the surrounding areas will be REMOVED.'),
      });
      return newVal;
    });
  }, [setInvertCutSegments, t]);

  const PlayPause = playing ? HiOutlinePause : HiOutlinePlay;
  const PlayPauseMode = playing && (playbackMode === 'play-selected-segments' || playbackMode === 'loop-selected-segments') ? HiOutlinePause : HiOutlinePlay;

  const displayTimeFrameCount = useMemo(() => getFrameCount(displayTime), [displayTime, getFrameCount]);

  const prevSegIndex = currentSegIndexSafe - 1;
  const nextSegIndex = currentSegIndexSafe + 1;
  const hasPrevSeg = cutSegments[prevSegIndex] != null;
  const hasNextSeg = cutSegments[nextSegIndex] != null;

  const segDuration = currentCutSeg?.end != null ? currentCutSeg.end - currentCutSeg.start : undefined;

  return (
    <div className="no-user-select" style={barStyle}>
      {/* Row 1: playhead, transport, In/Out, segment navigation */}
      <div style={{ ...rowStyle, opacity: isFileOpened ? 1 : 0.5 }}>
        <div style={sideStyle}>
          <div style={playheadStyle} title={t('Current time')}>
            {formatTimecode({ seconds: displayTime })}
            <span style={playheadMetaStyle}>
              f{displayTimeFrameCount ?? 0}
              {isZoomed && ` · ${Math.round((displayTime / fileDurationNonZero) * 100)}%`}
            </span>
          </div>
        </div>

        <div style={centerStyle}>
          <ToolGroup>
            {!simpleMode && <ToolButton icon={HiOutlineBackward} title={actionTitle(t('Jump to start of video'), 'jumpTimelineStart')} onClick={jumpTimelineStart} />}
            {!simpleMode && <ToolButton icon={KeyframePrevIcon} disabled={!keyframesEnabled} active={keyframesEnabled && currentFrame?.keyframe} title={actionTitle(t('Seek previous keyframe'), 'seekBackwardsKeyframe')} onClick={() => seekClosestKeyframe(-1)} />}
            {!simpleMode && <ToolButton icon={HiOutlineChevronLeft} title={actionTitle(t('One frame back'), 'seekPreviousFrame')} onClick={() => shortStep(-1)} />}
            <ToolButton icon={PlayPause} style={{ minWidth: 36, color: 'var(--nn-ink)' }} title={actionTitle(t('Play/pause'), 'togglePlayResetSpeed')} onClick={() => togglePlay()} />
            {!simpleMode && <ToolButton icon={HiOutlineChevronRight} title={actionTitle(t('One frame forward'), 'seekNextFrame')} onClick={() => shortStep(1)} />}
            {!simpleMode && <ToolButton icon={KeyframeNextIcon} disabled={!keyframesEnabled} active={keyframesEnabled && currentFrame?.keyframe} title={actionTitle(t('Seek next keyframe'), 'seekForwardsKeyframe')} onClick={() => seekClosestKeyframe(1)} />}
            {!simpleMode && <ToolButton icon={HiOutlineForward} title={actionTitle(t('Jump to end of video'), 'jumpTimelineEnd')} onClick={jumpTimelineEnd} />}
          </ToolGroup>

          <div style={groupGapStyle} />

          <ToolGroup>
            {!simpleMode && <ToolButton icon={HiOutlineChevronDoubleLeft} title={actionTitle(t('Jump to current segment\'s start time'), 'jumpCutStart')} onClick={jumpCutStart} />}
            <ToolButton icon={HiOutlineArrowLeftEndOnRectangle} title={actionTitle(t('Start current segment at current time'), 'setCutStart')} onClick={setCutStart} />
          </ToolGroup>

          {!simpleMode && (
            <>
              <CutTimeInput disabled={!isFileOpened} currentCutSeg={currentCutSeg} startTimeOffset={startTimeOffset} seekAbs={seekAbs} cutTime={currentCutSeg?.start} setCutTime={setCutTime} isStart formatTimecode={formatTimecode} parseTimecode={parseTimecode} />
              <span style={durationStyle} title={t('Duration')}>{segDuration != null ? formatTimecode({ seconds: segDuration, shorten: true }) : '–'}</span>
              <CutTimeInput disabled={!isFileOpened} currentCutSeg={currentCutSeg} startTimeOffset={startTimeOffset} seekAbs={seekAbs} cutTime={currentCutSeg?.end} setCutTime={setCutTime} formatTimecode={formatTimecode} parseTimecode={parseTimecode} />
            </>
          )}

          <ToolGroup>
            <ToolButton icon={HiOutlineArrowRightEndOnRectangle} title={actionTitle(t('End current segment at current time'), 'setCutEnd')} onClick={setCutEnd} />
            {!simpleMode && <ToolButton icon={HiOutlineChevronDoubleRight} title={actionTitle(t('Jump to current segment\'s end time'), 'jumpCutEnd')} onClick={jumpCutEnd} />}
          </ToolGroup>
        </div>

        <div style={{ ...sideStyle, justifyContent: 'flex-end' }}>
          {!simpleMode && cutSegments.length > 0 && (
            <ToolGroup>
              <ToolButton icon={HiOutlineArrowLeft} disabled={!hasPrevSeg} title={`${t('Select previous segment')} (${prevSegIndex + 1})`} onClick={() => setCurrentSegIndex(prevSegIndex)} />
              <span style={segCounterStyle}>{currentSegIndexSafe + 1} / {cutSegments.length}</span>
              <ToolButton icon={HiOutlineArrowRight} disabled={!hasNextSeg} title={`${t('Select next segment')} (${nextSegIndex + 1})`} onClick={() => setCurrentSegIndex(nextSegIndex)} />
            </ToolGroup>
          )}
        </div>
      </div>

      {/* Row 2: modes and view on the left, readouts in the middle, output actions on the right */}
      <div style={rowStyle}>
        <ToolButton
          icon={HiOutlineArrowsRightLeft}
          style={invertCutSegments ? { color: 'var(--nn-danger)' } : undefined}
          title={t(invertCutSegments ? 'Discard selected segments' : 'Keep selected segments')}
          onClick={onInvertClick}
        >
          {t(invertCutSegments ? 'Remove' : 'Keep')}
        </ToolButton>

        <ToolButton icon={HiOutlineViewfinderCircle} active={simpleMode} title={t('Toggle advanced view')} onClick={toggleSimpleMode}>
          {simpleMode ? t('Toggle advanced view') : undefined}
        </ToolButton>

        {isFileOpened && !simpleMode && (
          <>
            <div style={groupGapStyle} />

            <ToolGroup>
              {hasAudio && <ToolButton icon={HiOutlineChartBar} active={waveformMode != null} title={actionTitle(t('Show waveform'), 'toggleWaveformMode')} onClick={() => toggleWaveformMode()} />}
              {hasVideo && <ToolButton icon={HiOutlineRectangleStack} active={showThumbnails} title={actionTitle(t('Show thumbnails'), 'toggleShowThumbnails')} onClick={toggleShowThumbnails} />}
              {hasVideo && <ToolButton icon={HiOutlineKey} active={keyframesEnabled} title={actionTitle(t('Show keyframes'), 'toggleShowKeyframes')} onClick={toggleShowKeyframes} />}
            </ToolGroup>

            <div style={groupGapStyle} />

            <ToolButton mono title={t('Zoom')} onClick={timelineToggleComfortZoom}>{Math.floor(zoom)}×</ToolButton>
            <Select style={{ width: '5.5em', height: 24 }} value={zoomOptions.includes(zoom) ? zoom.toString() : ''} title={t('Zoom')} onChange={withBlur((e) => setZoom(() => parseInt(e.target.value, 10)))}>
              <option key="" value="" disabled>{t('Zoom')}</option>
              {zoomOptions.map((val) => (
                <option key={val} value={String(val)}>{t('Zoom')} {val}x</option>
              ))}
            </Select>

            <div style={groupGapStyle} />

            <span title={t('Playback rate')} style={{ ...readoutStyle, color: playbackRate === 1 ? 'var(--nn-ink3)' : 'var(--nn-risk)' }}>{playbackRate.toFixed(1)}×</span>

            {detectedFps != null && (
              <ToolButton mono icon={HiOutlineFilm} title={t('Change FPS')} onClick={handleChangePlaybackRateClick}>{(detectedFps * outputPlaybackRate).toFixed(3)} fps</ToolButton>
            )}

            {hasVideo && (
              <ToolButton
                icon={HiOutlineArrowUturnRight}
                active={isRotationSet}
                title={actionTitle(`${t('Set output rotation. Current: ')} ${isRotationSet ? rotationStr : t('Don\'t modify')}`, 'increaseRotation')}
                onClick={increaseRotation}
              >
                {isRotationSet ? rotationStr : undefined}
              </ToolButton>
            )}
          </>
        )}

        <div style={{ flexGrow: 1 }} />

        {hasVideo && (
          <ToolGroup>
            <ToolButton icon={HiOutlineCamera} title={actionTitle(t('Capture frame'), 'captureSnapshot')} onClick={captureSnapshot} />
            {!simpleMode && <ToolButton mono title={actionTitle(t('Capture frame format'), 'toggleCaptureFormat')} onClick={withBlur(toggleCaptureFormat)}>{captureFormat.toUpperCase()}</ToolButton>}
          </ToolGroup>
        )}

        {isFileOpened && (
          <ToolButton boxed icon={PlayPauseMode} title={actionTitle(t('Play selected segments in order'), 'toggleLoopSelectedSegments')} onClick={toggleLoopSelectedSegments} />
        )}

        {!exportConfirmEnabled && <HiOutlineExclamationTriangle style={{ color: 'var(--nn-danger)', flexShrink: 0 }} title={t('Export options screen is disabled, and you will not see any important notices or warnings.')} />}
        {(!simpleMode || !exportConfirmEnabled) && (
          <ToolButton icon={HiOutlineClipboardDocumentCheck} active={exportConfirmEnabled} title={t('Show export options screen before exporting?')} onClick={toggleExportConfirmEnabled} />
        )}

        {isFileOpened && (
          <ExportButton segmentsToExport={segmentsToExport} areWeCutting={areWeCutting} onClick={withBlur(onExportPress)} />
        )}
      </div>
    </div>
  );
}

export default memo(BottomBar);
