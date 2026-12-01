const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();

        const password = document.getElementById("password").value;

        const message = document.getElementById("message");

        try {

            const data = await apiRequest(
                "/auth/login",
                "POST",
                {
                    email,
                    password
                }
            );

            saveSession(data.token, data.user);

            message.textContent = "Login successful!";
            message.className = "success-message";

            setTimeout(() => {

                if (data.user.role === "admin") {

                    window.location.href = "/admin.html";

                } else {

                    window.location.href = "/dashboard.html";
                }

            }, 1000);

        } catch (error) {

            message.textContent = error.message;
            message.className = "error-message";
        }
    });
}

// Registration functionality

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim();

        const password = document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message = document.getElementById("message");

        if (password !== confirmPassword) {

            message.textContent = "Passwords do not match!";
            message.className = "error-message";

            return;
        }

        try {

            await apiRequest(
                "/auth/register",
                "POST",
                {
                    name,
                    email,
                    password
                }
            );

            message.textContent = "Registration successful!";
            message.className = "success-message";

            registerForm.reset();

            setTimeout(() => {

                window.location.href = "/login.html";

            }, 1500);

        } catch (error) {

            message.textContent = error.message;
            message.className = "error-message";

        }

    });

}