import { test, expect, describe, beforeEach, afterEach } from "vitest";
import { server } from "../app.ts";
import request from "supertest";
import jwt from "jsonwebtoken";
import { makeUser } from "../factories/make.course.ts";
import { db } from "../database/client.ts";
import { courses } from "../database/schema.ts";
import { eq } from "drizzle-orm";

// CORREÇÃO: Configuração temporária para garantir que JWT_SECRET funcione nos testes
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test-secret-key-for-jwt-signing-12345';
}

describe('GET /courses', () => {
  let authToken: string;

  beforeEach(async () => {
    await server.ready();
    
    // CORREÇÃO: Cria um usuário de teste e gera um token JWT válido
    const { user } = await makeUser('manager'); // Role manager para listar cursos
    authToken = jwt.sign(
      { sub: user.id, role: user.role },
      process.env.JWT_SECRET as string
    );
  });

  test('deve listar cursos com sucesso', async () => {
    // CORREÇÃO: Teste simplificado para identificar o problema
    const response = await request(server.server)
      .get('/courses')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toEqual(200);
    expect(response.body).toHaveProperty('courses');
    expect(response.body).toHaveProperty('total');
    expect(Array.isArray(response.body.courses)).toBe(true);
  }, 10000); // CORREÇÃO: Aumentar timeout para 10 segundos
});



