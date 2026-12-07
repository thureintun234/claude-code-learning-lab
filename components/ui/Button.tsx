import { forwardRef } from "react";

export type ButtonVariant = "primary" | "outline" | "icon" | "danger-icon" | "danger" | "ghost-danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: solid light button. outline: bordered, tinted by the surrounding status. icon: square, borderless. danger: a destructive confirm. ghost-danger: quiet until hovered, then red. */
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
