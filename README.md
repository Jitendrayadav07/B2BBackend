# B2B Tenant Dashboard API

Backend for the B2B Tenant Dashboard. Structure mirrors `super-admin-be`.

## Setup

```bash
cp env_local .env
npm install
npm run dev
```

## Endpoints (Role CRUD)

- `GET    /api/role` — list all roles (or `?id=<uuid>` for one)
- `GET    /api/role/:id` — get single role by id
- `POST   /api/role` — create role (`{ role_name }`)
- `PUT    /api/role/:id` — update role (`{ role_name }`)
- `DELETE /api/role/:id` — delete role

Swagger UI: `http://localhost:3001/api-docs`

## Project structure

```
config/         db, swagger, jwt, env config
controllers/    request handlers
middlewares/    request validation
models/         sequelize models
routes/         express routers + swagger docs
services/       business logic / DB access
utils/          response formatter
validations/    Joi schemas
```
