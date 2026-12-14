import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../../src/api/http";
import { LoginPage } from "../../src/pages/LoginPage";

const login = vi.fn();

vi.mock("../../src/auth/AuthContext", () => ({
  useAuth: () => ({ login, isAuthenticated: false }),
}));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Página inicial</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  it("não tem violações de acessibilidade", async () => {
    const { container } = renderPage();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("envia as credenciais e redireciona para a página inicial", async () => {
    login.mockResolvedValueOnce(undefined);
    renderPage();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/e-mail/i), "ana@exemplo.com");
    await user.type(screen.getByLabelText(/senha/i), "123456");
    await user.click(screen.getByRole("button", { name: /entrar/i }));

    expect(login).toHaveBeenCalledWith("ana@exemplo.com", "123456");
    expect(await screen.findByText("Página inicial")).toBeInTheDocument();
  });

  it("exibe a mensagem da API quando as credenciais são inválidas", async () => {
    login.mockRejectedValueOnce(new ApiError(401, [{ message: "E-mail ou senha inválidos." }]));
    renderPage();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/e-mail/i), "ana@exemplo.com");
    await user.type(screen.getByLabelText(/senha/i), "errada");
    await user.click(screen.getByRole("button", { name: /entrar/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha inválidos.");
  });
});
