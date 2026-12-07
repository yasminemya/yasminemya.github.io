/*
    components.js
    Loads the shared header and footer from the components folder into every
    page, so they only have to be edited in one place. Then it marks the
    current page's menu link so visitors can see where they are.

    Based on the fetch() + innerHTML pattern from MDN:
    https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch
*/

// fetch one component file and swap the placeholder div for it
async function loadComponent(placeholderId, filePath) {
    const placeholder = document.getElementById(placeholderId);
    if (!placeholder) {
        return;
    }
    try {
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error(filePath + " answered " + response.status);
        }
        placeholder.outerHTML = await response.text();
    } catch (error) {
        placeholder.textContent = "Yappy Cat";
    }
}

// highlight the menu link for the page we're on
function markCurrentPage() {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll("#site-header nav a").forEach(function (link) {
        if (link.getAttribute("href") === currentFile) {
            link.setAttribute("aria-current", "page");
        }
    });
}

async function loadSharedParts() {
    await Promise.all([
        loadComponent("site-header-slot", "components/header.html"),
        loadComponent("site-footer-slot", "components/footer.html")
    ]);
    markCurrentPage();
}

loadSharedParts();
