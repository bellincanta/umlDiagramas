import { useId, useState, type FormEvent } from "react";
import { useLiveAnnouncer } from "../accessibility/LiveAnnouncerContext";
import { useCreateAttributeMutation } from "../api/classes";
import { ApiError } from "../api/http";
import type { UmlClassDto, Visibility } from "../api/types";
import { ClassSelect } from "./ClassSelect";
import { VISIBILITY_OPTIONS, visibilityWord } from "./classDiagramLabels";

interface AttributeFormProps {
  diagramId: string;
  classes: UmlClassDto[];
}

export function AttributeForm({ diagramId, classes }: AttributeFormProps) {
  const [classId, setClassId] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("PRIVATE");
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [error, setError] = useState<string | null>(null);
  const classFieldId = useId();
  const visibilityId = useId();
  const nameId = useId();
  const nameHintId = useId();
  const typeId = useId();
  const typeHintId = useId();
  const errorId = useId();
  const { announce } = useLiveAnnouncer();
  const mutation = useCreateAttributeMutation(diagramId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const attribute = await mutation.mutateAsync({ classId, visibility, name: name.trim(), type: type.trim() });
      // Mantém a classe e a visibilidade: é comum cadastrar vários atributos seguidos.
      setName("");
      setType("");
      const owner = classes.find((umlClass) => umlClass.id === classId)?.name ?? "";
      announce(
        `Atributo ${visibilityWord(attribute.visibility)} "${attribute.name}", do tipo ${attribute.type}, adicionado à classe "${owner}".`,
      );
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Não foi possível adicionar o atributo.";
      setError(message);
      announce(`Erro ao adicionar atributo: ${message}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-describedby={error ? errorId : undefined}>
      <h3>Adicionar atributo</h3>
      {classes.length === 0 ? (
        <p>Cadastre uma classe antes de adicionar atributos.</p>
      ) : (
        <>
          <label htmlFor={classFieldId}>Classe</label>
          <ClassSelect id={classFieldId} value={classId} onChange={setClassId} classes={classes} />

          <label htmlFor={visibilityId}>Visibilidade</label>
          <select id={visibilityId} value={visibility} onChange={(event) => setVisibility(event.target.value as Visibility)}>
            {VISIBILITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <label htmlFor={nameId}>Nome do atributo</label>
          <input
            id={nameId}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-describedby={nameHintId}
            required
          />
          <p id={nameHintId} className="field-hint">
            Sem espaços, começando com minúscula. Exemplo: dataNascimento.
          </p>

          <label htmlFor={typeId}>Tipo do atributo</label>
          <input
            id={typeId}
            type="text"
            value={type}
            onChange={(event) => setType(event.target.value)}
            aria-describedby={typeHintId}
            required
          />
          <p id={typeHintId} className="field-hint">
            Exemplos: String, int, double, boolean, Date.
          </p>

          <button type="submit" disabled={mutation.isPending}>
            Adicionar atributo
          </button>
        </>
      )}
      {error && (
        <p id={errorId} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
