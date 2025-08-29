import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { db } from "../database/client.ts";
import { courses } from "../database/schema.ts";
import { checkRequestSJWT } from "./hookes/check-request-jwt.ts";
import { checkUserRole } from "./hookes/check-user-role.ts";

/**
 * ROTA DE CRIAÇÃO DE CURSOS - POST /courses
 * 
 * Funcionalidade:
 * - Cria novos cursos no sistema
 * - Requer autenticação JWT válida
 * - Apenas usuários com role 'manager' podem criar cursos
 * - Valida dados de entrada (título obrigatório, descrição opcional)
 * 
 * Segurança:
 * - Hook checkRequestSJWT: Verifica token JWT
 * - Hook checkUserRole('manager'): Restringe acesso apenas a managers
 * 
 * Fluxo:
 * 1. Valida token JWT (usuário autenticado)
 * 2. Verifica se usuário tem role 'manager'
 * 3. Valida dados de entrada (título único)
 * 4. Insere curso no banco de dados
 * 5. Retorna ID do curso criado
 */
export const createCourseRoute: FastifyPluginAsyncZod = async (server) => {
  server.post(
    "/courses",
    {
      // Hooks de segurança: autenticação + autorização
      preHandler: [
        checkRequestSJWT,        // ✅ Verifica se usuário está autenticado
        checkUserRole('manager'), // ✅ Verifica se usuário tem permissão de manager
      ],

      schema: {
        tags: ["Cursos"],
        summary: "Criar novo curso",
        description: "Cria um novo curso no sistema. Apenas usuários com role 'manager' podem executar esta ação.",
        
        // Validação do corpo da requisição
        body: z.object({
          title: z.string()
            .min(1, "Título é obrigatório")
            .max(100, "Título deve ter no máximo 100 caracteres"),
          description: z.string()
            .max(500, "Descrição deve ter no máximo 500 caracteres")
            .optional(),
        }),

        // Respostas possíveis
        response: {
          201: z.object({
            courseId: z.string().uuid().describe("ID único do curso criado"),
          }),
          400: z.object({
            message: z.string().describe("Mensagem de erro de validação"),
          }),
          401: z.object({
            message: z.string().describe("Usuário não autenticado ou sem permissão"),
          }),
          500: z.object({
            message: z.string().describe("Erro interno do servidor"),
          }),
        },
      },
    },

    async (request, reply) => {
      const { title, description } = request.body;

      try {
        // PASSO 1: Insere o novo curso no banco de dados
        const result = await db
          .insert(courses)
          .values({
            title: title,
            description: description || null, // Se não informado, usa null
          })
          .returning({ id: courses.id });

        // PASSO 2: Retorna o ID do curso criado
        return reply.status(201).send({
          courseId: result[0].id,
        });

      } catch (error) {
        // PASSO 3: Tratamento de erros específicos
        if (error instanceof Error && error.message.includes('unique constraint')) {
          return reply.status(400).send({
            message: "Já existe um curso com este título. Títulos devem ser únicos.",
          });
        }

        // PASSO 4: Erro genérico do servidor
        console.error('Erro ao criar curso:', error);
        return reply.status(500).send({
          message: "Erro interno do servidor ao criar curso",
        });
      }
    }
  );
};
