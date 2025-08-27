import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { db } from "../database/client.ts";
import { courses } from "../database/schema.ts";
import { z } from "zod";
import { eq } from "drizzle-orm";

export const getCourseByIdRoute: FastifyPluginAsyncZod = async (server) => {
  server.get(
    "/courses/:id",
    {
      schema: {
        tags: ["Cursos"],
        summary: "Obtém um curso pelo ID",
        description:
          "Essa rota obtém os detalhes de um curso específico usando o ID fornecido na URL.",
        params: z.object({
          id: z.string().uuid().describe("ID único do curso"),
        }),
        response: {
          200: z.object({
            course: z.object({
              id: z.uuid(),
              title: z.string(),
              description: z.string().nullable(),
            }),
          }),
          404: z.object({
            message: z
              .string()
              .describe("Mensagem de erro quando o curso não é encontrado"),
          }),
        },
      },
    },
    async (request, reply) => {
      const courseId = request.params.id;

      const requestCourses = await db
        .select()
        .from(courses)
        .where(eq(courses.id, courseId));

      if (requestCourses.length > 0) {
        return reply.status(200).send({ course: requestCourses[0] });
      }

      return reply.status(404).send({ message: "Curso não encontrado" });
    }
  );
};
