# 🎓 API de Cursos - Banco de Dados B

Uma API REST moderna para gerenciamento de cursos, construída com **Fastify**, **TypeScript**, **Drizzle ORM** e **PostgreSQL**.

## ✨ Características

- 🚀 **Fastify** - Framework web rápido e eficiente
- 🔒 **TypeScript** - Tipagem estática para maior segurança
- 🗄️ **Drizzle ORM** - ORM moderno e type-safe para PostgreSQL
- 📊 **PostgreSQL** - Banco de dados relacional robusto
- 📝 **Zod** - Validação de schemas com TypeScript
- 📚 **Swagger/OpenAPI** - Documentação automática da API
- 🐳 **Docker** - Containerização para desenvolvimento
- 🔄 **Migrations** - Sistema de migrações automático
- 🧪 **Testes Automatizados** - Cobertura completa com Vitest
- 📈 **Relatórios de Cobertura** - Análise detalhada da qualidade do código

## 🆕 **Atualizações Recentes (28/08/2025)**

### ✅ **Melhorias Implementadas:**
- **Sistema de Testes Completo**: Implementados testes para todas as rotas principais
- **Cobertura de Código**: Relatórios detalhados de cobertura com Vitest + v8
- **Factories para Testes**: Sistema de criação de dados mock para testes
- **Correção de Bugs**: Resolvidos problemas de conexão com banco de dados
- **Validações Robustas**: Testes para casos de sucesso e erro
- **Limpeza Automática**: Testes isolados com limpeza automática de dados

### 🧪 **Cobertura de Testes Atual:**
- **Rotas**: 100% de cobertura (create-courses, get-courses, get-course-by-id, login)
- **Factories**: 100% de cobertura (make.course.ts, moke-course.ts)
- **Cobertura Geral**: 74.4% (melhorou significativamente)
- **Total de Testes**: 11 testes passando

### 🔧 **Problemas Resolvidos:**
- **Erro 500 na criação de cursos**: Corrigido problema de conexão com banco
- **Testes falhando**: Implementada estrutura completa de testes
- **Validações**: Adicionados testes para todos os cenários (sucesso, erro, edge cases)

## 🏗️ Arquitetura

```
src/
├── database/
│   ├── client.ts      # Conexão com o banco
│   └── schema.ts      # Definição das tabelas
├── routes/
│   ├── create-courses.ts      # POST /courses
│   ├── get-courses.ts         # GET /courses
│   ├── get-course-by-id.ts   # GET /courses/:id
│   └── login.ts              # POST /sessions
├── factories/
│   ├── make.course.ts        # Factory para usuários
│   └── moke-course.ts        # Factory para cursos
└── server.ts          # Servidor principal
```

## 🔄 Fluxo da Aplicação

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant Server as Fastify Server
    participant Zod as Zod Validator
    participant DB as Drizzle + PostgreSQL

    Note over Client,DB: Fluxo Principal - POST /courses (Create Course)
    Client->>Server: POST /courses {title}
    Server->>Zod: Validar body
    Zod-->>Server: OK ou Erro 400
    
    alt [válido]
        Server->>DB: INSERT INTO courses (title)
        DB-->>Server: {id}
        Server-->>Client: 201 {courseId}
    else [inválido]
        Server-->>Client: 400
    end

    Note over Client,DB: Fluxo - GET /courses (List Courses)
    Client->>Server: GET /courses
    Server->>DB: SELECT id, title FROM courses
    DB-->>Server: [cursos]
    Server-->>Client: 200 [cursos]

    Note over Client,DB: Fluxo - GET /courses/:id (Get Course by ID)
    Client->>Server: GET /courses/:id
    Server->>DB: SELECT * FROM courses WHERE id = :id
    alt [encontrado]
        DB-->>Server: {curso}
        Server-->>Client: 200 {curso}
    else [não encontrado]
        DB-->>Server: []
        Server-->>Client: 404 {message: "Curso não encontrado"}
    end

    Note over Client,DB: Fluxo - POST /sessions (Login)
    Client->>Server: POST /sessions {email, password}
    Server->>DB: SELECT * FROM users WHERE email = :email
    alt [usuário encontrado]
        Server->>Server: Verificar senha com Argon2
        alt [senha correta]
            Server-->>Client: 200 {message, userId}
        else [senha incorreta]
            Server-->>Client: 400 {message: "Credenciais inválidas"}
        end
    else [usuário não encontrado]
        Server-->>Client: 400 {message: "Usuário não encontrado"}
    end
