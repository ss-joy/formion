# Formion

A form builder. Create a form, share its link, and read the responses.

The admin area, the public form pages and the backend are one
[TanStack Start](https://tanstack.com/start) app, with PostgreSQL and Prisma.

## Features

- Create, edit and delete forms, and copy the link to share
- Field types: short answer, paragraph, number, email, multiple choice, checkboxes,
  date, time and file upload
- Required fields, placeholders and extra info for each field
- Drag and drop to reorder fields and options
- Four ways to read responses: all, summary with charts, by question and one by one

## Getting started

You need Node 22.18 or newer, pnpm and a PostgreSQL database.

```sh
cp .env.example .env   # then fill in your own values
pnpm install
pnpm db:deploy         # creates the tables
pnpm db:seed           # creates the admin account from .env
pnpm dev
```

Open http://localhost:3002 and log in with the admin account from `.env`.

For production, run `pnpm build` and then `pnpm start`. Use HTTPS, because the login
cookie is only sent over a secure connection (localhost also works).

## Project structure

| Path                    | What it holds                                             |
| ----------------------- | --------------------------------------------------------- |
| `src/routes`            | Pages (`admin`, `login`, `forms`) and file upload routes  |
| `src/components/admin`  | Form editor and response views                            |
| `src/components/public` | The form that visitors fill in                            |
| `src/server`            | Server functions, login and database access                |
| `src/lib/forms.ts`      | Types shared by the browser and the server                |
| `prisma`                | Database schema, migrations and seed                      |

Files that visitors upload are stored in the folder set by `UPLOADS_DIR`.
