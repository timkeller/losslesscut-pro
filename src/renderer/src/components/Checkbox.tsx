import { useId } from 'react';
import type { CheckboxProps } from '@radix-ui/react-checkbox';
import { Root, Indicator } from '@radix-ui/react-checkbox';
import { HiOutlineCheck } from 'react-icons/hi2';

import classes from './Checkbox.module.css';


export default function Checkbox({ label, disabled, style, ...props }: CheckboxProps & { label?: string | undefined }) {
  const id = useId();
  return (
    <div style={{ display: 'flex', alignItems: 'center', ...style }}>
      <Root className={classes['CheckboxRoot']} disabled={disabled} {...props} id={id}>
        <Indicator className={classes['CheckboxIndicator']}>
          <HiOutlineCheck style={{ fontSize: '.7em' }} />
        </Indicator>
      </Root>

      <label className={classes['Label']} htmlFor={id} style={{ opacity: disabled ? 0.5 : undefined }}>
        {label}
      </label>
    </div>
  );
}
