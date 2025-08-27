import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { db } from "../database/client.ts";
import { courses } from "../database/schema.ts";
import { z } from "zod";

export const CreateCourseRoute: FastifyPluginAsyncZod = async (server) => {
  server.post(
    "/courses",
    {
      schema: {
        tags: ["Cursos"],
        summary: "Cria um novo curso",
        description:
          "Essa rota recebe o título e a descrição do curso e cria um novo curso no banco de dados.",
        body: z.object({
          title: z
            .string()
            .min(5, "O título do curso precisa ter 5 e é obrigatório"),
          description: z.string().nullable().optional(),
        }),
        response: {
          201: z.object({
            courseId: z
              .string()
              .uuid()
              .describe("ID único do curso criado"),
          }),
        },
      },
    },
    async (request, reply) => {
      const { title, description } = request.body;

      const [newCourse] = await db
        .insert(courses)
        .values({
          title,
          description,
        })
        .returning();

      return reply.status(201).send({ courseId: newCourse.id });
    }
  );
};
