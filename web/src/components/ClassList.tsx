import { useId } from "react";
import type { UmlClassDto } from "../api/types";

interface ClassListProps {
  classes: UmlClassDto[];
  onDeleteClass: (classId: string) => void;
  onDeleteAttribute: (classId: string, attributeId: string) => void;
  onDeleteOperation: (classId: string, operationId: string) => void;
}

/** Classes cadastradas, cada uma com seus atributos e métodos e botões de remoção. */
export function ClassList({ classes, onDeleteClass, onDeleteAttribute, onDeleteOperation }: ClassListProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId}>Classes cadastradas ({classes.length})</h3>
      {classes.length === 0 ? (
        <p>Nenhuma classe cadastrada.</p>
      ) : (
        classes.map((umlClass) => (
          <ClassCard
            key={umlClass.id}
            umlClass={umlClass}
            onDeleteClass={onDeleteClass}
            onDeleteAttribute={onDeleteAttribute}
            onDeleteOperation={onDeleteOperation}
          />
        ))
      )}
    </section>
  );
}

function ClassCard({
  umlClass,
  onDeleteClass,
  onDeleteAttribute,
  onDeleteOperation,
}: { umlClass: UmlClassDto } & Omit<ClassListProps, "classes">) {
  const headingId = useId();
  const title = `Classe ${umlClass.name}${umlClass.isAbstract ? " (abstrata)" : ""}`;

  return (
    <section aria-labelledby={headingId} className="class-card">
      <div className="class-card-header">
        <h4 id={headingId}>{title}</h4>
        <button type="button" onClick={() => onDeleteClass(umlClass.id)}>
          Remover<span className="visually-hidden"> classe {umlClass.name}, com seus atributos, métodos e relacionamentos</span>
        </button>
      </div>

      <p>Atributos ({umlClass.attributes.length})</p>
      {umlClass.attributes.length === 0 ? (
        <p className="field-hint">Nenhum atributo.</p>
      ) : (
        <ul className="element-list">
          {umlClass.attributes.map((attribute) => (
            <li key={attribute.id}>
              <code>{attribute.notation}</code>
              <button type="button" onClick={() => onDeleteAttribute(umlClass.id, attribute.id)}>
                Remover<span className="visually-hidden"> atributo {attribute.name} da classe {umlClass.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p>Métodos ({umlClass.operations.length})</p>
      {umlClass.operations.length === 0 ? (
        <p className="field-hint">Nenhum método.</p>
      ) : (
        <ul className="element-list">
          {umlClass.operations.map((operation) => (
            <li key={operation.id}>
              <code>{operation.notation}</code>
              <button type="button" onClick={() => onDeleteOperation(umlClass.id, operation.id)}>
                Remover<span className="visually-hidden"> método {operation.name} da classe {umlClass.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
