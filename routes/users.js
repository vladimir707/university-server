const express = require("express");

const router = express.Router();

// Import controller functions
const {
    createUser,
    getAllUsers,
    updateUser,
    deleteUser
} = require("../controllers/usersController");

// CREATE
router.post("/", createUser);

// READ
router.get("/", getAllUsers);

// UPDATE
router.put("/:id", updateUser);

// DELETE
router.delete("/:id", deleteUser);

module.exports = router;