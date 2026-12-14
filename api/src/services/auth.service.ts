import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { EmailAlreadyInUseError, InvalidCredentialsError, UnauthorizedError } from "../domain/errors/domain-errors.js";
import type { UserRecord } from "../models/repositories/user.repository.js";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
}

export interface LoginResult {
  accessToken: string;
  user: AuthenticatedUser;
}

export interface UserStore {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  create(name: string, email: string, passwordHash: string): Promise<UserRecord>;
}

export interface AuthConfig {
  jwtSecret: string;
  expiresIn: SignOptions["expiresIn"];
}

export function authConfigFromEnv(): AuthConfig {
  const jwtSecret = process.env["JWT_SECRET"];
  if (!jwtSecret) {
    throw new Error("JWT_SECRET não está definido nas variáveis de ambiente.");
  }
  return {
    jwtSecret,
    expiresIn: (process.env["JWT_EXPIRES_IN"] ?? "8h") as SignOptions["expiresIn"],
  };
}

export class AuthService {
  constructor(
    private readonly userRepository: UserStore,
    private readonly config: AuthConfig,
  ) {}

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.userRepository.findByEmail(email);
    // A mesma mensagem para "usuário inexistente" e "senha errada" evita
    // revelar quais e-mails estão cadastrados.
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new InvalidCredentialsError();
    }

    return this.issueToken(user);
  }

  async register(name: string, email: string, password: string): Promise<LoginResult> {
    if (await this.userRepository.findByEmail(email)) {
      throw new EmailAlreadyInUseError();
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.userRepository.create(name, email, passwordHash);
    return this.issueToken(user);
  }

  async verifyToken(token: string): Promise<AuthenticatedUser> {
    let userId: string | undefined;
    try {
      const payload = jwt.verify(token, this.config.jwtSecret);
      userId = typeof payload === "string" ? undefined : payload.sub;
    } catch {
      throw new UnauthorizedError("Sessão inválida ou expirada.");
    }

    const user = userId ? await this.userRepository.findById(userId) : null;
    if (!user) {
      throw new UnauthorizedError("Sessão inválida ou expirada.");
    }
    return toAuthenticatedUser(user);
  }

  private issueToken(user: UserRecord): LoginResult {
    const accessToken = jwt.sign({ sub: user.id }, this.config.jwtSecret, { expiresIn: this.config.expiresIn });
    return { accessToken, user: toAuthenticatedUser(user) };
  }
}

function toAuthenticatedUser(user: UserRecord): AuthenticatedUser {
  return { id: user.id, name: user.name, email: user.email };
}
