import { test, expect, describe, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { server } from "../app.ts";
import { mockCourse } from "../factories/moke-course.ts";
import { db } from "../database/client.ts";
import { courses } from "../database/schema.ts";
import { eq } from "drizzle-orm";

describe('GET /courses/:id', () => {
  let testCourse: any;

  beforeEach(async () => {
    await server.ready();
    // Criar um curso de teste antes de cada teste
    testCourse = await mockCourse("Curso de Teste");
  });

  afterEach(async () => {
    // Limpar o curso de teste após cada teste
    if (testCourse?.id) {
      await db.delete(courses).where(eq(courses.id, testCourse.id));
    }
  });

  test('deve retornar 200 e os dados do curso quando o ID é válido', async () => {
    const response = await request(server.server)
      .get(`/courses/${testCourse.id}`);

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
      .get(`/courses/${fakeId}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: "Curso não encontrado"
    });
  });

  test('deve retornar 400 quando o ID não é um UUID válido', async () => {
    const invalidId = "id-invalido";
    
    const response = await request(server.server)
      .get(`/courses/${invalidId}`);

    expect(response.status).toBe(400);
  });

  test('deve validar a estrutura da resposta de sucesso', async () => {
    const response = await request(server.server)
      .get(`/courses/${testCourse.id}`);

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
    // Criar um curso com descrição
    const courseWithDescription = await mockCourse("Curso com Descrição");
    await db.update(courses)
      .set({ description: "Esta é uma descrição de teste" })
      .where(eq(courses.id, courseWithDescription.id));

    const response = await request(server.server)
      .get(`/courses/${courseWithDescription.id}`);

    expect(response.status).toBe(200);
    expect(response.body.course.description).toBe("Esta é uma descrição de teste");

    // Limpar
    await db.delete(courses).where(eq(courses.id, courseWithDescription.id));
  });

  test('deve funcionar com curso que não tem descrição', async () => {
    // Criar um curso sem descrição
    const courseWithoutDescription = await mockCourse("Curso sem Descrição");
    await db.update(courses)
      .set({ description: null })
      .where(eq(courses.id, courseWithoutDescription.id));

    const response = await request(server.server)
      .get(`/courses/${courseWithoutDescription.id}`);

    expect(response.status).toBe(200);
    expect(response.body.course.description).toBeNull();

    // Limpar
    await db.delete(courses).where(eq(courses.id, courseWithoutDescription.id));
  });
});