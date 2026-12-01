const message = document.getElementById("message");

const claimsList = document.getElementById("claimsList");

const allItemsList = document.getElementById("allItems");

// Create text elements

function addText(parent, tag, text, className = "") {

    const element = document.createElement(tag);

    element.textContent = text;
    element.className = className;

    parent.appendChild(element);

    return element;
}

// Load administrator dashboard

async function loadAdminDashboard() {

    if (!getToken()) {

        alert("Please login first.");

        window.location.href = "/login.html";

        return;
    }

    try {

        message.textContent = "Loading admin dashboard...";
        message.className = "";

        // Verify administrator role with backend

        const result = await apiRequest("/auth/me");

        const user = result.user;

        if (user.role !== "admin") {

            alert("Access denied. Administrators only.");

            window.location.href = "/dashboard.html";

            return;
        }

        document.getElementById("welcomeMessage")
            .textContent = "Welcome, " + user.name + "!";

        // Retrieve items and claims

        const items = await apiRequest("/items");

        const claims = await apiRequest("/claims");

        // Calculate statistics

        document.getElementById("totalItems")
            .textContent = items.length;

        document.getElementById("totalClaims")
            .textContent = claims.length;

        document.getElementById("pendingClaims")
            .textContent = claims.filter(
                claim => claim.status === "pending"
            ).length;

        document.getElementById("resolvedItems")
            .textContent = items.filter(
                item => item.status === "resolved"
            ).length;

        // Display claims

        claimsList.replaceChildren();

        if (claims.length === 0) {

            claimsList.textContent = "No claims available.";
        }

        claims.forEach(claim => {

            const card = document.createElement("article");

            card.className = "item-card";

            // Claim status

            addText(
                card,
                "span",
                claim.status.toUpperCase(),
                "badge badge-" + claim.status
            );

            // Item details

            addText(
                card,
                "h2",
                claim.item?.itemName || "Unavailable Item"
            );

            // Claimant details

            addText(
                card,
                "p",
                "Claimed by: " +
                (claim.claimedBy?.name || "Unknown")
            );

            addText(
                card,
                "p",
                "Email: " +
                (claim.claimedBy?.email || "Unavailable")
            );

            addText(
                card,
                "p",
                "Description: " + claim.description
            );

            // Approve and Reject buttons

            if (claim.status === "pending") {

                const actions = document.createElement("div");

                actions.className = "item-actions";

                const approveButton =
                    document.createElement("button");

                approveButton.textContent = "Approve";

                approveButton.className = "btn btn-approve";

                approveButton.addEventListener("click", () => {

                    updateClaim(claim._id, "approved", actions);

                });

                const rejectButton =
                    document.createElement("button");

                rejectButton.textContent = "Reject";

                rejectButton.className = "btn btn-delete";

                rejectButton.addEventListener("click", () => {

                    updateClaim(claim._id, "rejected", actions);

                });

                actions.appendChild(approveButton);

                actions.appendChild(rejectButton);

                card.appendChild(actions);
            }

            claimsList.appendChild(card);
        });

        // Display all reported items

        allItemsList.replaceChildren();

        if (items.length === 0) {

            allItemsList.textContent = "No items available.";
        }

        items.forEach(item => {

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

            allItemsList.appendChild(card);

        });

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

        message.className = "error-message";
    }
}

// Approve or reject claim

async function updateClaim(claimId, status, actions) {

    const confirmed = confirm(
        "Are you sure you want this claim to be " + status + "?"
    );

    if (!confirmed) {
        return;
    }

    const buttons = actions.querySelectorAll("button");

    buttons.forEach(button => button.disabled = true);

    try {

        await apiRequest(
            "/claims/" + claimId + "/status",
            "PUT",
            {
                status: status
            }
        );

        alert("Claim " + status + " successfully!");

        await loadAdminDashboard();

    } catch (error) {

        alert(error.message);

        buttons.forEach(button => button.disabled = false);
    }
}

// Initialize admin dashboard

loadAdminDashboard();