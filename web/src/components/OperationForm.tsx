import { useId, useState, type FormEvent } from "react";
import { useLiveAnnouncer } from "../accessibility/LiveAnnouncerContext";
import { useCreateOperationMutation } from "../api/classes";
import { ApiError } from "../api/http";
import type { UmlClassDto, Visibility } from "../api/types";
import { ClassSelect } from "./ClassSelect";
import { VISIBILITY_OPTIONS, visibilityWord } from "./classDiagramLabels";

interface OperationFormProps {
  diagramId: string;
  classes: UmlClassDto[];
}

export function OperationForm({ diagramId, classes }: OperationFormProps) {
  const [classId, setClassId] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("PUBLIC");
  const [name, setName] = useState("");
  const [parameters, setParameters] = useState("");
  const [returnType, setReturnType] = useState("void");
  const [error, setError] = useState<string | null>(null);
  const classFieldId = useId();
  const visibilityId = useId();
  const nameId = useId();
  const nameHintId = useId();
  const parametersId = useId();
  const parametersHintId = useId();
  const returnTypeId = useId();
  const returnTypeHintId = useId();
  const errorId = useId();
  const { announce } = useLiveAnnouncer();
  const mutation = useCreateOperationMutation(diagramId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const operation = await mutation.mutateAsync({
        classId,
        visibility,
        name: name.trim(),
        parameters: parameters.trim(),
        returnType: returnType.trim(),
      });
      setName("");
      setParameters("");
      setReturnType("void");
      const owner = classes.find((umlClass) => umlClass.id === classId)?.name ?? "";
      announce(`Método ${visibilityWord(operation.visibility)} "${operation.name}" adicionado à classe "${owner}".`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Não foi possível adicionar o método.";
      setError(message);
      announce(`Erro ao adicionar método: ${message}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-describedby={error ? errorId : undefined}>
      <h3>Adicionar método</h3>
      {classes.length === 0 ? (
        <p>Cadastre uma classe antes de adicionar métodos.</p>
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

          <label htmlFor={nameId}>Nome do método</label>
          <input
            id={nameId}
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-describedby={nameHintId}
            required
          />
          <p id={nameHintId} className="field-hint">
            Sem espaços e sem parênteses, começando com minúscula. Exemplo: calcularTotal.
          </p>

          <label htmlFor={parametersId}>Parâmetros (opcional)</label>
          <input
            id={parametersId}
            type="text"
            value={parameters}
            onChange={(event) => setParameters(event.target.value)}
            aria-describedby={parametersHintId}
          />
          <p id={parametersHintId} className="field-hint">
            Separados por vírgula, no formato nome: Tipo. Exemplo: quantidade: int, desconto: double.
          </p>

          <label htmlFor={returnTypeId}>Tipo de retorno</label>
          <input
            id={returnTypeId}
            type="text"
            value={returnType}
            onChange={(event) => setReturnType(event.target.value)}
            aria-describedby={returnTypeHintId}
          />
          <p id={returnTypeHintId} className="field-hint">
            Use void quando o método não retorna valor. Deixe em branco para construtores.
          </p>

          <button type="submit" disabled={mutation.isPending}>
            Adicionar método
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
