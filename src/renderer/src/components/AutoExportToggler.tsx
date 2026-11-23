import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { HiOutlineArrowUpOnSquare, HiOutlineNoSymbol } from 'react-icons/hi2';

import useUserSettings from '../hooks/useUserSettings';
import Button from './Button';
import { dangerColor } from '../colors';

function AutoExportToggler() {
  const { t } = useTranslation();
  const { autoExportExtraStreams, setAutoExportExtraStreams } = useUserSettings();

  const Icon = autoExportExtraStreams ? HiOutlineArrowUpOnSquare : HiOutlineNoSymbol;

  return (
    <Button style={{ padding: '0.3em 1em' }} onClick={() => setAutoExportExtraStreams(!autoExportExtraStreams)}>
      <Icon style={{ verticalAlign: 'middle', marginRight: '.5em', color: autoExportExtraStreams ? undefined : dangerColor }} />{t(autoExportExtraStreams ? 'Extract' : 'Discard')}
    </Button>
  );
}

export default memo(AutoExportToggler);
