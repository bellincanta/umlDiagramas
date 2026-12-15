import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { HomePage } from "../../src/pages/HomePage";

vi.mock("../../src/api/diagrams", () => ({
  useDiagramsQuery: () => ({
    data: [
      { id: "1", title: "Pedidos", type: "USE_CASE" },
      { id: "2", title: "Biblioteca", type: "CLASS" },
      { id: "3", title: "Laboratório", type: "CLASS" },
    ],
  }),
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe("HomePage (menu de diagramas)", () => {
  it("não tem violações de acessibilidade", async () => {
    const { container } = renderPage();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("oferece um item de navegação com título por tipo de diagrama", () => {
    renderPage();
    const nav = screen.getByRole("navigation", { name: /tipos de diagrama/i });
    const links = within(nav).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual(["Diagramas de Casos de Uso", "Diagramas de Classes"]);
    expect(within(nav).getAllByRole("heading", { level: 2 })).toHaveLength(2);
    expect(links[1]).toHaveAttribute("href", "/class-diagrams");
  });

  it("anuncia a descrição e quantos diagramas o aluno já tem junto com o link", () => {
    renderPage();
    const classLink = screen.getByRole("link", { name: "Diagramas de Classes" });
    expect(classLink).toHaveAccessibleDescription(/atributos e métodos.*Você tem 2 diagramas deste tipo\./);
  });

  it("leva o foco ao título da página", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });
});
