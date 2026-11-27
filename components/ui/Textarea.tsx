type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
};

export function Textarea({ label, className = "", id, ...props }: TextareaProps) {
  const inputId = id || props.name;
  return (
    <label className="auth-field">
      {label ? <span>{label}</span> : null}
      <textarea
        id={inputId}
        className={`min-h-28 w-full rounded-[0.9rem] border border-[var(--border-gold)] bg-[rgba(255,255,255,0.02)] px-4 py-3 text-[var(--foreground)] outline-none transition focus:border-[rgba(198,167,94,0.7)] focus:shadow-[0_0_0_3px_rgba(198,167,94,0.14)] ${className}`}
        {...props}
      />
    </label>
  );
}
