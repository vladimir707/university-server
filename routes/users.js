const express = require("express");

const router = express.Router();

// Import controller functions
const {
    createUser,
    getAllUsers,
    patchUser,
    deleteUser
} = require("../controllers/usersController");

// CREATE
router.post("/", createUser);

// READ
router.get("/", getAllUsers);

// UPDATE
router.patch("/:id", patchUser);

// DELETE
router.delete("/:id", deleteUser);

module.exports = router;