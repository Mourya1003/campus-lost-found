const itemsList = document.getElementById("itemsList");
const message = document.getElementById("message");

// Create status badges

function createBadge(text, className) {

    const badge = document.createElement("span");

    badge.textContent = text;
    badge.className = "badge " + className;

    return badge;
}

// Display item details

function addDetail(card, label, value) {

    const paragraph = document.createElement("p");

    paragraph.textContent = label + ": " + value;

    card.appendChild(paragraph);
}

// Load items from MongoDB

async function loadItems(query = "") {

    try {

        message.textContent = "Loading items...";
        message.className = "";

        const items = await apiRequest("/items" + query);

        // Retrieve existing claims

        let myClaims = [];
        let claimsLoaded = true;

        const user = getToken() ? getUser() : null;

        if (getToken()) {

            try {

                const result = await apiRequest("/claims/mine");

                myClaims = Array.isArray(result)
                    ? result
                    : result.claims;

                if (!Array.isArray(myClaims)) {
                    throw new Error("Invalid claims response");
                }

            } catch (error) {

                claimsLoaded = false;

                console.error(error.message);

            }
        }

        itemsList.replaceChildren();

        if (items.length === 0) {

            message.textContent = "No items found.";

            return;
        }

        message.textContent = items.length + " items found";

        if (!claimsLoaded) {

            message.textContent +=
                " — Unable to load claim status. Refresh or login again.";
        }

        items.forEach(item => {

            const card = document.createElement("article");

            card.className = "item-card";

            // Display image

            if (item.image && /^https?:\/\//i.test(item.image)) {

                const image = document.createElement("img");

                image.src = item.image;
                image.alt = item.itemName;
                image.className = "item-image";

                card.appendChild(image);
            }

            // Lost or Found badge

            card.appendChild(
                createBadge(
                    item.type.toUpperCase(),
                    "badge-" + item.type
                )
            );

            // Open or Resolved badge

            card.appendChild(
                createBadge(
                    item.status.toUpperCase(),
                    "badge-" + item.status
                )
            );

            // Item name

            const heading = document.createElement("h2");

            heading.textContent = item.itemName;

            card.appendChild(heading);

            // Item details

            addDetail(card, "Category", item.category);

            addDetail(card, "Description", item.description);

            addDetail(card, "Location", item.location);

            addDetail(
                card,
                "Date",
                new Date(item.date).toLocaleDateString("en-IN")
            );

            // Check item owner

            const ownerId =
                item.reportedBy?._id || item.reportedBy;

            // Check whether the user has already claimed the item

            const existingClaim = myClaims.find(claim => {

                const claimItemId =
                    claim.item?._id || claim.item;

                return String(claimItemId) === String(item._id);

            });

            // Display existing claim status

            if (existingClaim) {

                const statusButton =
                    document.createElement("button");

                statusButton.className =
                    "btn claim-btn claim-" + existingClaim.status;

                statusButton.textContent =
                    "Claim " + existingClaim.status.toUpperCase();

                statusButton.disabled = true;

                card.appendChild(statusButton);

            }

            // Display Submit Claim button

            else if (
                claimsLoaded &&
                item.status === "open" &&
                (!user || String(ownerId) !== String(user.id))
            ) {

                const claimButton =
                    document.createElement("button");

                claimButton.textContent = "Submit Claim";

                claimButton.className =
                    "btn btn-primary claim-btn";

                claimButton.addEventListener("click", () => {

                    submitClaim(item._id, claimButton, query);

                });

                card.appendChild(claimButton);
            }

            itemsList.appendChild(card);

        });

    } catch (error) {

        message.textContent = error.message;

        message.className = "error-message";
    }
}

// Load items when page opens

if (itemsList) {

    loadItems();
}

// Search and Filter Functionality

const filterForm = document.getElementById("filterForm");

if (filterForm) {

    filterForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const search =
            document.getElementById("search").value.trim();

        const type =
            document.getElementById("type").value;

        const category =
            document.getElementById("category").value;

        const location =
            document.getElementById("location").value.trim();

        const sort =
            document.getElementById("sort").value;

        const params = new URLSearchParams();

        if (search) {
            params.set("search", search);
        }

        if (type) {
            params.set("type", type);
        }

        if (category) {
            params.set("category", category);
        }

        if (location) {
            params.set("location", location);
        }

        if (sort) {
            params.set("sort", sort);
        }

        loadItems("?" + params.toString());

    });

    filterForm.addEventListener("reset", () => {

        loadItems();

    });
}

// Submit Claim Function

async function submitClaim(itemId, claimButton, query = "") {

    // Check authentication

    if (!getToken()) {

        alert("Please login before submitting a claim.");

        window.location.href = "/login.html";

        return;
    }

    // Get claim description

    const description = prompt(
        "Explain why you are claiming this item:"
    );

    if (description === null) {
        return;
    }

    if (!description.trim()) {

        alert("Please enter a valid description.");

        return;
    }

    try {

        claimButton.disabled = true;

        claimButton.textContent = "Submitting...";

        await apiRequest(
            "/claims",
            "POST",
            {
                item: itemId,
                description: description.trim()
            }
        );

        // Update button after successful submission

        claimButton.textContent = "Claim PENDING";

        claimButton.className =
            "btn claim-btn claim-pending";

        alert("Claim submitted successfully!");

        alert("Your claim is awaiting administrator approval.");

    } catch (error) {

        claimButton.disabled = false;

        claimButton.textContent = "Submit Claim";

        alert(error.message);

        // Refresh claim status if already claimed

        if (error.message.toLowerCase().includes("already claimed")) {

            loadItems(query);
        }
    }
}