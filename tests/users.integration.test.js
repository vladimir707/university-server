const request = require("supertest");
const app = require("../app");
const pool = require("../db");
beforeAll(async () => {
    const result = await pool.query("SELECT current_database()");

    if (result.rows[0].current_database !== "university_test") {
        throw new Error("Tests must run only against university_test database");
    }
});

beforeEach(async () => {
    await pool.query("TRUNCATE TABLE users RESTART IDENTITY");
});

afterAll(async () => {
    await pool.end();
});
test("should create a new user", async () => {
    const response = await request(app)
        .post("/user")
        .send({
            name: "John",
            age: 28,
            role: "student"
        });

    expect(response.status).toBe(201);
    expect(response.body.user.name).toBe("John");

    const result = await pool.query(
        "SELECT * FROM users WHERE name = $1",
        ["John"]
    );

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].name).toBe("John");
});

test("should return all users", async () => {
    await pool.query(
        `INSERT INTO users (name, age, role)
         VALUES ($1, $2, $3), ($4, $5, $6)`,
        ["Anna", 30, "student", "Peter", 35, "staff"]
    );


const response = await request(app).get("/user");

expect(response.status).toBe(200);
expect(response.body).toHaveLength(2);

expect(response.body[0].name).toBe("Anna");
expect(response.body[1].name).toBe("Peter");
});

test("should update user age", async () => {
    await pool.query(
        `INSERT INTO users (name, age, role)
         VALUES ($1, $2, $3)`,
        ["Anna", 30, "student"]
    );

    const response = await request(app)
        .patch("/user/1")
        .send({ age: 40 });

    expect(response.status).toBe(200);
    expect(response.body.user.age).toBe(40);

    const result = await pool.query(
        "SELECT * FROM users WHERE id = $1",
        [1]
    );

    expect(result.rows[0].age).toBe(40);
});

test("should delete user", async () => {
    await pool.query(
        `INSERT INTO users (name, age, role)
         VALUES ($1, $2, $3)`,
        ["Anna", 30, "student"]
    );

    const response = await request(app).delete("/user/1");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User deleted successfully");

    const result = await pool.query(
        "SELECT * FROM users WHERE id = $1",
        [1]
    );

    expect(result.rows).toHaveLength(0);
});

test("should reject an invalid user ID", async () => {
    const response = await request(app)
        .patch("/user/abc")
        .send({
            age: 40
        });

    expect(response.status).toBe(400);
});

test("should return 404 for a non-existing user", async () => {
    const response = await request(app)
        .patch("/user/999")
        .send({
            age: 40
        });

    expect(response.status).toBe(404);
});