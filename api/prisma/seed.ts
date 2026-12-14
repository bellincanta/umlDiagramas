import "dotenv/config";
import bcrypt from "bcryptjs";
import { UserRepository } from "../src/models/repositories/user.repository.js";

// Cria (ou atualiza a senha de) um usuário a partir das variáveis SEED_USER_*.
// Uso: `npm run seed` com DATABASE_URL apontando para o banco desejado.
const name = process.env["SEED_USER_NAME"] ?? "Administrador";
const email = process.env["SEED_USER_EMAIL"]?.trim().toLowerCase();
const password = process.env["SEED_USER_PASSWORD"];

if (!email || !password) {
  console.error("Defina SEED_USER_EMAIL e SEED_USER_PASSWORD no .env antes de rodar o seed.");
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 10);
const user = await new UserRepository().upsert(name, email, passwordHash);
console.log(`Usuário pronto: ${user.email}`);