```

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- [Docker](https://www.docker.com/) e Docker Compose
- [PostgreSQL](https://www.postgresql.org/) (opcional, pode usar Docker)

## 🚀 Instalação e Configuração

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd BancodeDadosB
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/novo_banco
NODE_ENV=development
```

**⚠️ Nota**: Se não conseguir criar o arquivo `.env`, o projeto está configurado para usar configuração hardcoded para desenvolvimento local.

### 4. Inicie o banco de dados com Docker
```bash
docker-compose up -d
```

### 5. Execute as migrações
```bash
npm run db:generate
npm run db:migrate
```

### 6. Inicie o servidor de desenvolvimento
```bash
npm run dev
```

A API estará disponível em `http://localhost:3333`

## 📚 Endpoints da API

### 🆕 Criar Curso
```http
POST /courses
Content-Type: application/json

{
  "title": "Nome do Curso",
  "description": "Descrição do curso (opcional)"
}
```

**Resposta (201):**
```json
{
  "courseId": "uuid-do-curso"
}
```

### 📋 Listar Todos os Cursos
```http
GET /courses
```

**Resposta (200):**
```json
{
  "courses": [
    {
      "id": "uuid",
      "title": "Nome do Curso",
      "description": "Descrição do curso"
    }
  ]
}
```

### 🔍 Buscar Curso por ID
```http
GET /courses/:id
```

**Resposta (200):**
```json
{
  "course": {
    "id": "uuid",
    "title": "Nome do Curso",
    "description": "Descrição do curso"
  }
}
```

**Resposta (404):**
```json
{
  "message": "Curso não encontrado"
}
```

**Resposta (400):**
```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "params/id Invalid UUID"
}
```

### 🔐 Login de Usuário
```http
POST /sessions
Content-Type: application/json

{
  "email": "usuario@email.com",
  "password": "senha123"
}
```

**Resposta (200):**
```json
{
  "message": "Login realizado com sucesso",
  "userId": "uuid-do-usuario"
}
```

**Resposta (400):**
```json
{
  "message": "Usuário não encontrado"
}
```

ou

```json
{
  "message": "Credenciais inválidas"
}
```

## 🗄️ Estrutura do Banco de Dados

### Tabela `courses`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Identificador único (gerado automaticamente) |
| `title` | TEXT | Título do curso (único, obrigatório, mínimo 5 caracteres) |
| `description` | TEXT | Descrição do curso (opcional) |

### Tabela `users`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Identificador único (gerado automaticamente) |
| `name` | TEXT | Nome do usuário (obrigatório) |
| `email` | TEXT | Email do usuário (único, obrigatório) |
| `password` | TEXT | Senha criptografada com Argon2 (obrigatório) |
| `role` | ENUM | Role do usuário (Student/manager, padrão: Student) |

### Tabela `enrollments`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Identificador único (gerado automaticamente) |
| `userId` | UUID | Referência para users.id (FK) |
| `courseId` | UUID | Referência para courses.id (FK) |
| `createdAt` | TIMESTAMP | Data de criação (gerado automaticamente) |

## 🧪 Sistema de Testes

### Executar Testes
```bash
# Todos os testes
npm test

# Testes com cobertura
npm run test:coverage

# Abrir relatório de cobertura no navegador
npm run coverage:open
```

### Estrutura dos Testes
- **Testes de Rotas**: Validação de endpoints, status codes e respostas
- **Testes de Validação**: Casos de sucesso, erro e edge cases
- **Factories**: Criação automática de dados de teste
- **Limpeza Automática**: Dados de teste são removidos após cada teste
- **Isolamento**: Cada teste é independente e não interfere nos outros

### Cobertura Atual
- **Rotas**: 100% (create-courses, get-courses, get-course-by-id, login)
- **Factories**: 100% (make.course.ts, moke-course.ts)
- **Database**: 100% (client.ts)
- **Schema**: 86.48%
- **Geral**: 74.4% (em constante melhoria)

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia o servidor com hot-reload

