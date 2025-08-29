import type { FastifyRequest, FastifyReply } from 'fastify';
import { getAuthenticatedUserFromRequest } from '../../utils/get-authenticated-user-from-request';

/**
 * Hook de verificação de role do usuário
 * CORREÇÃO: Usar os valores corretos do schema: 'Student' e 'manager'
 */
export function checkUserRole(role: 'Student' | 'manager') {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    const user = getAuthenticatedUserFromRequest(request);

    if (user.role !== role) {
      return reply.status(401).send();
    }
  };
}