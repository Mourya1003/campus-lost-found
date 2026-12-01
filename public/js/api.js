const API_URL = "/api";

// Get JWT token
function getToken() {
    return sessionStorage.getItem("token");
}

// Save login details
function saveSession(token, user) {
    sessionStorage.setItem("token", token);
    sessionStorage.setItem("user", JSON.stringify(user));
}

// Get logged-in user
function getUser() {
    return JSON.parse(sessionStorage.getItem("user"));
}

// Logout
function logout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    window.location.href = "/login.html";
}

// Send API requests
async function apiRequest(endpoint, method = "GET", body = null) {

    const headers = {
        "Content-Type": "application/json"
    };

    const token = getToken();

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const options = {
        method,
        headers
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(API_URL + endpoint, options);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}
// Dynamic Navigation Bar

function updateNavigation() {

    const navLinks = document.querySelector(".nav-links");

    if (!navLinks) {
        return;
    }

    const user = getUser();
    const token = getToken();

    navLinks.replaceChildren();

    function addLink(text, url, className = "") {

        const link = document.createElement("a");

        link.textContent = text;
        link.href = url;
        link.className = className;

        navLinks.appendChild(link);
    }

    addLink("Home", "/");

    addLink("Browse Items", "/items.html");

    addLink("Report Item", "/report.html");

    if (token && user) {

        if (user.role === "admin") {

            addLink("Admin Dashboard", "/admin.html");

        } else {

            addLink("Dashboard", "/dashboard.html");
        }

        const username = document.createElement("span");

        username.textContent = "Hi, " + user.name;
        username.className = "nav-user";

        navLinks.appendChild(username);

        const logoutButton = document.createElement("button");

        logoutButton.textContent = "Logout";

        logoutButton.className = "btn btn-logout";

        logoutButton.addEventListener("click", logout);

        navLinks.appendChild(logoutButton);

    } else {

        addLink("Login", "/login.html");

        addLink(
            "Register",
            "/register.html",
            "btn btn-primary"
        );
    }
}

document.addEventListener("DOMContentLoaded", updateNavigation);