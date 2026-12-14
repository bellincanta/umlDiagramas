import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "../../src/api/http";
import { RegisterPage } from "../../src/pages/RegisterPage";

const register = vi.fn();

vi.mock("../../src/auth/AuthContext", () => ({
  useAuth: () => ({ register, isAuthenticated: false }),
}));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<p>Página inicial</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fillForm(confirmation = "senha-segura") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^nome/i), "Bruno");
  await user.type(screen.getByLabelText(/e-mail/i), "bruno@exemplo.com");
  await user.type(screen.getByLabelText(/^senha/i), "senha-segura");
  await user.type(screen.getByLabelText(/confirmar senha/i), confirmation);
  await user.click(screen.getByRole("button", { name: /criar conta/i }));
}

describe("RegisterPage", () => {
  beforeEach(() => register.mockReset());

  it("não tem violações de acessibilidade", async () => {
    const { container } = renderPage();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("associa a dica de tamanho mínimo ao campo de senha", () => {
    renderPage();
    expect(screen.getByLabelText(/^senha/i)).toHaveAccessibleDescription(/mínimo de 8 caracteres/i);
  });

  it("cadastra e redireciona para a página inicial", async () => {
    register.mockResolvedValueOnce(undefined);
    renderPage();

    await fillForm();

    expect(register).toHaveBeenCalledWith("Bruno", "bruno@exemplo.com", "senha-segura");
    expect(await screen.findByText("Página inicial")).toBeInTheDocument();
  });

  it("não envia quando as senhas não conferem", async () => {
    renderPage();

    await fillForm("outra-senha");

    expect(register).not.toHaveBeenCalled();
    expect(await screen.findByRole("alert")).toHaveTextContent(/as senhas não conferem/i);
  });

  it("exibe a mensagem da API quando o e-mail já está em uso", async () => {
    register.mockRejectedValueOnce(new ApiError(409, [{ message: "Já existe uma conta com este e-mail." }]));
    renderPage();

    await fillForm();

    expect(await screen.findByRole("alert")).toHaveTextContent("Já existe uma conta com este e-mail.");
  });
});
