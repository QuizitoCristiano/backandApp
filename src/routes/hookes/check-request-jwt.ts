import type { FastifyRequest, FastifyReply } from 'fastify';
import jwt from 'jsonwebtoken';

type JWTPayload = {
  sub: string;
  role: 'Student' | 'manager'; // CORREÇÃO: Usar os valores corretos do schema
};

/**
 * Hook de autenticação JWT
 * Verifica se o token está presente e é válido
 * CORREÇÃO: Aceita formato "Bearer <token>" no header Authorization
 */
export async function checkRequestSJWT(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    return reply.status(401).send();
  }

  // CORREÇÃO: Extrair token do formato "Bearer <token>"
  const token = authHeader.replace('Bearer ', '');

  if (!token) {
    return reply.status(401).send();
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET Must be set.');
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET) as JWTPayload;

    // CORREÇÃO: Atribuir o payload ao request para uso posterior
    request.user = payload;

    console.log(payload);
  } catch {
    return reply.status(401).send();
  }
}