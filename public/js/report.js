const reportForm = document.getElementById("reportForm");
const message = document.getElementById("message");

const params = new URLSearchParams(window.location.search);

const editId = params.get("edit");

// Load existing item for editing

async function loadItemForEdit() {

    const item = await apiRequest("/items/" + editId);

    const user = getUser();

    const ownerId = item.reportedBy?._id || item.reportedBy;

    if (!user || String(ownerId) !== String(user.id)) {

        throw new Error("You cannot edit this item.");
    }

    if (item.status !== "open") {

        throw new Error("Resolved items cannot be edited here.");
    }

    document.querySelector(".report-card h1")
        .textContent = "Edit Reported Item";

    document.getElementById("itemName").value =
        item.itemName;

    document.getElementById("type").value =
        item.type;

    document.getElementById("category").value =
        item.category;

    document.getElementById("description").value =
        item.description;

    document.getElementById("location").value =
        item.location;

    document.getElementById("date").value =
        item.date.substring(0, 10);

    document.getElementById("image").value =
        item.image || "";

    reportForm.querySelector("button[type='submit']")
        .textContent = "Update Item";
}

// Initialize report page

async function initializeReport() {

    if (!getToken()) {

        alert("Please login first.");

        window.location.href = "/login.html";

        return;
    }

    // Edit mode

    if (editId) {

        try {

            await loadItemForEdit();

        } catch (error) {

            alert(error.message);

            window.location.href = "/dashboard.html";

            return;
        }
    }

    reportForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const itemName =
            document.getElementById("itemName").value.trim();

        const type =
            document.getElementById("type").value;

        const category =
            document.getElementById("category").value;

        const description =
            document.getElementById("description").value.trim();

        const location =
            document.getElementById("location").value.trim();

        const date =
            document.getElementById("date").value;

        const image =
            document.getElementById("image").value.trim();

        const button =
            reportForm.querySelector("button[type='submit']");

        const itemData = {
            itemName,
            type,
            category,
            description,
            location,
            date,
            image
        };

        try {

            button.disabled = true;

            message.textContent = "Saving item...";
            message.className = "";

            if (editId) {

                // Update existing item

                await apiRequest(
                    "/items/" + editId,
                    "PUT",
                    itemData
                );

                message.textContent =
                    "Item updated successfully!";

            } else {

                // Create new item

                await apiRequest(
                    "/items",
                    "POST",
                    itemData
                );

                message.textContent =
                    "Item reported successfully!";
            }

            message.className = "success-message";

            setTimeout(() => {

                window.location.href = editId
                    ? "/dashboard.html"
                    : "/items.html";

            }, 1500);

        } catch (error) {

            message.textContent = error.message;

            message.className = "error-message";

            button.disabled = false;
        }

    });
}

initializeReport();