import { test, expect, describe, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { server } from '../app.ts';
import { faker } from '@faker-js/faker';
import jwt from 'jsonwebtoken';
import { makeUser } from '../factories/make.course.ts';

// CORREÇÃO: Configuração temporária para garantir que JWT_SECRET funcione nos testes
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'test-secret-key-for-jwt-signing-12345';
}

describe('POST /courses', () => {
  let authToken: string;

  beforeEach(async () => {
    await server.ready();
    
    // CORREÇÃO: Cria um usuário de teste e gera um token JWT válido
    const { user } = await makeUser('manager'); // Role manager para criar cursos
    authToken = jwt.sign(
      { sub: user.id, role: user.role },
      process.env.JWT_SECRET as string
    );
  });

  test('deve criar um curso com sucesso', async () => {
    const response = await request(server.server)
      .post('/courses')
      .set('Content-Type', 'application/json')
      .set('Authorization', `Bearer ${authToken}`) // CORREÇÃO: Adiciona autenticação
      .send({ title: faker.lorem.words(4) });

    expect(response.status).toEqual(201);
    expect(response.body).toEqual({
      courseId: expect.any(String),
    });
  });
});