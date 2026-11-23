import type { CSSProperties, ReactNode } from 'react';
import { memo, useCallback, useEffect, useRef } from 'react';
import { HiOutlineCog6Tooth, HiOutlineFolderArrowDown, HiOutlineFunnel, HiOutlineListBullet, HiOutlineLockClosed, HiOutlineLockOpen, HiOutlineMoon, HiOutlinePlay, HiOutlineSun } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import ToolButton, { ToolGroup } from './components/ToolButton';

import ExportModeButton from './components/ExportModeButton';

import { controlsBackground, darkModeTransition } from './colors';
import useUserSettings from './hooks/useUserSettings';
import useActionTitle from './hooks/useActionTitle';
import styles from './TopMenu.module.css';
import OutDirSelector from './components/OutDirSelector';
import { basename } from './util/path';


const { stat } = window.require('node:fs/promises');
const { webUtils } = window.require('electron');

const outFmtStyle = { width: 170 };
const exportModeStyle = { width: 140 };
const gapStyle = { width: 8, flexShrink: 0 };

function TopMenu({
  filePath,
  fileFormat,
  changeEnabledStreamsFilter,
  applyEnabledStreamsFilter,
  enabledStreamsFilter,
  renderOutFmt,
  numStreamsToCopy,
  numStreamsTotal,
  setStreamsSelectorShown,
  toggleSettings,
  selectedSegments,
  isCustomFormatSelected,
  toggleDarkMode,
}: {
  filePath: string | undefined,
  fileFormat: string | undefined,
  changeEnabledStreamsFilter: () => void,
  applyEnabledStreamsFilter: () => void,
  enabledStreamsFilter: string | undefined,
  renderOutFmt: (style: CSSProperties) => ReactNode,
  numStreamsToCopy: number,
  numStreamsTotal: number,
  setStreamsSelectorShown: (v: boolean) => void,
  toggleSettings: () => void,
  selectedSegments: unknown[],
  isCustomFormatSelected: boolean,
  toggleDarkMode: () => void,
}) {
  const { t } = useTranslation();
  const { customOutDir, setCustomOutDir, simpleMode, outFormatLocked, setOutFormatLocked, darkMode } = useUserSettings();
  const actionTitle = useActionTitle();
  const workingDirButtonRef = useRef<HTMLButtonElement>(null);

  const DarkMode = darkMode ? HiOutlineSun : HiOutlineMoon;

  const onOutFormatLockedClick = useCallback(() => setOutFormatLocked((v) => (v ? undefined : fileFormat)), [fileFormat, setOutFormatLocked]);

  // Convenience for drag and drop: https://github.com/mifi/lossless-cut/issues/2147
  useEffect(() => {
    async function onDrop(ev: DragEvent) {
      ev.preventDefault();
      if (!ev.dataTransfer) return;
      const paths = [...ev.dataTransfer.files].map((f) => webUtils.getPathForFile(f));
      const [firstPath] = paths;
      if (paths.length === 1 && firstPath && (await stat(firstPath)).isDirectory()) {
        setCustomOutDir(firstPath);
      }
    }
    const element = workingDirButtonRef.current;
    element?.addEventListener('drop', onDrop);
    return () => element?.removeEventListener('drop', onDrop);
  }, [setCustomOutDir]);

  return (
    <div className={`no-user-select ${styles['wrapper']}`} style={{ background: controlsBackground, transition: darkModeTransition }}>
      {filePath && (
        <ToolGroup>
          <ToolButton icon={HiOutlineListBullet} title={t('Tracks')} onClick={() => setStreamsSelectorShown(true)}>
            {t('Tracks')} <span style={{ fontFamily: 'var(--nn-font-mono)', color: 'var(--nn-ink3)' }}>{numStreamsToCopy}/{numStreamsTotal}</span>
          </ToolButton>
          <ToolButton icon={HiOutlineFunnel} active={enabledStreamsFilter != null} title={t('Filter tracks')} onClick={changeEnabledStreamsFilter}>
            {enabledStreamsFilter == null ? t('Filter tracks') : undefined}
          </ToolButton>
          {enabledStreamsFilter != null && (
            <ToolButton icon={HiOutlinePlay} title={actionTitle(t('Toggle tracks using current filter'), 'toggleStripCurrentFilter')} onClick={() => applyEnabledStreamsFilter()} />
          )}
        </ToolGroup>
      )}

      <div style={{ flexGrow: 1 }} />

      <OutDirSelector>
        <ToolButton ref={workingDirButtonRef} boxed icon={HiOutlineFolderArrowDown} style={{ maxWidth: 200 }} title={`${t('Output folder')}: ${customOutDir ?? t('Same directory as input file')}`}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{customOutDir ? basename(customOutDir) : t('Source folder')}</span>
        </ToolButton>
      </OutDirSelector>

      {renderOutFmt(outFmtStyle)}

      {!simpleMode && (isCustomFormatSelected || outFormatLocked) && (
        <ToolButton icon={outFormatLocked ? HiOutlineLockClosed : HiOutlineLockOpen} active={Boolean(outFormatLocked)} title={t('Lock/unlock output format')} onClick={onOutFormatLockedClick} />
      )}

      {filePath && (
        <ExportModeButton selectedSegments={selectedSegments} style={exportModeStyle} />
      )}

      <div style={gapStyle} />

      {!simpleMode && (
        <ToolButton icon={DarkMode} title={actionTitle(t('Toggle dark mode'), 'toggleDarkMode')} onClick={toggleDarkMode} />
      )}

      <ToolButton icon={HiOutlineCog6Tooth} title={actionTitle(t('Settings'), 'toggleSettings')} onClick={toggleSettings} />
    </div>
  );
}

export default memo(TopMenu);
