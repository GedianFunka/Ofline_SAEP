Sistema web de uma escola de natação: cadastro de responsáveis e filhos, agendamento de aulas e login com sessão.
Feito em **Node.js + Express** (API), **MySQL** (banco) e **HTML + JavaScript puro** (telas), como entrega da prova **SAEP**.

Autor: Gedian Gabriel Funka · Prova nº 01 · 18/11/2026.

## Estrutura

```
Gedian_Funka/
  backend/    API Express (app.js, db.js, package.json)
  frontend/   telas HTML + JavaScript (login, principal, responsável, filho, agendamentos)
  entregas/   documentação (docx), DER (png) e Script.sql
```

## Como rodar

1. No MySQL Workbench, execute o `Script.sql` (cria o schema `Saep_teste`, as tabelas e os dados de exemplo).
2. Em `backend/db.js`, confira `host`, `user`, `password` e `database`.
3. Na pasta `backend`: `npm install` e depois `node app.js` (a API sobe em **http://localhost:3025**).
4. Abra `frontend/login.html` no navegador. Usuário de teste: `admin` / `123`.

Dependências do backend: `express` 5, `cors` e `mysql2`.

## Requisitos funcionais

| ID | Requisito | Onde está no código |
|---|---|---|
| RF01 | Login, logout e expiração de sessão | `POST /login` (backend); `login.js` e `sessao.js` (frontend) |
| RF02 | Busca de responsável por termo | `GET /Responsavel/busca/:termo`; `pesquisar()` em `responsavel.js` |
| RF03 | Editar dados do responsável | `PUT /Responsavel/:id`; `editar()` em `responsavel.js` |
| RF04 | Listar agendamentos ordenados por data | `GET /Aulas` (JOIN, `ORDER BY a.horario`); `agendamento.js` |
| RF05 | Atualizar a data do agendamento | `PUT /Aulas/:id`; `editarData()` em `agendamento.js` |
| RF06 | Cadastrar filho | `POST /Filho`; `cadastrar()` em `filho.js` |
| RF07 | Criptografia de dados | CPF com `AES_ENCRYPT`/`AES_DECRYPT`; senha com `SHA2(?,256)` |

## Rotas da API

| Método | Rota | O que faz |
|---|---|---|
| POST | `/login` | Valida `login` e `senha` (SHA2-256) e devolve o usuário |
| GET | `/Responsavel` | Lista responsáveis ordenados por nome (sem CPF) |
| GET | `/Responsavel/busca/:termo` | Busca por nome, e-mail ou telefone (`LIKE`) |
| GET | `/Responsavel/:id` | Um responsável, com o CPF descriptografado |
| POST | `/Responsavel` | Cadastra; CPF gravado com `AES_ENCRYPT`; CPF repetido retorna 400 |
| PUT | `/Responsavel/:id` | Atualiza os dados |
| DELETE | `/Responsavel/:id` | Exclui; se tiver filhos retorna 400 (`ER_ROW_IS_REFERENCED_2`) |
| POST | `/Filho` | Cadastra filho (exige `id_responsavel`) |
| GET | `/Aulas` | Aulas com filho e responsável (`INNER JOIN`), ordenadas por `horario` |
| GET | `/Aulas/:id` | Uma aula |
| PUT | `/Aulas/:id` | Altera o `horario` da aula |

## Banco de dados (`Saep_teste`)

- **Responsavel** (`id_responsavel`, `nome`, `CPF` varbinary criptografado e único, `email`, `telefone`)
- **Filho** (`id_filho`, `nome`, `data_nascimento`, `nivel_natacao` ENUM iniciante/intermediario/avancado, `id_responsavel` FK)
- **Aulas** (`id_aulas`, `nome_professor`, `horario` DATETIME, `id_filho` FK)
- **Usuarios** (`id_usuarios`, `nome`, `login`, `senha` SHA2-256)

Relações: um responsável tem vários filhos; um filho tem várias aulas. Veja o DER e o script na categoria **Entregas**.

## Infraestrutura

SGBD: MySQL 8.0.44 (Workbench) · Node.js 24.11.1 · Express + JavaScript.

## Onde consultar a documentação oficial de cada parte

| Assunto | Documentação |
|---|---|
| Rotas, `req`, `res`, `express.json()` | Express |
| `createConnection`, `query` com `?` | mysql2 |
| `AES_ENCRYPT`, `SHA2`, `LIKE`, `INNER JOIN` | MySQL 8.0 |
| `fetch`, `localStorage`, `prompt`, `setInterval` | APIs Web / JavaScript |
