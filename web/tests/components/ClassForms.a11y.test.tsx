import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LiveAnnouncerProvider } from "../../src/accessibility/LiveAnnouncerContext";
import type { ClassDiagramDetail } from "../../src/api/types";
import { AttributeForm } from "../../src/components/AttributeForm";
import { ClassForm } from "../../src/components/ClassForm";
import { ClassRelationshipForm } from "../../src/components/ClassRelationshipForm";

const createClass = vi.fn();
const createAttribute = vi.fn();
const createRelationship = vi.fn();

vi.mock("../../src/api/classes", () => ({
  useCreateClassMutation: () => ({ mutateAsync: createClass, isPending: false }),
  useCreateAttributeMutation: () => ({ mutateAsync: createAttribute, isPending: false }),
  useCreateClassRelationshipMutation: () => ({ mutateAsync: createRelationship, isPending: false }),
}));

const diagram: ClassDiagramDetail = {
  type: "CLASS",
  id: "d1",
  title: "Loja",
  classes: [
    { id: "pedido", name: "Pedido", isAbstract: false, attributes: [], operations: [] },
    { id: "item", name: "ItemPedido", isAbstract: false, attributes: [], operations: [] },
  ],
  relationships: [],
};

function withAnnouncer(ui: React.ReactElement) {
  return render(<LiveAnnouncerProvider>{ui}</LiveAnnouncerProvider>);
}

beforeEach(() => {
  createClass.mockReset();
  createAttribute.mockReset();
  createRelationship.mockReset();
});

describe("ClassForm", () => {
  it("não tem violações de acessibilidade e explica a convenção de nome", async () => {
    const { container } = withAnnouncer(<ClassForm diagramId="d1" />);
    expect(await axe(container)).toHaveNoViolations();
    expect(screen.getByLabelText(/nome da classe/i)).toHaveAccessibleDescription(/PedidoExame/);
  });

  it("envia nome e se é abstrata", async () => {
    createClass.mockResolvedValueOnce({ id: "c", name: "Pessoa", isAbstract: true });
    withAnnouncer(<ClassForm diagramId="d1" />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/nome da classe/i), "Pessoa");
    await user.click(screen.getByLabelText(/classe abstrata/i));
    await user.click(screen.getByRole("button", { name: /adicionar classe/i }));

    expect(createClass).toHaveBeenCalledWith({ name: "Pessoa", isAbstract: true });
    expect(screen.getByLabelText(/nome da classe/i)).toHaveValue("");
  });

  it("mostra o erro da API em um alerta", async () => {
    const { ApiError } = await import("../../src/api/http");
    createClass.mockRejectedValueOnce(new ApiError(422, [{ message: 'Já existe uma classe chamada "Pessoa".' }]));
    withAnnouncer(<ClassForm diagramId="d1" />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/nome da classe/i), "Pessoa");
    await user.click(screen.getByRole("button", { name: /adicionar classe/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Já existe uma classe");
  });
});

describe("AttributeForm", () => {
  it("não tem violações de acessibilidade", async () => {
    const { container } = withAnnouncer(<AttributeForm diagramId="d1" classes={diagram.classes} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("usa visibilidade privada por padrão e mantém a classe escolhida após salvar", async () => {
    createAttribute.mockResolvedValueOnce({ id: "a", visibility: "PRIVATE", name: "total", type: "double" });
    withAnnouncer(<AttributeForm diagramId="d1" classes={diagram.classes} />);
    const user = userEvent.setup();

    expect(screen.getByLabelText(/visibilidade/i)).toHaveDisplayValue(/privado/i);
    await user.selectOptions(screen.getByLabelText(/^classe$/i), "Pedido");
    await user.type(screen.getByLabelText(/nome do atributo/i), "total");
    await user.type(screen.getByLabelText(/tipo do atributo/i), "double");
    await user.click(screen.getByRole("button", { name: /adicionar atributo/i }));

    expect(createAttribute).toHaveBeenCalledWith({ classId: "pedido", visibility: "PRIVATE", name: "total", type: "double" });
    expect(screen.getByLabelText(/^classe$/i)).toHaveValue("pedido");
    expect(screen.getByLabelText(/nome do atributo/i)).toHaveValue("");
  });

  it("orienta a cadastrar uma classe quando não há nenhuma", () => {
    withAnnouncer(<AttributeForm diagramId="d1" classes={[]} />);
    expect(screen.getByText(/cadastre uma classe antes/i)).toBeInTheDocument();
  });
});

describe("ClassRelationshipForm", () => {
  it("não tem violações de acessibilidade", async () => {
    const { container } = withAnnouncer(<ClassRelationshipForm diagramId="d1" diagram={diagram} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("troca os rótulos das classes conforme o tipo de relacionamento", async () => {
    withAnnouncer(<ClassRelationshipForm diagramId="d1" diagram={diagram} />);
    const user = userEvent.setup();

    await user.selectOptions(screen.getByLabelText(/tipo de relacionamento/i), "COMPOSITION");
    expect(screen.getByLabelText("Classe todo")).toBeInTheDocument();
    expect(screen.getByLabelText("Classe parte")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/tipo de relacionamento/i), "GENERALIZATION");
    expect(screen.getByLabelText(/^subclasse/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^superclasse/i)).toBeInTheDocument();
    // Generalização não tem nome nem multiplicidade.
    expect(screen.queryByLabelText(/multiplicidade/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/nome do relacionamento/i)).not.toBeInTheDocument();
  });

  it("envia composição com multiplicidades, inclusive digitada", async () => {
    createRelationship.mockResolvedValueOnce({});
    withAnnouncer(<ClassRelationshipForm diagramId="d1" diagram={diagram} />);
    const user = userEvent.setup();

    await user.selectOptions(screen.getByLabelText(/tipo de relacionamento/i), "COMPOSITION");
    await user.selectOptions(screen.getByLabelText("Classe todo"), "Pedido");
    await user.selectOptions(screen.getByLabelText("Classe parte"), "ItemPedido");
    expect(screen.getByLabelText(/multiplicidade do lado de pedido \(todo\)/i)).toHaveAccessibleDescription(/use 1 ou 0\.\.1/);

    await user.selectOptions(screen.getByLabelText(/multiplicidade do lado de pedido \(todo\)/i), "1");
    await user.selectOptions(screen.getByLabelText(/multiplicidade do lado de itempedido \(parte\)$/i), "__other__");
    await user.type(screen.getByLabelText(/valor digitado/i), "2..7");
    await user.click(screen.getByRole("button", { name: /adicionar relacionamento/i }));

    expect(createRelationship).toHaveBeenCalledWith({
      type: "COMPOSITION",
      sourceId: "pedido",
      targetId: "item",
      name: undefined,
      sourceMultiplicity: "1",
      targetMultiplicity: "2..7",
      navigability: undefined,
    });
  });
});
