import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { db } from "../database/client.ts";
import { courses, enrollments } from "../database/schema.ts";
import { z } from "zod";
import { SQL, ilike, and, asc, count, eq } from "drizzle-orm";

export const getCoursesRoute: FastifyPluginAsyncZod = async (server) => {
  server.get(
    "/courses",
    {
      schema: {
        tags: ["Cursos"],
        summary: "Lista todos os cursos",
        description: "Essa rota lista todos os cursos disponíveis no banco de dados.",
        querystring: z.object({
          search: z.string().optional(),
          orderBy: z.enum(["title"]).optional().default("title"),
          page: z.number().optional().default(1),
          limit: z.number().optional().default(10), // limite dinâmico
        }),
        response: {
          200: z.object({
            courses: z.array(
              z.object({
                id: z.string().uuid(),
                title: z.string(),
                description: z.string().nullable(),
                enrollments: z.number(),
              })
            ),
            total: z.number(),
          }),
        },
      },
    },

    async (request, reply) => {
      const { search, orderBy, page, limit } = request.query;

      const condition: SQL[] = [];
      if (search) condition.push(ilike(courses.title, `%${search}%`));

      const [resultCourse, total] = await Promise.all([
        db
          .select({
            id: courses.id,
            title: courses.title,
            description: courses.description,
            enrollments: count(enrollments.id),
          })
          .from(courses)
          .leftJoin(enrollments, eq(enrollments.courseId, courses.id))
          .where(and(...condition))
          .groupBy(courses.id) // 👈 necessário para usar COUNT com LEFT JOIN
          .orderBy(asc(courses[orderBy]))
          .offset((page - 1) * limit)
          .limit(limit),

        db.$count(courses, and(...condition)),
      ]);

      // converte BigInt do count para number
      const formattedCourses = resultCourse.map((course) => ({
        ...course,
        enrollments: Number(course.enrollments),
      }));

      return reply.status(200).send({ courses: formattedCourses, total });
    }
  );
};
