import { useId, useState, type FormEvent } from "react";
import { useLiveAnnouncer } from "../accessibility/LiveAnnouncerContext";
import { useCreateClassRelationshipMutation } from "../api/classes";
import { ApiError } from "../api/http";
import type { ClassDiagramDetail, ClassRelationshipKind, Navigability } from "../api/types";
import { ClassSelect } from "./ClassSelect";
import { CLASS_RELATIONSHIP_LABELS, className } from "./classDiagramLabels";
import { MultiplicityField } from "./MultiplicityField";

interface ClassRelationshipFormProps {
  diagramId: string;
  diagram: ClassDiagramDetail;
}

/** Papel de cada ponta, conforme o tipo: muda os rótulos dos campos. */
const ROLES: Record<ClassRelationshipKind, { source: string; target: string }> = {
  ASSOCIATION: { source: "Primeira classe", target: "Segunda classe" },
  AGGREGATION: { source: "Classe todo", target: "Classe parte" },
  COMPOSITION: { source: "Classe todo", target: "Classe parte" },
  GENERALIZATION: { source: "Subclasse (classe específica, a filha)", target: "Superclasse (classe geral, a mãe)" },
};

export function ClassRelationshipForm({ diagramId, diagram }: ClassRelationshipFormProps) {
  const [type, setType] = useState<ClassRelationshipKind>("ASSOCIATION");
  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [name, setName] = useState("");
  const [sourceMultiplicity, setSourceMultiplicity] = useState("");
  const [targetMultiplicity, setTargetMultiplicity] = useState("");
  const [navigability, setNavigability] = useState<Navigability>("NONE");
  const [error, setError] = useState<string | null>(null);
  // Força remontar os campos de multiplicidade (e sair do modo "Outra") após salvar.
  const [resetKey, setResetKey] = useState(0);

  const typeId = useId();
  const sourceFieldId = useId();
  const targetFieldId = useId();
  const targetHintId = useId();
  const nameId = useId();
  const nameHintId = useId();
  const navigabilityId = useId();
  const errorId = useId();

  const { announce } = useLiveAnnouncer();
  const mutation = useCreateClassRelationshipMutation(diagramId);

  const roles = ROLES[type];
  const hasEnds = type !== "GENERALIZATION";
  const sourceName = sourceId ? className(diagram, sourceId) : "primeira classe";
  const targetName = targetId ? className(diagram, targetId) : "segunda classe";
  const isWholePart = type === "AGGREGATION" || type === "COMPOSITION";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await mutation.mutateAsync({
        type,
        sourceId,
        targetId,
        ...(hasEnds
          ? {
              name: name.trim() || undefined,
              sourceMultiplicity: sourceMultiplicity.trim() || undefined,
              targetMultiplicity: targetMultiplicity.trim() || undefined,
            }
          : {}),
        navigability: type === "ASSOCIATION" ? navigability : undefined,
      });
      announce(`Relacionamento criado: ${CLASS_RELATIONSHIP_LABELS[type].split(":")[0]} entre ${sourceName} e ${targetName}.`);
      setSourceId("");
      setTargetId("");
      setName("");
      setSourceMultiplicity("");
      setTargetMultiplicity("");
      setNavigability("NONE");
      setResetKey((key) => key + 1);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Não foi possível criar o relacionamento.";
      setError(message);
      announce(`Erro ao criar relacionamento: ${message}`);
    }
  }

  if (diagram.classes.length === 0) {
    return (
      <section>
        <h3>Adicionar relacionamento</h3>
        <p>Cadastre ao menos uma classe antes de criar relacionamentos.</p>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} aria-describedby={error ? errorId : undefined}>
      <fieldset>
        <legend>Adicionar relacionamento</legend>

        <label htmlFor={typeId}>Tipo de relacionamento</label>
        <select id={typeId} value={type} onChange={(event) => setType(event.target.value as ClassRelationshipKind)}>
          {Object.entries(CLASS_RELATIONSHIP_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <label htmlFor={sourceFieldId}>{roles.source}</label>
        <ClassSelect id={sourceFieldId} value={sourceId} onChange={setSourceId} classes={diagram.classes} />

        <label htmlFor={targetFieldId}>{roles.target}</label>
        <ClassSelect
          id={targetFieldId}
          value={targetId}
          onChange={setTargetId}
          classes={diagram.classes}
          describedBy={type === "ASSOCIATION" ? targetHintId : undefined}
        />
        {type === "ASSOCIATION" && (
          <p id={targetHintId} className="field-hint">
            Escolha a mesma classe nos dois campos para uma associação reflexiva (ex.: um funcionário chefia outros
            funcionários).
          </p>
        )}

        {hasEnds && (
          <div key={resetKey}>
            <label htmlFor={nameId}>Nome do relacionamento (opcional)</label>
            <input
              id={nameId}
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-describedby={nameHintId}
            />
            <p id={nameHintId} className="field-hint">
              Usualmente um verbo. Exemplo: leciona para.
            </p>

            <MultiplicityField
              label={`Multiplicidade do lado de ${sourceName}${isWholePart ? " (todo)" : ""}`}
              hint={
                type === "COMPOSITION"
                  ? `Quantos objetos ${sourceName} cada ${targetName} tem. Na composição, use 1 ou 0..1.`
                  : `Quantos objetos ${sourceName} se relacionam com um objeto ${targetName}.`
              }
              value={sourceMultiplicity}
              onChange={setSourceMultiplicity}
            />
            <MultiplicityField
              label={`Multiplicidade do lado de ${targetName}${isWholePart ? " (parte)" : ""}`}
              hint={`Quantos objetos ${targetName} se relacionam com um objeto ${sourceName}.`}
              value={targetMultiplicity}
              onChange={setTargetMultiplicity}
            />
          </div>
        )}

        {type === "ASSOCIATION" && (
          <>
            <label htmlFor={navigabilityId}>Navegabilidade (qual classe conhece a outra)</label>
            <select
              id={navigabilityId}
              value={navigability}
              onChange={(event) => setNavigability(event.target.value as Navigability)}
            >
              <option value="NONE">Não definida (sem seta)</option>
              <option value="SOURCE_TO_TARGET">{`${sourceName} conhece ${targetName} (seta para ${targetName})`}</option>
              <option value="TARGET_TO_SOURCE">{`${targetName} conhece ${sourceName} (seta para ${sourceName})`}</option>
              <option value="BIDIRECTIONAL">As duas classes se conhecem (bidirecional)</option>
            </select>
          </>
        )}

        <button type="submit" disabled={mutation.isPending}>
          Adicionar relacionamento
        </button>

        {error && (
          <p id={errorId} role="alert">
            {error}
          </p>
        )}
      </fieldset>
    </form>
  );
}
