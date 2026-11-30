import type { ChangeEvent } from "react";

interface CheckboxProps {
  label: string;
  name: string;
  checked: boolean;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

export function Checkbox({ label, name, checked, onChange }: CheckboxProps) {
  return (
    <div className="form-check form-switch mb-3">
      <input
        id={name}
        name={name}
        type="checkbox"
        role="switch"
        className="form-check-input"
        checked={checked}
        onChange={onChange}
      />
      <label htmlFor={name} className="form-check-label">
        {label}
      </label>
    </div>
  );
}