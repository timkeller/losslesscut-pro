import type { ButtonHTMLAttributes, DetailedHTMLProps } from 'react';
import { forwardRef } from 'react';

import styles from './Button.module.css';
import { onAccentColor, primaryColor } from '../colors';

export type ButtonProps = DetailedHTMLProps<ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>;

// eslint-disable-next-line react/display-name
const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ type = 'button', className, ...props }, ref) => (
  // eslint-disable-next-line react/button-has-type
  <button ref={ref} className={[...(className ? [className] : []), styles['button']].join(' ')} type={type} {...props} />
));

export default Button;

// eslint-disable-next-line react/display-name
export const DialogButton = forwardRef<HTMLButtonElement, { primary?: boolean } & ButtonProps>(({ primary, ...props }, ref) => (
  <Button ref={ref} style={{ minHeight: 28, padding: '0 16px', ...(primary && { color: onAccentColor, backgroundColor: primaryColor, borderColor: primaryColor, fontWeight: 600 }) }} {...props} />
));
