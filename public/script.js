const userForm = document.getElementById("userForm");
const userList = document.getElementById("userList");
const submitButton = userForm.querySelector('button[type="submit"]');

let editingUserId = null;
console.log(userForm);

async function handleCreateSubmit(event) {
    event.preventDefault();

    const method = editingUserId === null ? "POST" : "PATCH";

    const url = editingUserId === null
        ? "/user"
        : `/user/${editingUserId}`;


    const name = document.getElementById("name").value.trim();
    const age = Number(document.getElementById("age").value);
    const role = document.getElementById("role").value;
    if (name === "" || age === 0 || role === "") {
        alert("Please fill in all fields.");
        return;
}
    
    if (age <= 0 || !Number.isInteger(age)) {
        alert("Age must be a positive integer.");
        return;
    }
    if (role !== "student" && role !== "staff") {
        alert("Role must be either 'student' or 'staff'.");
        return;
    }
    const userData = {
    name: name,
    age: age,
    role: role
};
    console.log("userData:", userData);
    try { 


    const response = await fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });
    
    const data = await response.json();
    if (!response.ok) {

    throw new Error(data.message || "Server error");

}
    console.log("Success:", data);

    editingUserId = null;
    userForm.reset();
    await loadUsers();
    submitButton.textContent = "Create user";

    alert("User added successfully!");


    } catch (error) {
        console.error("Error:", error);
        alert("Failed to add user. Please try again.");
    }
}

userForm.addEventListener("submit", handleCreateSubmit);

async function loadUsers() {
    userList.innerHTML = "";
    try {
        const response = await fetch("/user");

        if (!response.ok) {
            throw new Error("Failed to load users");
        }

       
   
        const users = await response.json();
        users.forEach(user => {
            const userDiv = document.createElement("div");
            userDiv.textContent = `Name: ${user.name}, Age: ${user.age}, Role: ${user.role}`;
            userDiv.classList.add("user-item");
            userList.appendChild(userDiv);
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            userDiv.appendChild(editButton);
            editButton.addEventListener("click", () => {
            document.getElementById("name").value = user.name;
            document.getElementById("age").value = user.age;
            document.getElementById("role").value = user.role;
            editingUserId = user.id;
            submitButton.textContent = "Update user";
           

        });
                    const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            userDiv.appendChild(deleteButton);
            deleteButton.addEventListener("click", async () => {
                if (confirm(`Are you sure you want to delete ${user.name}?`)) {
                    try {
                        const deleteResponse = await fetch(`/user/${user.id}`, {
                            method: "DELETE"
                        });
                        const deleteData = await deleteResponse.json();
                        if (!deleteResponse.ok) {
                            throw new Error(deleteData.message || "Server error");
                        }
                        console.log("Delete Success:", deleteData);
                        alert("User deleted successfully!");
                        await loadUsers();
                    } catch (deleteError) {
                        console.error("Delete Error:", deleteError);
                        alert("Failed to delete user. Please try again.");
                    }
                }
            });
        });
    } catch (error) {
        console.error("Error loading users:", error);
        alert("Failed to load users. Please try again.");
    }
}       
loadUsers();