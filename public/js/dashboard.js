const message = document.getElementById("message");

const myItemsList = document.getElementById("myItems");

const myClaimsList = document.getElementById("myClaims");

// Create text elements safely

function addText(parent, tag, text, className = "") {

    const element = document.createElement(tag);

    element.textContent = text;
    element.className = className;

    parent.appendChild(element);

    return element;
}

// Load dashboard

async function loadDashboard() {

    // Check login

    if (!getToken()) {

        alert("Please login to access your dashboard.");

        window.location.href = "/login.html";

        return;
    }

    try {

        message.textContent = "Loading dashboard...";
        message.className = "";

        // Verify logged-in user

        const result = await apiRequest("/auth/me");

        const user = result.user;

        if (user.role === "admin") {

            window.location.href = "/admin.html";

            return;
        }

        // Display user information

        document.getElementById("welcomeMessage")
            .textContent = "Welcome, " + user.name + "!";

        document.getElementById("userEmail")
            .textContent = user.email;

        // Retrieve items and claims

        const items = await apiRequest("/items");

        const claims = await apiRequest("/claims/mine");

        // Filter personally reported items

        const myItems = items.filter(item => {

            const ownerId =
                item.reportedBy?._id || item.reportedBy;

            return String(ownerId) ===
                   String(user._id || user.id);
        });

        // Calculate statistics

        document.getElementById("totalReports")
            .textContent = myItems.length;

        document.getElementById("totalClaims")
            .textContent = claims.length;

        document.getElementById("pendingClaims")
            .textContent = claims.filter(
                claim => claim.status === "pending"
            ).length;

        document.getElementById("resolvedReports")
            .textContent = myItems.filter(
                item => item.status === "resolved"
            ).length;

        // Display reported items

        myItemsList.replaceChildren();

        if (myItems.length === 0) {

            myItemsList.textContent =
                "You have not reported any items.";
        }

        myItems.forEach(item => {

            const card = document.createElement("article");

            card.className = "item-card";

            addText(
                card,
                "span",
                item.type.toUpperCase(),
                "badge badge-" + item.type
            );

            addText(
                card,
                "span",
                item.status.toUpperCase(),
                "badge badge-" + item.status
            );

            addText(card, "h2", item.itemName);

            addText(card, "p", "Category: " + item.category);

            addText(card, "p", "Location: " + item.location);

            addText(card, "p", item.description);
            
            // Edit and Delete buttons

if (item.status === "open") {

    const actions = document.createElement("div");

    actions.className = "item-actions";

    // Edit button

    const editButton = document.createElement("button");

    editButton.textContent = "Edit";

    editButton.className = "btn btn-edit";

    editButton.addEventListener("click", () => {

        window.location.href =
            "/report.html?edit=" + encodeURIComponent(item._id);

    });

    // Delete button

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";

    deleteButton.className = "btn btn-delete";

    deleteButton.addEventListener("click", () => {

        deleteItem(item._id);

    });

    actions.appendChild(editButton);

    actions.appendChild(deleteButton);

    card.appendChild(actions);
}

            myItemsList.appendChild(card);
        });

        // Display submitted claims

        myClaimsList.replaceChildren();

        if (claims.length === 0) {

            myClaimsList.textContent =
                "You have not submitted any claims.";
        }

        claims.forEach(claim => {

            const card = document.createElement("article");

            card.className = "item-card";

            addText(
                card,
                "span",
                claim.status.toUpperCase(),
                "badge badge-" + claim.status
            );

            addText(
                card,
                "h2",
                claim.item?.itemName || "Unavailable Item"
            );

            addText(
                card,
                "p",
                "Description: " + claim.description
            );

            addText(
                card,
                "p",
                "Location: " +
                (claim.item?.location || "Unavailable")
            );

            myClaimsList.appendChild(card);
        });

        message.textContent = "";

    } catch (error) {

        message.textContent =
            error.message + ". Try refreshing or logging in again.";

        message.className = "error-message";
    }
}

// Load dashboard when page opens

loadDashboard();
// Delete reported item

async function deleteItem(itemId) {

    const confirmed = confirm(
        "Are you sure you want to delete this item?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            "/items/" + itemId,
            "DELETE"
        );

        alert("Item deleted successfully!");

        loadDashboard();

    } catch (error) {

        alert(error.message);

    }
}