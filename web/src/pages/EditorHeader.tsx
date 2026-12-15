import { Link } from "react-router-dom";
import { usePageTitle } from "../accessibility/usePageTitle";
import { diagramTypeInfo } from "../api/diagramTypes";
import type { DiagramType } from "../api/types";

/** Topo comum aos editores: volta para a lista do tipo, título e tipo do diagrama. */
export function EditorHeader({ title, type }: { title: string; type: DiagramType }) {
  const info = diagramTypeInfo(type);
  const headingRef = usePageTitle(title);

  return (
    <>
      <p>
        <Link to={info.path}>&larr; Voltar para {info.title}</Link>
      </p>
      <h1 ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      <p>
        Tipo: <span className="diagram-type-label">{info.singular}</span>
      </p>
    </>
  );
}
