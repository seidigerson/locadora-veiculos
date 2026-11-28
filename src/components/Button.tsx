interface ButtonProps {
  label: string;
  variant?: "primary" | "secondary" | "success" | "danger" | "warning";
  type?: "button" | "submit";
  disabled?: boolean;
  pequeno?: boolean;
  onClick?: () => void;
}

export function Button({
  label,
  variant = "primary",
  type = "button",
  disabled,
  pequeno,
  onClick,
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn btn-${variant}${pequeno ? " btn-sm" : ""}`}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}