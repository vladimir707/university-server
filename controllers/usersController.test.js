const request = require("supertest");
const app = require("../app");

beforeEach(() => {
    jest.clearAllMocks();
});

jest.mock("../db", () => ({
    query: jest.fn()
}));
const pool = require("../db");

const { patchUser } = require("./usersController");

test("should return 400 if age is negative", async () => {

    const req = {
        params: {
            id: "2"
        },
        body: {
            age: -5
        }
    };

    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };

    await patchUser(req, res);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
        error: "Age must be a positive integer"
    });

    expect(pool.query).not.toHaveBeenCalled();
});

test("should update user successfully", async () => {

    const req = {
        params: {
            id: "2"
        },
        body: {
            age: 40
        }
    };

    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };

    pool.query.mockResolvedValue({
        rows: [
            {
                id: 2,
                name: "Anna",
                age: 40,
                role: "student"
            }
        ]
    });

    await patchUser(req, res);

    expect(pool.query).toHaveBeenCalledTimes(1);

    expect(pool.query).toHaveBeenCalledWith(
        "UPDATE users SET age = $1 WHERE id = $2 RETURNING *",
        [40, 2]
    );

    expect(res.json).toHaveBeenCalledWith({
        message: "User updated successfully",
        user: {
            id: 2,
            name: "Anna",
            age: 40,
            role: "student"
        }
    });
});

test("should return 404 if user not found", async () => {

    const req = {
        params: {
            id: "999"
        },
        body: {
            age: 40
        }
    };

    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };

    pool.query.mockResolvedValue({
        rows: []
    });

    await patchUser(req, res);

    expect(pool.query).toHaveBeenCalledTimes(1);

    expect(pool.query).toHaveBeenCalledWith(
        "UPDATE users SET age = $1 WHERE id = $2 RETURNING *",
        [40, 999]
    );

    expect(res.status).toHaveBeenCalledWith(404);

    expect(res.json).toHaveBeenCalledWith({
        error: "User not found"
    });
});

test("should return 500 on database error", async () => {

    const req = {
        params: {
            id: "2"
        },
        body: {
            age: 40
        }
    };

    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };

    pool.query.mockRejectedValue(new Error("Database error"));

    await patchUser(req, res);

    expect(pool.query).toHaveBeenCalledTimes(1);

    expect(res.status).toHaveBeenCalledWith(500);

    expect(res.json).toHaveBeenCalledWith({
        error: "Internal server error"
    });
});

test("should return all users", async () => {

    
    pool.query.mockResolvedValue({
        rows: [
           
 { id: 2, name: "Anna", age: 40, role: "student" },
        { id: 3, name: "Peter", age: 35, role: "staff" }
        ]
    });

    const response = await request(app).get("/user");

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body).toHaveLength(2);
    expect(response.body).toEqual([
        { id: 2, name: "Anna", age: 40, role: "student" },
        { id: 3, name: "Peter", age: 35, role: "staff" }
    ]);
});

test("should return 400 if user ID is invalid", async () => {

    const response = await request(app)
        .patch("/user/abc")
        .send({ age: 40 });

    expect(response.status).toBe(400);

    expect(response.body).toEqual({
        error: "Invalid user ID"
    });

    expect(pool.query).not.toHaveBeenCalled();
});

test("should update user through HTTP request", async () => {
pool.query.mockResolvedValue({
    rows: [
        {
            id: 2,
            name: "Anna",
            age: 40,
            role: "student"
        }
    ]
});
    const response = await request(app)
        .patch("/user/2")
        .send({ age: 40 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
        message: "User updated successfully",
        user: {
            id: 2,
            name: "Anna",
            age: 40,
            role: "student"
        }
    });
});

test("should delete user through HTTP request", async () => {
    pool.query.mockResolvedValue({
        rows: [
            {
                id: 2,
                name: "Anna",
                age: 40,
                role: "student"
            }
        ]
    });

    const response = await request(app).delete("/user/2");

    expect(response.status).toBe(200);
    
    expect(response.body.user.id).toBe(2);
    expect(response.body.message).toBe("User deleted successfully");
});

test("should create user through HTTP request", async () => {
    pool.query.mockResolvedValue({
        rows: [
            {
                id: 4,
                name: "John",
                age: 28,
                role: "student"
            }
        ]
    });

    const response = await request(app)
        .post("/user")
        .send({ name: "John", age: 28, role: "student" });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
        message: "User created successfully",
        user: {
            id: 4,
            name: "John",
            age: 28,
            role: "student"
        }
    });
    expect(response.body.user.name).toBe("John");
});