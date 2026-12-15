import { useId } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../accessibility/usePageTitle";
import { DIAGRAM_TYPES, type DiagramTypeInfo } from "../api/diagramTypes";
import { useDiagramsQuery } from "../api/diagrams";

/** Menu inicial: o aluno escolhe qual tipo de diagrama quer fazer. */
export function HomePage() {
  const headingRef = usePageTitle("Menu de diagramas");
  const { data } = useDiagramsQuery();

  return (
    <main id="main-content">
      <h1 ref={headingRef} tabIndex={-1}>
        Que diagrama você quer fazer?
      </h1>
      <p>Escolha um tipo de diagrama para criar um novo ou abrir os que você já fez.</p>

      <nav aria-label="Tipos de diagrama">
        <ul className="diagram-menu">
          {DIAGRAM_TYPES.map((info) => (
            <DiagramMenuItem
              key={info.type}
              info={info}
              count={data?.filter((diagram) => diagram.type === info.type).length}
            />
          ))}
        </ul>
      </nav>
    </main>
  );
}

function DiagramMenuItem({ info, count }: { info: DiagramTypeInfo; count: number | undefined }) {
  const descriptionId = useId();
  const countId = useId();

  return (
    <li>
      <h2>
        <Link to={info.path} aria-describedby={`${descriptionId} ${countId}`}>
          {info.title}
        </Link>
      </h2>
      <p id={descriptionId}>{info.description}</p>
      <p id={countId} className="diagram-menu-count">
        {count === undefined ? "" : count === 0 ? "Você ainda não criou nenhum." : `Você tem ${count} diagrama${count > 1 ? "s" : ""} deste tipo.`}
      </p>
    </li>
  );
}
