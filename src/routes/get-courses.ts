import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { db } from "../database/client.ts";
import { courses, enrollments } from "../database/schema.ts";
import { z } from "zod";
import { SQL, ilike, and, asc, count, eq } from "drizzle-orm";
import { checkRequestSJWT } from "./hookes/check-request-jwt.ts";
import { checkUserRole } from "./hookes/check-user-role.ts";

/**
 * ROTA DE LISTAGEM DE CURSOS - GET /courses
 * 
 * Funcionalidade:
 * - Lista todos os cursos disponíveis no sistema
 * - Suporta busca por título (filtro opcional)
 * - Implementa paginação (page/limit)
 * - Conta matrículas (enrollments) para cada curso
 * - Ordenação por título (padrão)
 * 
 * Segurança:
 * - Hook checkRequestSJWT: Verifica token JWT (usuário autenticado)
 * - Hook checkUserRole('manager'): Restringe acesso apenas a managers
 * 
 * Recursos:
 * - Busca por texto (LIKE com wildcards)
 * - Paginação com offset/limit
 * - Contagem total de cursos
 * - JOIN com tabela de matrículas para estatísticas
 * 
 * Fluxo:
 * 1. Valida token JWT (usuário autenticado)
 * 2. Verifica se usuário tem role 'manager'
 * 3. Aplica filtros de busca (se informados)
 * 4. Executa query com JOIN e GROUP BY
 * 5. Aplica paginação e ordenação
 * 6. Retorna lista paginada + total
 */
export const getCoursesRoute: FastifyPluginAsyncZod = async (server) => {
  server.get(
    "/courses",
    {
      // Hooks de segurança: autenticação + autorização
      preHandler: [
        checkRequestSJWT,        // ✅ Verifica se usuário está autenticado
        checkUserRole('manager'), // ✅ Verifica se usuário tem permissão de manager
      ],

      schema: {
        tags: ["Cursos"],
        summary: "Listar todos os cursos",
        description: "Lista todos os cursos disponíveis com suporte a busca, paginação e estatísticas de matrículas. Apenas managers podem acessar.",
        
        // Parâmetros de query string
        querystring: z.object({
          search: z.string()
            .optional()
            .describe("Termo de busca no título do curso (opcional)"),
          orderBy: z.enum(["title"])
            .optional()
            .default("title")
            .describe("Campo para ordenação (padrão: title)"),
          page: z.number()
            .int()
            .min(1)
            .optional()
            .default(1)
            .describe("Número da página (padrão: 1)"),
          limit: z.number()
            .int()
            .min(1)
            .max(100)
            .optional()
            .default(10)
            .describe("Quantidade de cursos por página (máximo: 100)"),
        }),

        // Respostas possíveis
        response: {
          200: z.object({
            courses: z.array(
              z.object({
                id: z.string().uuid().describe("ID único do curso"),
                title: z.string().describe("Título do curso"),
                description: z.string().nullable().describe("Descrição do curso (pode ser null)"),
                enrollments: z.number().describe("Quantidade de matrículas no curso"),
              })
            ),
            total: z.number().describe("Total de cursos encontrados"),
          }),
          401: z.object({
            message: z.string().describe("Usuário não autenticado ou sem permissão"),
          }),
          500: z.object({
            error: z.string().describe("Erro interno do servidor"),
          }),
        },
      },
    },

    async (request, reply) => {
      const { search, orderBy, page, limit } = request.query;

      try {
        // PASSO 1: Prepara condições de filtro
        const condition: SQL[] = [];
        if (search) {
          condition.push(ilike(courses.title, `%${search}%`));
        }

        // PASSO 2: Executa queries em paralelo para performance
        const [resultCourse, total] = await Promise.all([
          // Query principal: cursos com contagem de matrículas
          db
            .select({
              id: courses.id,
              title: courses.title,
              description: courses.description,
              enrollments: count(enrollments.id), // Conta matrículas por curso
            })
            .from(courses)
            .leftJoin(enrollments, eq(enrollments.courseId, courses.id)) // JOIN com matrículas
            .where(and(...condition)) // Aplica filtros
            .groupBy(courses.id) // Agrupa por curso para o COUNT funcionar
            .orderBy(asc(courses.title)) // Ordena por título
            .offset((page - 1) * limit) // Paginação
            .limit(limit), // Limite por página

          // Query de contagem total para paginação
          db.$count(courses, and(...condition)),
        ]);

        // PASSO 3: Formata os dados de resposta
        const formattedCourses = resultCourse.map((course) => ({
          ...course,
          enrollments: Number(course.enrollments), // Converte BigInt para number
        }));

        // PASSO 4: Retorna lista paginada + total
        return reply.status(200).send({ 
          courses: formattedCourses, 
          total 
        });

      } catch (error) {
        // PASSO 5: Tratamento de erros
        console.error('Erro na query de cursos:', error);
        return reply.status(500).send({ 
          error: 'Erro interno do servidor ao listar cursos' 
        });
      }
    }
  );
};
