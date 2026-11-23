import type { ButtonHTMLAttributes, CSSProperties, MouseEventHandler, ReactNode } from 'react';
import { forwardRef, useCallback } from 'react';
import type { IconType } from 'react-icons';

import styles from './ToolButton.module.css';


export type ToolButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  icon?: IconType | undefined,
  // A toggle that is on: accent icon
  active?: boolean | undefined,
  // Visible box at rest, for primary transport controls
  boxed?: boolean | undefined,
  primary?: boolean | undefined,
  mono?: boolean | undefined,
  children?: ReactNode,
};

// eslint-disable-next-line react/display-name
const ToolButton = forwardRef<HTMLButtonElement, ToolButtonProps>(({ icon: Icon, active, boxed, primary, mono, children, className, onClick, ...props }, ref) => {
  // After a mouse click, give focus back to the app so Space and the other
  // shortcuts keep working. Keyboard activation (detail 0) keeps focus.
  const handleClick = useCallback<MouseEventHandler<HTMLButtonElement>>((e) => {
    if (e.detail > 0) e.currentTarget.blur();
    onClick?.(e);
  }, [onClick]);

  const classes = [
    styles['button'],
    ...(children != null ? [styles['text']] : []),
    ...(boxed ? [styles['boxed']] : []),
    ...(active ? [styles['active']] : []),
    ...(primary ? [styles['primary']] : []),
    ...(mono ? [styles['mono']] : []),
    ...(className ? [className] : []),
  ];
  return (
    <button ref={ref} type="button" className={classes.join(' ')} aria-pressed={active} onClick={handleClick} {...props}>
      {Icon && <Icon />}
      {children}
    </button>
  );
});

export default ToolButton;

export function ToolGroup({ children, style }: { children: ReactNode, style?: CSSProperties }) {
  return <div role="group" className={styles['group']} style={style}>{children}</div>;
}
