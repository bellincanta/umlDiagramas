import { useId, useState } from "react";

const OTHER = "__other__";

const OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Não informar" },
  { value: "1", label: "1 (exatamente um)" },
  { value: "0..1", label: "0..1 (zero ou um)" },
  { value: "*", label: "* (muitos: zero ou mais)" },
  { value: "0..*", label: "0..* (zero ou mais)" },
  { value: "1..*", label: "1..* (um ou mais)" },
  { value: OTHER, label: "Outra (digitar)" },
];

interface MultiplicityFieldProps {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * Lista com as multiplicidades mais comuns, lidas por extenso pelo leitor de
 * tela, e a opção "Outra" para digitar faixas como 2..7.
 */
export function MultiplicityField({ label, hint, value, onChange }: MultiplicityFieldProps) {
  const selectId = useId();
  const otherId = useId();
  const hintId = useId();
  const isPreset = OPTIONS.some((option) => option.value === value && option.value !== OTHER);
  const [typing, setTyping] = useState(!isPreset);
  const selected = typing ? OTHER : value;

  return (
    <>
      <label htmlFor={selectId}>{label}</label>
      <select
        id={selectId}
        value={selected}
        aria-describedby={hint ? hintId : undefined}
        onChange={(event) => {
          const next = event.target.value;
          setTyping(next === OTHER);
          onChange(next === OTHER ? "" : next);
        }}
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {typing && (
        <>
          <label htmlFor={otherId}>{label}: valor digitado</label>
          <input id={otherId} type="text" value={value} onChange={(event) => onChange(event.target.value)} />
          <p className="field-hint">Exemplos: 2..7 (entre 2 e 7), 3 (exatamente 3), 2, 4 (2 ou 4).</p>
        </>
      )}
    </>
  );
}