# Testes
npm test                 # Executa todos os testes
npm run test:coverage    # Executa testes com cobertura
npm run coverage:open    # Abre relatório de cobertura no navegador

# Banco de dados
npm run db:generate      # Gera arquivos de migração
npm run db:migrate       # Executa migrações pendentes
npm run db:studio        # Abre o Drizzle Studio
npm run db:seed          # Popula o banco com dados de exemplo
```

## 📖 Documentação da API

### Swagger UI
Acesse `http://localhost:3333/docs` para visualizar a documentação interativa da API.

### Scalar API Reference
Uma interface moderna para explorar e testar os endpoints da API.

## 🧪 Testando a API

### Usando o arquivo de requisições
O projeto inclui um arquivo `requisicoes.http` com exemplos de requisições para testar a API.

### Usando PowerShell (Windows)
```powershell
# Criar um curso
Invoke-WebRequest -Uri "http://localhost:3333/courses" -Method POST -ContentType "application/json" -InFile "curso.json"

# Listar todos os cursos
Invoke-WebRequest -Uri "http://localhost:3333/courses" -Method GET

# Fazer login
Invoke-WebRequest -Uri "http://localhost:3333/sessions" -Method POST -ContentType "application/json" -Body '{"email":"teste@email.com","password":"senha123"}'
```

### Usando cURL (Linux/Mac)
```bash
# Criar um curso
curl -X POST http://localhost:3333/courses \
  -H "Content-Type: application/json" \
  -d '{"title": "Curso de TypeScript", "description": "Aprenda TypeScript do zero"}'

# Listar todos os cursos
curl http://localhost:3333/courses

# Buscar curso por ID
curl http://localhost:3333/courses/[uuid-do-curso]
```

## 🔧 Configurações

### Drizzle ORM
- **Dialect**: PostgreSQL
- **Output**: `./drizzle`
- **Schema**: `./src/database/schema.ts`

### Fastify
- **Porta**: 3333
- **Validação**: Zod
- **Logging**: Pino com formatação bonita
- **Swagger**: Habilitado apenas em desenvolvimento

### Testes
- **Framework**: Vitest
- **Cobertura**: v8
- **HTTP Client**: Supertest
- **Factories**: Faker.js para dados realistas

## 🚧 Desenvolvimento

### Estrutura de Rotas
Cada rota é um plugin Fastify independente, facilitando a manutenção e organização do código.

### Validação
Todas as requisições são validadas usando schemas Zod, garantindo type-safety e validação de dados.

### Tratamento de Erros
A API retorna códigos de status HTTP apropriados e mensagens de erro descritivas.

### Segurança
- **Senhas**: Criptografadas com Argon2 (hash + salt)
- **Validação**: Schemas Zod para todas as entradas
- **UUIDs**: Identificadores únicos e seguros

## 🐛 Troubleshooting

### Erro 500 ao criar curso
**Problema**: "Failed query: insert into courses..."
**Solução**: Verificar se o banco está rodando e se as migrações foram aplicadas:
```bash
docker-compose up -d
npm run db:migrate
```

### Testes falhando
**Problema**: Erros de conexão ou dados inconsistentes
**Solução**: Executar migrações de teste:
```bash
npm run db:migrate:test
```

### Cobertura baixa
**Problema**: Alguns arquivos não estão sendo testados
**Solução**: Adicionar testes para rotas e funcionalidades não cobertas

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

**Importante**: Mantenha a cobertura de testes alta e execute `npm test` antes de fazer commit.

## 📝 Licença

Este projeto está sob a licença ISC.

## 👨‍💻 Autor

**Quizito Cristiano Agostinho** - Desenvolvedor Junior

---

⭐ Se este projeto te ajudou, considere dar uma estrela!

## 📊 **Histórico de Atualizações**

### **28/08/2025 - Implementação Completa de Testes**
- ✅ Sistema de testes com Vitest implementado
- ✅ Cobertura de código com relatórios detalhados
- ✅ Factories para criação de dados de teste
- ✅ Testes para todas as rotas principais
- ✅ Correção de bugs de conexão com banco
- ✅ Validações robustas para casos de sucesso e erro
- ✅ Limpeza automática de dados de teste
- ✅ Cobertura geral melhorada de 59.89% para 74.4%
