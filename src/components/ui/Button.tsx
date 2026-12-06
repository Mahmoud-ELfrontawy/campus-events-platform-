import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary: "button--primary",
  secondary: "button--secondary",
  danger: "button--danger",
  ghost: "button--ghost",
};

export default function Button({ variant = "primary", icon, className = "", children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`button ${variants[variant]} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}
