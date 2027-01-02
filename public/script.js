const userForm = document.getElementById("userForm");
const userList = document.getElementById("userList");
const submitButton = userForm.querySelector('button[type="submit"]');

const requestForm = document.getElementById("requestForm");
const requestList = document.getElementById("requestList");
const requestUser = document.getElementById("requestUser");
const requestSubmitButton = requestForm.querySelector('button[type="submit"]');

let editingUserId = null;
let editingRequestId = null;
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
requestForm.addEventListener("submit", handleRequestSubmit);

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


async function loadRequestUsers() {
    try {
        const response = await fetch("/user");

        if (!response.ok) {
            throw new Error("Failed to load users");
        }

        const users = await response.json();

        requestUser.innerHTML = '<option value="">No user assigned</option>';

        users.forEach(user => {
            const option = document.createElement("option");

            option.value = user.id;
            option.textContent = user.name;

            requestUser.appendChild(option);
        });

    } catch (error) {
        console.error("Error loading users:", error.message);
    }
}

async function handleRequestSubmit(event) {
    event.preventDefault();

    const title = document.getElementById("requestTitle").value.trim();
    const description = document.getElementById("requestDescription").value.trim();
    const userId = requestUser.value === ""
        ? null
        : Number(requestUser.value);

    if (title === "") {
        alert("Title is required.");
        return;
    }

    const requestData = {
        title,
        description,
        user_id: userId
    };

    const method = editingRequestId === null ? "POST" : "PATCH";
    const url = editingRequestId === null
        ? "/requests"
        : `/requests/${editingRequestId}`;

    console.log(requestData);

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Failed to save request");
        }

        const isEditing = editingRequestId !== null;

        console.log(isEditing ? "Request updated:" : "Request created:", result);

        editingRequestId = null;
        requestForm.reset();
        requestSubmitButton.textContent = "Add request";
        await loadRequests();
        alert(isEditing
            ? "Request updated successfully!"
            : "Request created successfully!");

    } catch (error) {
        console.error("Error saving request:", error.message);
        alert(error.message);
    }
}

async function loadRequests() {
    try {
        const response = await fetch("/requests");

        if (!response.ok) {
            throw new Error("Failed to load requests");
        }

        const requests = await response.json();

        requestList.innerHTML = "";

        requests.forEach(request => {
            const item = document.createElement("div");

            item.className = "request-item";

            item.textContent =
                `#${request.id} | ${request.title} | ${request.description || ""} | User: ${request.user_name || "Not assigned"}`;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editingRequestId = request.id;
                document.getElementById("requestTitle").value = request.title;
                document.getElementById("requestDescription").value = request.description || "";
                requestUser.value = request.user_id === null ? "" : String(request.user_id);
                requestSubmitButton.textContent = "Update request";
            });

            item.appendChild(editButton);

            const deleteButton = document.createElement("button");

                deleteButton.textContent = "Delete";

                deleteButton.addEventListener("click", async () => {
                 
                 if (confirm(`Are you sure you want to delete request #${request.id}?`)) {   
                        try {
                        const deleteResponse = await fetch(`/requests/${request.id}`, {
                            method: "DELETE"
                        });

                        const deleteData = await deleteResponse.json();

                        if (!deleteResponse.ok) {
                            throw new Error(deleteData.error || "Server error");
                        }

                        console.log("Delete Success:", deleteData);
                        alert("Request deleted successfully!");
                        await loadRequests();
                    } catch (deleteError) {
                        console.error("Delete Error:", deleteError);
                        alert("Failed to delete request. Please try again.");
                    }           
                }    

                });

                item.appendChild(deleteButton);
                requestList.appendChild(item);
            



        });

    } catch (error) {
        console.error("Error loading requests:", error.message);
    }
}

loadUsers();
loadRequestUsers();
loadRequests();