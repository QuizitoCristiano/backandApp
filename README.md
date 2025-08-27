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

## 🏗️ Arquitetura

```
src/
├── database/
│   ├── client.ts      # Conexão com o banco
│   └── schema.ts      # Definição das tabelas
├── routes/
│   ├── create-courses.ts      # POST /courses
│   ├── get-courses.ts         # GET /courses
│   └── get-course-by-id.ts   # GET /courses/:id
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
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/desafio
NODE_ENV=development
```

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
  "courses": {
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

## 🗄️ Estrutura do Banco de Dados

### Tabela `courses`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Identificador único (gerado automaticamente) |
| `title` | TEXT | Título do curso (único, obrigatório, mínimo 5 caracteres) |
| `description` | TEXT | Descrição do curso (opcional) |

### Tabela `users` (preparada para futuras funcionalidades)
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Identificador único (gerado automaticamente) |
| `name` | TEXT | Nome do usuário (obrigatório) |
| `email` | TEXT | Email do usuário (único, obrigatório) |

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia o servidor com hot-reload

# Banco de dados
npm run db:generate      # Gera arquivos de migração
npm run db:migrate       # Executa migrações pendentes
npm run db:studio        # Abre o Drizzle Studio
```

## 📖 Documentação da API

### Swagger UI
Acesse `http://localhost:3333/docs` para visualizar a documentação interativa da API.

### Scalar API Reference
Uma interface moderna para explorar e testar os endpoints da API.

## 🧪 Testando a API

### Usando o arquivo de requisições
O projeto inclui um arquivo `requisicoes.http` com exemplos de requisições para testar a API.

### Usando cURL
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

## 🚧 Desenvolvimento

### Estrutura de Rotas
Cada rota é um plugin Fastify independente, facilitando a manutenção e organização do código.

### Validação
Todas as requisições são validadas usando schemas Zod, garantindo type-safety e validação de dados.

### Tratamento de Erros
A API retorna códigos de status HTTP apropriados e mensagens de erro descritivas.

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença ISC.

## 👨‍💻 Autor

**Quizito Cristiano Agostinho** - Desenvolvedor Junior

---

⭐ Se este projeto te ajudou, considere dar uma estrela!
