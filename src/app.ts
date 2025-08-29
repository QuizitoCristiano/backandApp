import fastify from "fastify";
import {
  validatorCompiler,
  serializerCompiler,
  
  type ZodTypeProvider,
  jsonSchemaTransform,
} from "fastify-type-provider-zod";
import { fastifySwagger } from "@fastify/swagger";
import { createCourseRoute } from "./routes/create-courses.ts";
import { getCoursesRoute } from "./routes/get-courses.ts";
import { getCourseByIdRoute } from "./routes/get-course-by-id.ts";
import ScalarAPIReference from "@scalar/fastify-api-reference";
import { loginRoute } from "./routes/login.ts";

const server = fastify({
  logger: {
    transport: {
      target: "pino-pretty",
      options: {
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
      },
    },
  },
}).withTypeProvider<ZodTypeProvider>();

if (process.env.NODE_ENV === "development") {
  server.register(fastifySwagger, {
    openapi: {
      info: {
        title: "API de Cursos",
        description:
          "API para gerenciar cursos usando Fastify, Drizzle ORM e PostgreSQL Feito por Desenvolvedor Junior Quizito Cristiano Agostinho",
        version: "1.0.0",
      },
    },
    transform: jsonSchemaTransform, // 👈 aqui vai a função do zod
  });

  server.register(ScalarAPIReference, {
    routePrefix: "/docs",
    // acessa em http://localhost:3333/docs
    configuration: {
      // theme: 'kepler'
    },
  });
}

// Configura Fastify para usar Zod
server.setValidatorCompiler(validatorCompiler);
server.setSerializerCompiler(serializerCompiler);

server.register(createCourseRoute);
server.register(getCoursesRoute);
server.register(getCourseByIdRoute);
server.register(loginRoute);

export {server} 