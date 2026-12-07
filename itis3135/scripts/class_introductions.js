/*
    Classmates page
    Loads every introduction from the class server and shows a card for each:
    picture, name, mascot (adjective + animal, with their divider),
    their site link and when they last updated.
    The search box filters cards, and the menu changes the sort order.
*/

const API_URL = "https://intro-form.tommyhost.ing/";

const grid = document.getElementById("classmate-grid");
const statusText = document.getElementById("classmate-status");
const searchBox = document.getElementById("classmate-search");
const sortMenu = document.getElementById("classmate-sort");

let classmates = [];


/* ---------- helpers ---------- */

function clean(text) {
    return typeof text === "string" ? text.trim() : "";
}

// use the picture as-is if it's embedded data or a full link;
// otherwise treat it as relative to that person's JSON file
function pictureSource(img, jsonUrl) {
    const source = clean(img);
    if (!source) {
        return "";
    }
    if (source.startsWith("data:image") || source.startsWith("https://") || source.startsWith("http://")) {
        return source;
    }
    try {
        return new URL(source, jsonUrl).href;
    } catch (error) {
        return "";
    }
}

function formatDate(isoText) {
    const date = new Date(isoText);
    if (Number.isNaN(date.getTime())) {
        return "";
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// turns one server record into the fields this page uses
function toClassmate(username, record) {
    const data = record.introductionData || {};
    const first = clean(data.firstName);
    const last = clean(data.lastName);
    const nickname = clean(data.nickname);
    const adjective = clean(data.adjectives);
    const animal = clean(data.animal);

    return {
        username: username,
        first: first,
        last: last,
        nickname: nickname,
        fullName: [first, nickname ? "\"" + nickname + "\"" : "", last].filter(Boolean).join(" ") || username,
        mascot: [adjective, animal].filter(Boolean).join(" "),
        divider: clean(data.prettyNameDivider) || "|",
        quote: clean(data.quote),
        quoteAuthor: clean(data.quoteAuthor),
        picture: pictureSource(data.img, record.jsonUrl),
        site: clean(record.baseSiteUrl),
        updated: clean(record.lastUpdated)
    };
}


/* ---------- building cards ---------- */

function makeCard(person) {
    const card = document.createElement("article");
    card.className = "classmate-card";

    const figure = document.createElement("figure");
    if (person.picture) {
        const picture = document.createElement("img");
        picture.src = person.picture;
        picture.alt = "Introduction photo of " + person.fullName;
        picture.width = 240;
        picture.height = 240;
        picture.loading = "lazy";
        figure.append(picture);
    } else {
        // no picture submitted: show their initials instead
        const initials = document.createElement("p");
        initials.className = "classmate-initials";
        initials.textContent = (person.first.charAt(0) + person.last.charAt(0)).toUpperCase() || "?";
        figure.append(initials);
    }
    card.append(figure);

    const name = document.createElement("h4");
    name.textContent = person.fullName;
    card.append(name);

    if (person.mascot) {
        const mascot = document.createElement("p");
        mascot.className = "classmate-mascot";
        mascot.textContent = person.divider + " " + person.mascot;
        card.append(mascot);
    }

    if (person.quote) {
        const quote = document.createElement("blockquote");
        quote.textContent = person.quote;
        card.append(quote);
        if (person.quoteAuthor) {
            const author = document.createElement("p");
            author.className = "classmate-quote-author";
            author.textContent = "- " + person.quoteAuthor;
            card.append(author);
        }
    }

    const details = document.createElement("p");
    details.className = "classmate-details";
    const updated = formatDate(person.updated);
    details.textContent = updated ? "Updated " + updated : "";
    if (person.site) {
        const link = document.createElement("a");
        link.href = person.site;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Visit site";
        if (updated) {
            details.append(" · ");
        }
        details.append(link);
    }
    card.append(details);

    return card;
}

function showClassmates() {
    const search = searchBox.value.trim().toLowerCase();

    let list = classmates.filter(function (person) {
        const text = (person.fullName + " " + person.mascot + " " + person.username).toLowerCase();
        return text.includes(search);
    });

    if (sortMenu.value === "newest") {
        list.sort(function (a, b) {
            return b.updated.localeCompare(a.updated);
        });
    } else if (sortMenu.value === "animal") {
        list.sort(function (a, b) {
            return a.mascot.split(" ").pop().localeCompare(b.mascot.split(" ").pop());
        });
    } else {
        list.sort(function (a, b) {
            return (a.last + a.first).localeCompare(b.last + b.first);
        });
    }

    grid.replaceChildren(...list.map(makeCard));
    statusText.textContent = list.length === classmates.length
        ? "Showing all " + classmates.length + " classmates."
        : "Showing " + list.length + " of " + classmates.length + " classmates.";
}


/* ---------- loading ---------- */

async function loadClassmates() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("Server answered " + response.status);
        }
        const all = await response.json();

        classmates = Object.keys(all).map(function (username) {
            return toClassmate(username, all[username]);
        });
        showClassmates();
    } catch (error) {
        statusText.textContent = "Sorry, the class introductions couldn't be loaded right now. Please try again later.";
    }
}

searchBox.addEventListener("input", showClassmates);
sortMenu.addEventListener("change", showClassmates);
loadClassmates();
