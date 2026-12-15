import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { LiveAnnouncerProvider } from "../../src/accessibility/LiveAnnouncerContext";
import { DiagramSvgViewer } from "../../src/components/DiagramSvgViewer";
import { fileBaseName } from "../../src/components/exportDiagram";

const downloadPng = vi.fn();
const downloadSvg = vi.fn();

// jsdom não tem canvas: a conversão em si é testada no navegador; aqui, o fluxo.
vi.mock("../../src/components/exportDiagram", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../src/components/exportDiagram")>()),
  downloadPng: (svg: string, title: string) => downloadPng(svg, title),
  downloadSvg: (svg: string, title: string) => downloadSvg(svg, title),
}));

function renderViewer() {
  return render(
    <LiveAnnouncerProvider>
      <DiagramSvgViewer diagramId="d1" title="Laboratório de Exames" />
    </LiveAnnouncerProvider>,
  );
}

const useDiagramSvgQuery = vi.fn();

vi.mock("../../src/api/render", () => ({
  useDiagramSvgQuery: (diagramId: string) => useDiagramSvgQuery(diagramId),
  useAccessibleTextQuery: vi.fn(),
}));

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" width="300" height="200">
  <circle cx="80" cy="60" r="11" fill="white" stroke="#222" stroke-width="1.4"/>
  <ellipse cx="240" cy="100" rx="72" ry="34" fill="white" stroke="#222" stroke-width="1.4"/>
  <text x="240" y="100" text-anchor="middle">Realizar Pedido</text>
</svg>`;

describe("DiagramSvgViewer", () => {
  it("não tem violações de acessibilidade", async () => {
    useDiagramSvgQuery.mockReturnValue({ isLoading: false, isError: false, data: SAMPLE_SVG });

    const { container } = renderViewer();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("marca o SVG como aria-hidden, pois a descrição textual é a referência canônica", () => {
    useDiagramSvgQuery.mockReturnValue({ isLoading: false, isError: false, data: SAMPLE_SVG });

    const { container } = renderViewer();
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull();
  });

  it("exibe alerta acessível quando a busca falha", () => {
    useDiagramSvgQuery.mockReturnValue({ isLoading: false, isError: true, data: undefined });

    renderViewer();
    expect(screen.getByRole("alert")).toHaveTextContent(/não foi possível carregar/i);
  });

  it("exporta como PNG e SVG com nome de arquivo baseado no título", async () => {
    useDiagramSvgQuery.mockReturnValue({ isLoading: false, isError: false, data: SAMPLE_SVG });
    downloadPng.mockResolvedValueOnce(undefined);
    renderViewer();
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Baixar imagem PNG" }));
    expect(downloadPng).toHaveBeenCalledWith(SAMPLE_SVG, "Laboratório de Exames");

    await user.click(screen.getByRole("button", { name: "Baixar imagem SVG" }));
    expect(downloadSvg).toHaveBeenCalledWith(SAMPLE_SVG, "Laboratório de Exames");
  });

  it("avisa em um alerta se a exportação falhar", async () => {
    useDiagramSvgQuery.mockReturnValue({ isLoading: false, isError: false, data: SAMPLE_SVG });
    downloadPng.mockRejectedValueOnce(new Error("Não foi possível gerar a imagem PNG."));
    renderViewer();

    await userEvent.setup().click(screen.getByRole("button", { name: "Baixar imagem PNG" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível gerar a imagem PNG.");
  });

  it("gera nomes de arquivo sem acentos nem espaços", () => {
    expect(fileBaseName("Laboratório de Exames")).toBe("laboratorio-de-exames");
    expect(fileBaseName("  UC-01: Pedidos!  ")).toBe("uc-01-pedidos");
    expect(fileBaseName("???")).toBe("diagrama");
  });
});
