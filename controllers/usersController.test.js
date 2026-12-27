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