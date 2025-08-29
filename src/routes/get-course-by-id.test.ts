import { test, expect, describe, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { server } from "../app.ts";
import { mockCourse } from "../factories/moke-course.ts";
import { db } from "../database/client.ts";
import { courses } from "../database/schema.ts";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { getAuthenticatedUserFromRequest } from "../utils/get-authenticated-user-from-request.ts";
import { makeUser } from "../factories/make.course.ts";

// CORREÇÃO: Configuração temporária para garantir que JWT_SECRET funcione nos testes
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test-secret-key-for-jwt-signing-12345';
}

describe('GET /courses/:id', () => {
  let authToken: string;
  let testCourse: any;

  beforeEach(async () => {
    await server.ready();
    
    // CORREÇÃO: Cria um usuário de teste e gera um token JWT válido
    const { user } = await makeUser();
    authToken = jwt.sign(
      { sub: user.id, role: user.role },
      process.env.JWT_SECRET as string
    );

    // CORREÇÃO: Cria um curso de teste com título aleatório para evitar conflitos de chave única
    testCourse = await mockCourse();
  });

  afterEach(async () => {
    // Limpa o curso de teste após cada teste para manter isolamento
    if (testCourse?.id) {
      await db.delete(courses).where(eq(courses.id, testCourse.id));
    }
  });

  test('deve retornar 200 e os dados do curso quando o ID é válido', async () => {
    const response = await request(server.server)
      .get(`/courses/${testCourse.id}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      course: {
        id: testCourse.id,
        title: testCourse.title,
        description: testCourse.description,
      }
    });
  });

  test('deve retornar 404 quando o curso não é encontrado', async () => {
    const fakeId = "123e4567-e89b-12d3-a456-426614174000";

    const response = await request(server.server)
      .get(`/courses/${fakeId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: "Curso não encontrado"
    });
  });

  test('deve retornar 400 quando o ID não é um UUID válido', async () => {
    const invalidId = "id-invalido";

    const response = await request(server.server)
      .get(`/courses/${invalidId}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(400);
  });

  test('deve validar a estrutura da resposta de sucesso', async () => {
    const response = await request(server.server)
      .get(`/courses/${testCourse.id}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('course');
    expect(response.body.course).toHaveProperty('id');
    expect(response.body.course).toHaveProperty('title');
    expect(response.body.course).toHaveProperty('description');

    // Validar tipos dos campos
    expect(typeof response.body.course.id).toBe('string');
    expect(typeof response.body.course.title).toBe('string');
    expect(['string', 'object']).toContain(typeof response.body.course.description);
  });

  test('deve funcionar com curso que tem descrição', async () => {
    // CORREÇÃO: Usar título único para evitar conflito de chave única
    const courseWithDescription = await mockCourse();
    await db.update(courses)
      .set({ description: "Esta é uma descrição de teste" })
      .where(eq(courses.id, courseWithDescription.id));

    const response = await request(server.server)
      .get(`/courses/${courseWithDescription.id}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.course.description).toBe("Esta é uma descrição de teste");

    // Limpar
    await db.delete(courses).where(eq(courses.id, courseWithDescription.id));
  });

  test('deve funcionar com curso que não tem descrição', async () => {
    // CORREÇÃO: Usar título único para evitar conflito de chave única
    const courseWithoutDescription = await mockCourse();
    await db.update(courses)
      .set({ description: null })
      .where(eq(courses.id, courseWithoutDescription.id));

    const response = await request(server.server)
      .get(`/courses/${courseWithoutDescription.id}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.course.description).toBeNull();

    // Limpar
    await db.delete(courses).where(eq(courses.id, courseWithoutDescription.id));
  });
});