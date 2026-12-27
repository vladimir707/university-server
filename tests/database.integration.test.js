const pool = require("../db");
beforeAll(async () => {
    const result = await pool.query("SELECT current_database()");

    if (result.rows[0].current_database !== "university_test") {
        throw new Error("Tests must run only against university_test database");
    }
});

test("should connect to the test database", async () => {
    const result = await pool.query("SELECT current_database()");

    expect(result.rows[0].current_database).toBe("university_test");
});
afterAll(async () => {
    await pool.end();
});