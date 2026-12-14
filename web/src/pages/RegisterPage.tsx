import { useId, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, type Location } from "react-router-dom";
import { ApiError } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { AuthFooter } from "../components/AuthFooter";

const MIN_PASSWORD_LENGTH = 8;

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location } | null)?.from?.pathname ?? "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const passwordHintId = useId();
  const confirmationId = useId();

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password !== passwordConfirmation) {
      setError("As senhas não conferem.");
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && (err.status === 400 || err.status === 409)
          ? err.message
          : "Não foi possível criar a conta. Tente novamente.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <main id="main-content" className="login-page">
        <h1>Criar conta no blindUML</h1>

        <form onSubmit={handleSubmit}>
          <label htmlFor={nameId}>Nome</label>
          <input
            id={nameId}
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label htmlFor={emailId}>E-mail</label>
          <input
            id={emailId}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor={passwordId}>Senha</label>
          <input
            id={passwordId}
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            aria-describedby={passwordHintId}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <p id={passwordHintId} className="field-hint">
            Mínimo de {MIN_PASSWORD_LENGTH} caracteres.
          </p>

          <label htmlFor={confirmationId}>Confirmar senha</label>
          <input
            id={confirmationId}
            type="password"
            autoComplete="new-password"
            value={passwordConfirmation}
            onChange={(event) => setPasswordConfirmation(event.target.value)}
            required
          />

          {error && <p role="alert">{error}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? "Criando conta..." : "Criar conta"}
          </button>
        </form>

        <p>
          Já tem conta? <Link to="/login" state={location.state}>Entrar</Link>
        </p>
      </main>
      <AuthFooter />
    </>
  );
}
