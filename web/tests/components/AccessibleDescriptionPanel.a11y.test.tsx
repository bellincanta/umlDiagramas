import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { AccessibleDescriptionPanel } from "../../src/components/AccessibleDescriptionPanel";

const useAccessibleTextQuery = vi.fn();

vi.mock("../../src/api/render", () => ({
  useAccessibleTextQuery: (diagramId: string) => useAccessibleTextQuery(diagramId),
}));

describe("AccessibleDescriptionPanel", () => {
  it("não tem violações de acessibilidade", async () => {
    useAccessibleTextQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        title: "Sistema de Pedidos",
        actors: ["Cliente"],
        useCases: ["Realizar Pedido", "Validar Login"],
        relationships: ['Associação: o ator "Cliente" está associado ao caso de uso "Realizar Pedido".'],
        plainText: "...",
      },
    });

    const { container } = render(<AccessibleDescriptionPanel diagramId="d1" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("organiza o conteúdo em headings e listas ordenadas, na ordem título -> atores -> casos de uso -> relacionamentos", () => {
    useAccessibleTextQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        title: "Sistema de Pedidos",
        actors: ["Cliente"],
        useCases: ["Realizar Pedido"],
        relationships: ["Associação: ..."],
        plainText: "...",
      },
    });

    render(<AccessibleDescriptionPanel diagramId="d1" />);

    const headings = screen.getAllByRole("heading").map((heading) => heading.textContent);
    expect(headings[0]).toMatch(/sistema de pedidos/i);
    expect(headings[1]).toMatch(/atores/i);
    expect(headings[2]).toMatch(/casos de uso/i);
    expect(headings[3]).toMatch(/relacionamentos/i);

    const lists = screen.getAllByRole("list");
    expect(lists).toHaveLength(3);
  });

  it("mostra mensagens de lista vazia quando o diagrama não tem elementos", () => {
    useAccessibleTextQuery.mockReturnValue({
      isLoading: false,
      isError: false,
      data: { title: "Vazio", actors: [], useCases: [], relationships: [], plainText: "..." },
    });

    render(<AccessibleDescriptionPanel diagramId="d1" />);

    expect(screen.getByText("Nenhum ator cadastrado.")).toBeInTheDocument();
    expect(screen.getByText("Nenhum caso de uso cadastrado.")).toBeInTheDocument();
    expect(screen.getByText("Nenhum relacionamento cadastrado.")).toBeInTheDocument();
  });

  it("mostra um erro acessível quando a busca falha", () => {
    useAccessibleTextQuery.mockReturnValue({ isLoading: false, isError: true, data: undefined });

    render(<AccessibleDescriptionPanel diagramId="d1" />);

    expect(screen.getByRole("alert")).toHaveTextContent(/não foi possível carregar/i);
  });
});

describe("AccessibleDescriptionPanel — diagrama de classes", () => {
  it("lista cada classe com título próprio, membros e relacionamentos", async () => {
    useAccessibleTextQuery.mockReturnValue({
      data: {
        type: "CLASS",
        title: "Loja",
        classes: [
          {
            name: "Pedido",
            summary: 'Classe "Pedido".',
            attributes: ["total: atributo privado do tipo double. Notação UML: - total : double"],
            operations: [],
          },
        ],
        relationships: ['Composição: "Pedido" (todo) é composto por "ItemPedido" (parte).'],
        plainText: "...",
      },
      isLoading: false,
      isError: false,
    });

    const { container } = render(<AccessibleDescriptionPanel diagramId="d1" />);

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Diagrama de Classes: Loja");
    expect(screen.getByRole("heading", { level: 4 })).toHaveTextContent('Classe "Pedido".');
    expect(screen.getByRole("list", { name: /atributos \(1\)/i })).toHaveTextContent("- total : double");
    expect(screen.getByText("Nenhum método.")).toBeInTheDocument();
    expect(screen.getByText(/Composição:/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
