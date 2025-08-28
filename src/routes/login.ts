// Frederico_Moraes@gmail.com
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { verify } from "argon2";
import { db } from "../database/client.ts";
import { users } from "../database/schema.ts";

export const loginRoute: FastifyPluginAsyncZod = async (server) => {
  server.post(
    "/sessions",
    {
      schema: {
        tags: ["auth"],
        summary: "Login",
        description: "Faz o login do usuário",
        body: z.object({
          email: z.string(),
          password: z.string(),
        }),
      },
    },
    async (request, reply) => {
      const { email, password } = request.body;

      // Busca usuário no banco
      const result = await db
        .select()
        .from(users)
        .where(eq(users.email, email));

      if (result.length === 0) {
        return reply.status(400).send({ messege: "Usuário não encontrado" });
      }

      const user = result[0];

      const doesPasswordsMatch = await verify(user.password, password);
      if (!doesPasswordsMatch) {
        return reply.status(400).send({ message: "Credenciais inválidas" });
      }

      // Retorna sucesso
      return reply.status(200).send({
        message: "Login realizado com sucesso",
        userId: user.id,
      });
    }
  );
};
