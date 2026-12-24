const express = require("express");

const app = express();
app.use(express.json());
// Middleware: parse JSON
app.get("/", (req, res) => {
    res.send("University Server is running!");
});

app.get("/user", (req, res) => {

    const user = {
        id: 1,
        name: "Peter",
        age: 35,
        role: "student"
    };

    res.json(user);

});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});

app.post("/user", (req, res) => {

    const newUser = req.body;

    if (!newUser || typeof newUser !== "object" || Array.isArray(newUser)) {
    return res.status(400).json({
        error: "Request body must be a valid JSON object"
    });
}
    if (typeof newUser.name !== "string" || newUser.name.trim() === "") {
    return res.status(400).json({
        error: "Name must be a non-empty string"
    });
}

    if (!newUser.name) {
    return res.status(400).json({
        error: "Name is required"
    });
}
    if (typeof newUser.age !== "number" || newUser.age <= 0) {
    return res.status(400).json({
        error: "Age must be a positive number"
    });
}
    if (newUser.role !== "student" && newUser.role !== "staff") {
    return res.status(400).json({
        error: "Role must be student or staff"
    });
}

    console.log("Received user:", newUser);

    res.status(201).json({
        message: "User created successfully",
        user: newUser
    });

});