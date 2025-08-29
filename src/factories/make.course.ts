import { faker } from "@faker-js/faker";
import { users } from "../database/schema.ts";
import { db } from "../database/client.ts";
import { hash } from "argon2";
import { randomUUID } from "node:crypto";

/**
 * Factory para criar usuários de teste
 * @param role - Role do usuário (Student ou manager). Se não informado, usa o padrão do schema
 * @returns Objeto com usuário criado e senha em texto plano (para testes)
 */
export async function makeUser(role?: 'Student' | 'manager') {
  const passwordBeforeHash = randomUUID();

  const result = await db.insert(users).values({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    password: await hash(passwordBeforeHash),
    role: role || "Student", // Usa o padrão do schema se não informado
  }).returning();

  return {
    user: result[0],
    passwordBeforeHash,
  };
}

