import { forwardRef } from "react";

interface Props extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Accessible name. The select shows no visible label. */
  label: string;
}

/** A compact native select with a custom chevron. Native keeps keyboard and screen-reader behaviour. */
const Select = forwardRef<HTMLSelectElement, Props>(function Select(
  { label, className = "", children, ...rest },
  ref,
) {
  return (
    <label className="select">
      <span className="sr-only">{label}</span>
      <select ref={ref} className={className} {...rest}>
        {children}
      </select>
    </label>
  );
});

export default Select;
