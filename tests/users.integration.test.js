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