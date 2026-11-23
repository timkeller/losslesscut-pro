import { memo, useState } from 'react';
import type { CSSProperties } from 'react';
import { HiOutlineFolderOpen } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';

import Button from './components/Button';


const dropzoneStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 12,
  cursor: 'pointer',
};

// While a file is dragged over the window, an accent outline shows the drop is live
const draggingStyle: CSSProperties = {
  ...dropzoneStyle,
  outline: '1px solid var(--nn-azure)',
  outlineOffset: -8,
};

const buttonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 28,
  padding: '0 12px',
  fontSize: 13,
  color: 'var(--nn-ink)',
  background: 'transparent',
  border: '1px solid var(--nn-line2)',
  outline: 'none',
};

function NoFileLoaded({ onClick }: {
  onClick: () => void,
}) {
  const { t } = useTranslation();
  const [dragging, setDragging] = useState(false);

  return (
    <div
      className="no-user-select"
      style={dragging ? draggingStyle : dropzoneStyle}
      onDragOver={() => setDragging(true)}
      onDragLeave={() => setDragging(false)}
      onDrop={() => setDragging(false)}
      role="button"
      onClick={onClick}
    >
      <div style={{ fontSize: 13, lineHeight: '20px', color: 'var(--nn-ink2)' }}>{t('Drop a file to open it')}</div>
      <Button style={buttonStyle}>
        <HiOutlineFolderOpen size={16} />
        {t('Open file')}
      </Button>
    </div>
  );
}

export default memo(NoFileLoaded);
