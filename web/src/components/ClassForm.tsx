import { useId, useState, type FormEvent } from "react";
import { useLiveAnnouncer } from "../accessibility/LiveAnnouncerContext";
import { useCreateClassMutation } from "../api/classes";
import { ApiError } from "../api/http";

export function ClassForm({ diagramId }: { diagramId: string }) {
  const [name, setName] = useState("");
  const [isAbstract, setIsAbstract] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const hintId = useId();
  const abstractId = useId();
  const errorId = useId();
  const { announce } = useLiveAnnouncer();
  const mutation = useCreateClassMutation(diagramId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const umlClass = await mutation.mutateAsync({ name: name.trim(), isAbstract });
      setName("");
      setIsAbstract(false);
      announce(`Classe "${umlClass.name}"${umlClass.isAbstract ? " abstrata" : ""} criada.`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Não foi possível criar a classe.";
      setError(message);
      announce(`Erro ao criar classe: ${message}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-describedby={error ? errorId : undefined}>
      <h3>Adicionar classe</h3>
      <label htmlFor={inputId}>Nome da classe</label>
      <input
        id={inputId}
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        aria-describedby={hintId}
        required
      />
      <p id={hintId} className="field-hint">
        Substantivo no singular, sem espaços, cada palavra com inicial maiúscula. Exemplo: PedidoExame.
      </p>
      <div className="checkbox-field">
        <input
          id={abstractId}
          type="checkbox"
          checked={isAbstract}
          onChange={(event) => setIsAbstract(event.target.checked)}
        />
        <label htmlFor={abstractId}>Classe abstrata (não pode ser instanciada)</label>
      </div>
      <button type="submit" disabled={mutation.isPending}>
        Adicionar classe
      </button>
      {error && (
        <p id={errorId} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
