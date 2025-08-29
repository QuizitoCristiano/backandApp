import fastify from "fastify";

declare module 'fastify' {
  export interface FastifyRequest {
    user?: {
      sub: string;
      role: 'Student' | 'manager'; // CORREÇÃO: Usar os valores corretos do schema
    };
  }
}