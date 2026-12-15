import { useState } from "react";
import { useLiveAnnouncer } from "../accessibility/LiveAnnouncerContext";
import { useDiagramSvgQuery } from "../api/render";
import { downloadPng, downloadSvg, fileBaseName } from "./exportDiagram";

interface DiagramSvgViewerProps {
  diagramId: string;
  /** Usado no nome do arquivo exportado. */
  title: string;
}

/**
 * Visualização visual do diagrama (complemento para professor/colegas que
 * enxergam), na notação UML do tipo de diagrama.
 *
 * O desenho fica `aria-hidden` porque a fonte canônica e acessível é o
 * AccessibleDescriptionPanel ao lado; os botões de exportação continuam
 * acessíveis, para o aluno cego entregar a imagem do que montou.
 */
export function DiagramSvgViewer({ diagramId, title }: DiagramSvgViewerProps) {
  const { data, isLoading, isError } = useDiagramSvgQuery(diagramId);
  const { announce } = useLiveAnnouncer();
  const [exportError, setExportError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  if (isLoading) {
    return <p>Carregando diagrama visual...</p>;
  }

  if (isError || !data) {
    return <p role="alert">Não foi possível carregar o diagrama visual.</p>;
  }

  const svg = data;
  const baseName = fileBaseName(title);

  async function handleExport(format: "png" | "svg") {
    setExportError(null);
    setExporting(true);
    try {
      if (format === "png") {
        await downloadPng(svg, title);
      } else {
        downloadSvg(svg, title);
      }
      announce(`Imagem do diagrama baixada: arquivo ${baseName}.${format}.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Não foi possível exportar a imagem.";
      setExportError(message);
      announce(`Erro ao exportar imagem: ${message}`);
    } finally {
      setExporting(false);
    }
  }

  return (
    <section aria-label="Representação visual do diagrama">
      <h2>Diagrama visual</h2>
      {/* eslint-disable-next-line react/no-danger */}
      <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="visually-hidden">
        Esta é uma representação visual complementar. A descrição textual é a referência completa e acessível do
        diagrama.
      </p>

      <h3>Exportar como imagem</h3>
      <p className="field-hint">
        O arquivo é salvo na pasta de downloads do navegador. PNG funciona em qualquer editor de texto ou slide; SVG
        pode ser ampliado sem perder qualidade.
      </p>
      <div className="export-buttons">
        <button type="button" className="button" onClick={() => handleExport("png")} disabled={exporting}>
          Baixar imagem PNG
        </button>
        <button type="button" className="button" onClick={() => handleExport("svg")} disabled={exporting}>
          Baixar imagem SVG
        </button>
      </div>
      {exportError && <p role="alert">{exportError}</p>}
    </section>
  );
}
