type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export function Input({ label, className = "", id, ...props }: InputProps) {
  const inputId = id || props.name;
  return (
    <label className="auth-field">
      {label ? <span>{label}</span> : null}
      <input id={inputId} className={className} {...props} />
    </label>
  );
}
