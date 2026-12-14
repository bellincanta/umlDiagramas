import { EmailAlreadyInUseError } from "../../domain/errors/domain-errors.js";
import { prisma } from "../prisma/client.js";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}

export class UserRepository {
  async findByEmail(email: string): Promise<UserRecord | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<UserRecord | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async create(name: string, email: string, passwordHash: string): Promise<UserRecord> {
    try {
      return await prisma.user.create({ data: { name, email, passwordHash } });
    } catch (err) {
      // P2002 = violação do índice único de e-mail (dois cadastros simultâneos).
      if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
        throw new EmailAlreadyInUseError();
      }
      throw err;
    }
  }

  async upsert(name: string, email: string, passwordHash: string): Promise<UserRecord> {
    return prisma.user.upsert({
      where: { email },
      create: { name, email, passwordHash },
      update: { name, passwordHash },
    });
  }
}
