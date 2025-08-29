// Frederico_Moraes@gmail.com
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { verify } from "argon2";
import jwt from 'jsonwebtoken';
import { db } from "../database/client.ts";
import { users } from "../database/schema.ts";

/**
 * ROTA DE LOGIN - POST /sessions
 * 
 * Funcionalidade:
 * - Autentica usuários com email e senha
 * - Verifica credenciais usando Argon2 (hash seguro)
 * - Gera token JWT para sessão autenticada
 * - Retorna token para uso em rotas protegidas
 * 
 * Fluxo:
 * 1. Recebe email e senha
 * 2. Busca usuário no banco pelo email
 * 3. Verifica se usuário existe
 * 4. Valida senha com Argon2
 * 5. Gera JWT com ID e role do usuário
 * 6. Retorna token de autenticação
 */
export const loginRoute: FastifyPluginAsyncZod = async (server) => {
  server.post(
    "/sessions",
    {
      schema: {
        tags: ["auth"],
        summary: "Login de usuário",
        description: "Autentica usuário com email e senha, retornando token JWT para acesso às rotas protegidas",
        body: z.object({
          email: z.string().email("Email deve ser válido"),
          password: z.string().min(1, "Senha é obrigatória"),
        }),

        response: {
          200: z.object({ 
            token: z.string().describe("Token JWT para autenticação") 
          }),
          400: z.object({ 
            message: z.string().describe("Mensagem de erro") 
          }),
        }
      },
    },
    async (request, reply) => {
      const { email, password } = request.body;

      // PASSO 1: Busca usuário no banco de dados pelo email
      const result = await db
        .select()
        .from(users)
        .where(eq(users.email, email));

      // PASSO 2: Verifica se o usuário existe
      if (result.length === 0) {
        return reply.status(400).send({ 
          message: "Usuário não encontrado" 
        });
      }

      const user = result[0];

      // PASSO 3: Verifica se a senha está correta usando Argon2
      const doesPasswordsMatch = await verify(user.password, password);
      if (!doesPasswordsMatch) {
        return reply.status(400).send({ 
          message: "Credenciais inválidas" 
        });
      }

      // PASSO 4: Verifica se a variável de ambiente JWT_SECRET está definida
      if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET deve estar configurada no ambiente');
      }
      
      // PASSO 5: Gera o token JWT com o ID e role do usuário
      const token = jwt.sign(
        { 
          sub: user.id,    // ID do usuário (subject)
          role: user.role  // Role do usuário (Student/manager)
        }, 
        process.env.JWT_SECRET,
        { 
          expiresIn: '24h' // Token expira em 24 horas
        }
      );

      // PASSO 6: Retorna o token de autenticação
      return reply.status(200).send({
        token: token
      });
    }
  );
};
