import { test, expect} from 'vitest';
import request from 'supertest';

import { server } from "./app.ts";


server.listen({ port: 3333 }).then(() => {
  console.log("HTTP server running on port 3333");
});
 
 
test('servidor deve registrar todas as rotas', async () => {
  const response = await request(server.server).get('/courses');
  expect(response.status).not.toBe(404); // Rota existe
});

// //  Tudo certo! Os bancos desafio e desafio_test estão criados e com as tabelas (courses, enrollments, users).
// //  Para usar a API (dev): npm run dev → usa .env (desafio)
// //  Para rodar os testes: npm test → usa .env.test (desafio_test)
// //  Consultas rápidas no teste:


// e o meu profesor ele me dise assim poquer o meu amigo ele não estava 
// consiguito criar o seu banco de dados poque estava tambem rodando no 
// docker ele dizi para fazer isso: 
//  :=>  Setup a volume to run a init.sql on postgres start