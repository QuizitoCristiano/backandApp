import { faker } from "@faker-js/faker";
import { users } from "../database/schema.ts";
import { db } from "../database/client.ts";
import { hash } from "argon2";
import { randomUUID } from "node:crypto";

export async function makeUser() {
  const passwordBeforeHash = randomUUID();

  const result = await db.insert(users).values({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    password: await hash(passwordBeforeHash),
    role: "Student"
  }).returning();

  return {
    user: result[0],
    passwordBeforeHash,
  };
}


