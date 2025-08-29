import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { db } from "../database/client.ts";
import { courses } from "../database/schema.ts";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { checkRequestSJWT } from "./hookes/check-request-jwt.ts";

/**
 * ROTA DE BUSCA DE CURSO POR ID - GET /courses/:id
 * 
 * Funcionalidade:
 * - Busca um curso específico pelo seu ID único
 * - Requer autenticação JWT válida
 * - Retorna dados completos do curso (id, título, descrição)
 * - Valida se o ID é um UUID válido
 * 
 * Segurança:
 * - Hook checkRequestSJWT: Verifica token JWT (usuário autenticado)
 * - Qualquer usuário autenticado pode buscar cursos
 * 
 * Fluxo:
 * 1. Valida token JWT (usuário autenticado)
 * 2. Valida se o ID é um UUID válido
 * 3. Busca curso no banco de dados
 * 4. Retorna dados do curso ou erro 404 se não encontrado
 * 
 * Casos de uso:
 * - Visualizar detalhes de um curso específico
 * - Verificar se um curso existe
 * - Obter informações para edição ou exibição
 */
export const getCourseByIdRoute: FastifyPluginAsyncZod = async (server) => {
  server.get(
    "/courses/:id",
    {
      // Hook de segurança: apenas autenticação (sem restrição de role)
      preHandler: [
        checkRequestSJWT, // ✅ Verifica se usuário está autenticado
      ],

      schema: {
        tags: ["Cursos"],
        summary: "Buscar curso por ID",
        description: "Busca um curso específico pelo seu ID único. Requer autenticação JWT.",
        
        // Validação dos parâmetros da URL
        params: z.object({
          id: z.string()
            .uuid("ID deve ser um UUID válido")
            .describe("ID único do curso"),
        }),

        // Respostas possíveis
        response: {
          200: z.object({
            course: z.object({
              id: z.uuid().describe("ID único do curso"),
              title: z.string().describe("Título do curso"),
              description: z.string().nullable().describe("Descrição do curso (pode ser null)"),
            }),
          }),
          400: z.object({
            message: z.string().describe("ID inválido ou erro de validação"),
          }),
          404: z.object({
            message: z.string().describe("Curso não encontrado"),
          }),
          500: z.object({
            message: z.string().describe("Erro interno do servidor"),
          }),
        },
      },
    },

    async (request, reply) => {
      const courseId = request.params.id;

      try {
        // PASSO 1: Busca o curso no banco de dados pelo ID
        const requestCourses = await db
          .select()
          .from(courses)
          .where(eq(courses.id, courseId));

        // PASSO 2: Verifica se o curso foi encontrado
        if (requestCourses.length > 0) {
          const course = requestCourses[0];
          
          // PASSO 3: Retorna os dados do curso encontrado
          return reply.status(200).send({ 
            course: {
              id: course.id,
              title: course.title,
              description: course.description,
            }
          });
        }

        // PASSO 4: Curso não encontrado
        return reply.status(404).send({ 
          message: "Curso não encontrado" 
        });

      } catch (error) {
        // PASSO 5: Tratamento de erros inesperados
        console.error('Erro ao buscar curso por ID:', error);
        return reply.status(500).send({ 
          message: "Erro interno do servidor ao buscar curso" 
        });
      }
    }
  );
};
