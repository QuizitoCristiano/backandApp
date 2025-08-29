import { test, expect, describe, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { server } from '../app.ts';
import { makeUser } from '../factories/make.course.ts';
import { db } from '../database/client.ts';
import { users } from '../database/schema.ts';
import { eq } from 'drizzle-orm';

describe('POST /sessions', () => {
  let testUser: any;
  let passwordBeforeHash: string;

  beforeEach(async () => {
    await server.ready();
    const result = await makeUser();
    testUser = result.user;
    passwordBeforeHash = result.passwordBeforeHash;
  });

  afterEach(async () => {
    if (testUser?.id) {
      await db.delete(users).where(eq(users.id, testUser.id));
    }
  });

  test('deve fazer login com sucesso com credenciais válidas', async () => {
    const response = await request(server.server)
      .post('/sessions')
      .set('Content-Type', 'application/json')
      .send({
        email: testUser.email,
        password: passwordBeforeHash,
      });

    expect(response.status).toBe(200);
    // CORREÇÃO: A rota retorna apenas o token, não message + userId
    expect(response.body).toHaveProperty('token');
    expect(typeof response.body.token).toBe('string');
  });

  test('deve retornar 400 quando usuário não é encontrado', async () => {
    const response = await request(server.server)
      .post('/sessions')
      .set('Content-Type', 'application/json')
      .send({
        email: 'usuario.inexistente@email.com',
        password: 'senha123',
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Usuário não encontrado"
    });
  });

  test('deve retornar 400 quando a senha está incorreta', async () => {
    const response = await request(server.server)
      .post('/sessions')
      .set('Content-Type', 'application/json')
      .send({
        email: testUser.email,
        password: 'senha_incorreta',
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "Credenciais inválidas"
    });
  });
});