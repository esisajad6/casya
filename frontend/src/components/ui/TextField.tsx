import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function TextField({ label, error, id, ...props }: TextFieldProps) {
  const inputId = id ?? props.name;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-bold text-brand-900">
        {label}
      </label>
      <input id={inputId} className="input-base" {...props} />
      {error ? (
        <p role="alert" className="text-xs font-bold text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
