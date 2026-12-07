import { forwardRef } from "react";

export type ButtonVariant = "primary" | "outline" | "icon" | "danger-icon";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: solid light button. outline: bordered, tinted by the surrounding status. icon: square, borderless. */
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", type = "button", className = "", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`btn btn-${variant} btn-${size} ${className}`.trim()}
      {...rest}
    />
  );
});

export default Button;
