import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

const styles: Record<Variant, string> = {
  primary: "text-white hover:text-volt-300",
  secondary: "text-steel-300 hover:text-white",
  ghost: "text-steel-300 hover:text-white",
};

export function buttonClasses(variant: Variant = "primary", extra = "") {
  return `neon-control inline-flex min-h-11 items-center justify-center px-5 text-sm font-medium ${styles[variant]} ${extra}`;
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export default function Button({ variant = "primary", className = "", type = "button", ...rest }: Props) {
  return <button type={type} className={buttonClasses(variant, className)} {...rest} />;
}
