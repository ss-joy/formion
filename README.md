# Formion

A form builder. People create an account, build forms, share each form with a link and
read the responses.

The landing page, the dashboard, the public form pages and the backend are one
[TanStack Start](https://tanstack.com/start) app, with PostgreSQL, Prisma and
[Better Auth](https://www.better-auth.com).

## Features

- Accounts with email and password, and password reset by email. Everyone only sees
  their own forms
- Create, edit and delete forms, and copy the link to share
- Field types: short answer, paragraph, number, email, multiple choice, checkboxes,
  date and time
- Required fields, placeholders and extra info for each field
- Drag and drop to reorder fields and options
- Four ways to read responses: all, summary with charts, by question and one by one

## Getting started

You need Node 22.18 or newer, pnpm and a PostgreSQL database.

```sh
cp .env.example .env   # then fill in your own values
pnpm install
pnpm db:deploy         # creates the tables
pnpm dev
```

Open http://localhost:3002 and create an account.

## Hosting

Run `pnpm build` and then `pnpm start`. Also:

- Set `BETTER_AUTH_URL` to the public `https://` address, or logging in will be refused.
- Have your proxy set the `X-Forwarded-For` header. Login attempts are limited per IP
  address, and without the header all visitors share one limit.
- Set `SMTP_URL` and `EMAIL_FROM`, so people can reset their password. The sender must be
  an address or domain you verified with your email provider.

## Project structure

| Path                    | What it holds                                             |
| ----------------------- | --------------------------------------------------------- |
| `src/routes`            | Pages and the login routes                                |
| `src/components`        | `landing`, `auth`, `dashboard`, `public` and shared `ui`  |
| `src/server`            | Server functions, login and database access                |
| `src/lib/forms.ts`      | Types shared by the browser and the server                |
| `prisma`                | Database schema and migrations                            |
