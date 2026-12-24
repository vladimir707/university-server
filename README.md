# University Server

A learning project for building a backend application for a university-style user management system. The project uses **Node.js**, **Express**, **PostgreSQL**, and **Docker Compose**.

The current version demonstrates a REST API with basic validation and CRUD operations for users.

## Tech Stack

- **Node.js** — JavaScript runtime
- **Express** — web application framework
- **PostgreSQL 17** — relational database
- **pg** — PostgreSQL client for Node.js
- **dotenv** — loads environment variables from `.env`
- **Docker Compose** — runs PostgreSQL in an isolated container

## Current Features

- Express HTTP server
- JSON request-body parsing
- Basic server-side validation
- PostgreSQL connection pool
- Parameterized SQL queries
- Create, read, update, and delete user records
- Database constraints for required fields and positive age

## Project Structure

```text
university-server/
├── server.js          # Express server and API routes
├── db.js              # PostgreSQL connection pool
├── compose.yaml       # PostgreSQL Docker service
├── .env               # Local environment variables (not committed)
├── .gitignore
├── package.json
└── package-lock.json
```

## Requirements

- Node.js and npm
- Docker Desktop (or Docker Engine with the Compose plugin)

## Setup

### 1. Install Node.js dependencies

```bash
npm install
```

If dependencies have not yet been installed, the main packages are:

```bash
npm install express pg dotenv
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
POSTGRES_USER=university_user
POSTGRES_PASSWORD=replace_with_a_local_password
POSTGRES_DB=university
```

Do not commit `.env` or real credentials to Git. The `.env` file is excluded by `.gitignore`.

### 3. Start PostgreSQL

Start the database container from the project directory:

```bash
docker compose up -d
```

The Compose configuration maps host port **5433** to container port **5432**. This allows the project database to run alongside another local PostgreSQL container that may already use port 5432.

Check that the container is running:

```bash
docker ps
```

### 4. Create the users table

The PostgreSQL image creates the database and database user from the `.env` variables on its first initialization. Create the application table by opening the PostgreSQL console:

```bash
docker exec -it university-postgres psql -U university_user -d university
```

Run this SQL statement:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INTEGER CHECK (age > 0),
    role VARCHAR(20) NOT NULL
);
```

To inspect the table:

```sql
\dt
\d users
```

Exit the PostgreSQL console with `\q`.

> The named Docker volume keeps database files when the container is stopped or recreated. Removing the volume will permanently remove the stored database data.

### 5. Start the Express server

```bash
node server.js
```

The server listens on port **3000**. At startup, it runs a simple query to verify the database connection.

## API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Server status message |
| `GET` | `/user` | Return all users |
| `POST` | `/user` | Validate and create a user |
| `PUT` | `/user/:id` | Update a user's age |
| `DELETE` | `/user/:id` | Delete a user |

### Create a user

```bash
curl -X POST http://localhost:3000/user \
  -H "Content-Type: application/json" \
  -d '{"name":"Volodymyr","age":40,"role":"student"}'
```

The current validation rules require:

- `name` to be a non-empty string;
- `age` to be a positive integer;
- `role` to be either `student` or `staff`.

### Get all users

```bash
curl http://localhost:3000/user
```

### Update a user's age

```bash
curl -X PUT http://localhost:3000/user/1 \
  -H "Content-Type: application/json" \
  -d '{"age":41}'
```

### Delete a user

```bash
curl -X DELETE http://localhost:3000/user/1
```

**Note:** DELETE permanently removes the selected row from the database.

## Useful Docker Commands

Start the database:

```bash
docker compose up -d
```

View running containers:

```bash
docker ps
```

View database container logs:

```bash
docker compose logs database
```

Stop the database container without deleting its data:

```bash
docker compose down
```

Stop the container and remove the project's named volume (this deletes the database data):

```bash
docker compose down -v
```

Use the last command only when you intentionally want to delete the database and all its data.

## Learning Goals / Next Steps

This project is being developed incrementally to practise backend concepts relevant to web-based form and workflow systems, including:

- REST API design and HTTP methods/status codes;
- JavaScript asynchronous programming with `async`/`await`;
- SQL and relational database fundamentals;
- input validation and error handling;
- Docker-based development environments.

Potential next improvements include retrieving a single user by ID, updating more user fields, adding automated tests, improving validation, and separating routes/controllers from the main server file.
