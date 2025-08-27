import "dotenv/config";

import { db } from "./client.ts"; // Conexão com o banco de dados
import { courses, enrollments, users } from "./schema.ts"; // Tabelas do banco (Drizzle)
import { fakerPT_BR as faker } from "@faker-js/faker"; // Biblioteca para gerar dados falsos realistas

async function Seed() {
  // 👤 Criando alguns usuários falsos
  const usersInsert = await db
    .insert(users) // Diz que vai inserir na tabela "users"
    .values([
      { name: faker.person.fullName(), email: faker.internet.email() }, // Usuário 1
      { name: faker.person.fullName(), email: faker.internet.email() }, // Usuário 2
      { name: faker.person.fullName(), email: faker.internet.email() }, // Usuário 3
    ])
    .returning(); // Retorna os usuários criados (com ID gerado no banco)

  // 📚 Criando alguns cursos falsos
  const coursesInsert = await db
    .insert(courses) // Insere na tabela "courses"
    .values([
      { title: faker.lorem.words(4) }, // Curso 1
      { title: faker.lorem.words(4) }, // Curso 2
    ])
    .returning(); // Retorna os cursos criados (com ID)

  // 📝 Criando matrículas (enrollments = relação entre user e course)
  await db.insert(enrollments).values([
    { courseId: coursesInsert[0].id, userId: usersInsert[0].id }, // Usuário 1 no Curso 1
    { courseId: coursesInsert[0].id, userId: usersInsert[1].id }, // Usuário 2 no Curso 1
    { courseId: coursesInsert[1].id, userId: usersInsert[2].id }, // Usuário 3 no Curso 2
  ]);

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
