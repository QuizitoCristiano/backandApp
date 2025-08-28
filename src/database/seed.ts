import "dotenv/config";

import { db } from "./client.ts"; // Conexão com o banco de dados
import { courses, enrollments, users } from "./schema.ts"; // Tabelas do banco (Drizzle)
import { eq, inArray } from "drizzle-orm";
import { fakerPT_BR as faker } from "@faker-js/faker"; // Biblioteca para gerar dados falsos realistas
import { hash } from "argon2"; // Biblioteca para hashear senhas


async function Seed() {

  const passwordHash = await hash('123456');

  // Cesar.Silva1@live.com
  // Silas78@bol.com.br
  // Frederico_Moraes@gmail.com

  // 👤 Criando alguns usuários (inclui um usuário fixo para testes)
  const fixedUser = {
    name: "Usuário de Teste",
    email: "Frederico_Moraes@gmail.com",
    role: 'Student' as const,
    password: passwordHash,
  };

  const randomUser1 = {
    name: faker.person.fullName(),
    email: faker.internet.email(),
    role: 'Student' as const,
    password: passwordHash,
  };

  const randomUser2 = {
    name: faker.person.fullName(),
    email: faker.internet.email(),
    role: 'Student' as const,
    password: passwordHash,
  };

  await db
    .insert(users)
    .values([fixedUser, randomUser1, randomUser2])
    .onConflictDoNothing({ target: users.email });

  // Buscar os três usuários por e-mail para obter os IDs (funciona mesmo se já existirem)
  const usersFound = await db
    .select()
    .from(users)
    .where(inArray(users.email, [fixedUser.email, randomUser1.email, randomUser2.email]));

  // Garante ordem previsível: fixedUser primeiro
  const usersInsert = [fixedUser.email, randomUser1.email, randomUser2.email]
    .map((email) => usersFound.find((u) => u.email === email)!)
    .filter(Boolean);

  // 📚 Criando alguns cursos falsos
  const course1 = { title: faker.lorem.words(4) };
  const course2 = { title: faker.lorem.words(4) };

  await db
    .insert(courses)
    .values([course1, course2])
    .onConflictDoNothing({ target: courses.title });

  const coursesFound = await db
    .select()
    .from(courses)
    .where(inArray(courses.title, [course1.title, course2.title]));

  // Garante dois cursos para as matrículas
  const coursesInsert = [course1.title, course2.title]
    .map((title) => coursesFound.find((c) => c.title === title)!)
    .filter(Boolean);

  // 📝 Criando matrículas (enrollments = relação entre user e course)
  if (coursesInsert.length >= 2 && usersInsert.length >= 3) {
    await db
      .insert(enrollments)
      .values([
        { courseId: coursesInsert[0].id, userId: usersInsert[0].id },
        { courseId: coursesInsert[0].id, userId: usersInsert[1].id },
        { courseId: coursesInsert[1].id, userId: usersInsert[2].id },
      ])
      .onConflictDoNothing({ target: [enrollments.userId, enrollments.courseId] });
  }

  console.log("✅ Seed finalizado com sucesso!");
}

// 🚀 Executa a função Seed e finaliza o processo
Seed()
  .then(() => {
    console.log("Concluído.");
    process.exit(0); // Encerra o script com sucesso
  })
  .catch((err) => {
    console.error("Erro ao rodar seed:", err); // Mostra erro se algo falhar
    process.exit(1); // Encerra o script com erro
  });
