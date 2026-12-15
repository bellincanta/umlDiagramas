import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { usePageTitle } from "../accessibility/usePageTitle";
import { diagramTypeInfo } from "../api/diagramTypes";
import { useCreateDiagramMutation, useDiagramsQuery } from "../api/diagrams";
import { ApiError } from "../api/http";
import type { DiagramType } from "../api/types";

export function DiagramListPage({ type }: { type: DiagramType }) {
  const info = diagramTypeInfo(type);
  const headingRef = usePageTitle(info.title);
  const { data, isLoading, isError } = useDiagramsQuery();
  const createDiagram = useCreateDiagramMutation();
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const diagrams = data?.filter((diagram) => diagram.type === type);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }
    setError(null);
    try {
      await createDiagram.mutateAsync({ title: title.trim(), type });
      setTitle("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível criar o diagrama.");
    }
  }

  return (
    <main id="main-content">
      <p>
        <Link to="/">&larr; Voltar ao menu de diagramas</Link>
      </p>
      <h1 ref={headingRef} tabIndex={-1}>
        {info.title}
      </h1>
      <p>{info.description}</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor={inputId}>Título do novo {info.singular}</label>
        <input id={inputId} type="text" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <button type="submit" disabled={createDiagram.isPending}>
          Criar diagrama
        </button>
        {error && <p role="alert">{error}</p>}
      </form>

      <h2>Diagramas existentes</h2>
      {isLoading && <p>Carregando diagramas...</p>}
      {isError && <p role="alert">Não foi possível carregar os diagramas.</p>}
      {diagrams && diagrams.length === 0 && <p>Nenhum diagrama criado ainda.</p>}
      {diagrams && diagrams.length > 0 && (
        <ul className="element-list">
          {diagrams.map((diagram) => (
            <li key={diagram.id}>
              <Link to={`/diagrams/${diagram.id}`}>{diagram.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
