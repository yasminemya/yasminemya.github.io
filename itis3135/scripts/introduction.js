/*
    Introduction Form
    - Submit: checks required fields, then replaces the form with an
      introduction page built from the answers.
    - Reset: puts back the original (prefilled) values and courses.
    - Clear: empties every field so the placeholders show.
    - Add Course / Delete: adds or removes course rows.
*/

const formElement = document.getElementById("form");
const formArea = document.getElementById("form-area");
const coursesBox = document.getElementById("courses");
const addCourseButton = document.getElementById("add-course");
const clearButton = document.getElementById("clear-form");
const pictureInput = document.getElementById("picture");
const defaultPicture = document.getElementById("default-picture").getAttribute("src");

// saved copy so Reset can put the original courses back
const originalCourses = coursesBox.innerHTML;
const footerLinks = document.getElementById("footer-links");


/* ---------- helpers ---------- */

// makes typed text safe to put inside HTML
function escapeHTML(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function value(id) {
    return document.getElementById(id).value.trim();
}

// 2026-09-01 -> 9/1/2026
function formatDate(isoDate) {
    const parts = isoDate.split("-");
    if (parts.length !== 3) {
        return isoDate;
    }
    return Number(parts[1]) + "/" + Number(parts[2]) + "/" + parts[0];
}

function padNumber(number) {
    return String(number).padStart(2, "0");
}


/* ---------- courses ---------- */

function addDeleteButton(row) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "delete-course";
    button.textContent = "Delete";
    row.appendChild(button);
}

function addCourse() {
    const row = document.createElement("div");
    row.className = "course-row";

    const fields = [
        ["department", "Dept (ITIS)", "Department"],
        ["courseNumber", "Number (3135)", "Course number"],
        ["courseTitle", "Course name", "Course name"],
        ["reasonForTaking", "Why you're taking it", "Reason for taking"]
    ];

    fields.forEach(function (field) {
        const input = document.createElement("input");
        input.type = "text";
        input.name = field[0];
        input.placeholder = field[1];
        input.setAttribute("aria-label", field[2]);
        input.required = true;
        row.appendChild(input);
    });

    addDeleteButton(row);
    coursesBox.appendChild(row);
    row.querySelector("input").focus();
}

// one listener handles every Delete button, including new ones
function handleCourseClick(event) {
    if (event.target.classList.contains("delete-course")) {
        event.target.closest(".course-row").remove();
    }
}


/* ---------- reset and clear ---------- */

function resetForm() {
    // the browser resets typed values; put the original course rows back too
    setTimeout(function () {
        coursesBox.innerHTML = originalCourses;
    }, 0);
}

function clearForm() {
    formElement.querySelectorAll("input, textarea").forEach(function (input) {
        input.value = "";
    });
}


/* ---------- submit: build the introduction ---------- */

// forCode = true leaves out the "start over" link (used by Generate HTML)
function buildIntroduction(pictureSource, forCode) {
    const startOverLink = forCode
        ? ""
        : `
        <p>
            <a href="#" id="start-over">Reset and fill out the form again</a>
        </p>
`;
    const first = value("firstName");
    const middle = value("middleName");
    const nickname = value("nickname");
    const last = value("lastName");

    let fullName = first;
    if (middle) {
        fullName += " " + middle;
    }
    if (nickname) {
        fullName += " \"" + nickname + "\"";
    }
    fullName += " " + last;

    const mascot = (value("adjectives") + " " + value("animal")).trim();
    const initials = first.charAt(0).toUpperCase() + last.charAt(0).toUpperCase();

    const courseItems = Array.from(coursesBox.querySelectorAll(".course-row")).map(function (row) {
        const get = function (name) {
            return escapeHTML(row.querySelector("[name='" + name + "']").value.trim());
        };
        return `
                <li>
                    <strong>${get("department")} ${get("courseNumber")} - ${get("courseTitle")}</strong>
                    <ol>
                        <li>
                            ${get("reasonForTaking")}
                        </li>
                    </ol>
                </li>
`;
    }).join("");

    const interestItems = [1, 2, 3, 4, 5].map(function (number) {
        return `
                <div class="interest-item">
                    <span>${padNumber(number)}</span>
                    ${escapeHTML(value("interest" + number))}
                </div>
`;
    }).join("");

    const translation = value("quoteTranslation");
    const quoteLine = translation
        ? `- ${escapeHTML(value("quoteAuthor"))}: "${escapeHTML(translation)}"`
        : `- ${escapeHTML(value("quoteAuthor"))}`;

    let extras = "";
    if (value("funnyItem")) {
        extras += `
            <p>
                <strong>Funny/Interesting Item to Remember Me by:</strong>
                ${escapeHTML(value("funnyItem"))}
            </p>
`;
    }
    if (value("somethingToShare")) {
        extras += `
            <p>
                <strong>I'd Also Like to Share:</strong>
                ${escapeHTML(value("somethingToShare"))}
            </p>
`;
    }
    const extrasSection = extras
        ? `
        <section class="fun-section">

            <h3>A Little More About Me</h3>
${extras}
        </section>
`
        : "";

    return `
        <section class="page-hero">

            <div class="pixel-label">
                <span class="dot"></span>
                GET TO KNOW ME
            </div>

            <h3>Hi, I'm ${escapeHTML(first)}.</h3>

            <p>
                A little bit about me, my interests, and what I'm working toward.
            </p>

        </section>


        <section class="profile-layout">

            <div class="profile-image-card">

                <div class="image-label">
                    PROFILE
                </div>

                <figure>
                    <img
                        src="${escapeHTML(pictureSource)}"
                        alt="${escapeHTML(value("pictureAlt"))}">

                    <figcaption class="pixel-caption">
                        ${escapeHTML(value("caption"))}
                    </figcaption>
                </figure>

            </div>


            <div class="profile-content">

                <div class="content-block">

                    <span class="mini-number">01</span>

                    <h3>Who I Am</h3>

                    <h4 class="display-name">
                        ${escapeHTML(fullName)} ${escapeHTML(value("prettyNameDivider"))} ${escapeHTML(mascot)}
                    </h4>

                    <p>
                        ${escapeHTML(value("statement"))}
                    </p>

                </div>


                <div class="content-block">

                    <span class="mini-number">02</span>

                    <h3>My Background</h3>

                    <p>
                        <strong>Personal Background:</strong>
                        ${escapeHTML(value("personalBackground"))}
                    </p>

                    <p>
                        <strong>Professional Background:</strong>
                        ${escapeHTML(value("professionalBackground"))}
                    </p>

                    <p>
                        <strong>Academic Background:</strong>
                        ${escapeHTML(value("academicBackground"))}
                    </p>

                </div>


                <div class="content-block">

                    <span class="mini-number">03</span>

                    <h3>My Work Setup</h3>

                    <p>
                        <strong>Primary Work Computer:</strong>
                        ${escapeHTML(value("primaryWorkComputer"))}
                    </p>

                    <p>
                        <strong>Primary Work Location:</strong>
                        ${escapeHTML(value("primaryWorkLocation"))}
                    </p>

                    <p>
                        <strong>Alternate Computer &amp; Location:</strong>
                        ${escapeHTML(value("alternateComputerLocation"))}
                    </p>

                </div>


                <div class="content-block">

                    <span class="mini-number">04</span>

                    <h3>Why Computer Science?</h3>

                    <p>
                        ${escapeHTML(value("whyComputerScience"))}
                    </p>

                </div>


                <div class="content-block">

                    <span class="mini-number">05</span>

                    <h3>My Goals</h3>

                    <p>
                        ${escapeHTML(value("goals"))}
                    </p>

                </div>

            </div>

        </section>


        <section class="interest-section">

            <div class="section-heading">
                <span class="pixel-line"></span>
                <h3>My Interests</h3>
                <span class="pixel-line"></span>
            </div>

            <div class="interest-grid">
${interestItems}
            </div>

        </section>


        <section class="course-section">

            <div class="section-heading">
                <span class="pixel-line"></span>
                <h3>Courses I'm Taking, &amp; Why</h3>
                <span class="pixel-line"></span>
            </div>

            <ol>
${courseItems}
            </ol>

        </section>


        <section class="quote-section">

            <div class="section-heading">
                <span class="pixel-line"></span>
                <h3>A Quote I Like</h3>
                <span class="pixel-line"></span>
            </div>

            <blockquote title="${escapeHTML(translation)}">
                ${escapeHTML(value("quote"))}
            </blockquote>

            <p class="quote-translation">
                ${quoteLine}
            </p>

        </section>

${extrasSection}

        <section class="course-note">

            <div class="note-icon">!</div>

            <div>
                <h3>One More Thing</h3>

                <p>
                    ${escapeHTML(value("acknowledgment"))}
                    <em>- ${escapeHTML(initials)} ${escapeHTML(formatDate(value("acknowledgmentDate")))}</em>
                </p>
            </div>

        </section>
${startOverLink}`;
}

// footer links come from the Links fields
function buildFooterLinks() {
    const links = [];
    for (let number = 1; number <= 6; number += 1) {
        const label = value("link" + number + "Label");
        const url = value("link" + number + "Url");
        if (label && url) {
            links.push(`
            <a href="${escapeHTML(url)}">
                ${escapeHTML(label)}
            </a>
`);
        }
    }
    return links.join(`
            <span>|</span>
`);
}

function showIntroduction(pictureSource) {
    const introduction = buildIntroduction(pictureSource);
    footerLinks.innerHTML = buildFooterLinks();
    formArea.innerHTML = introduction;
    window.scrollTo(0, 0);
}

function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading

    // don't continue until every required field is filled in
    if (!formElement.checkValidity()) {
        formElement.reportValidity();
        return;
    }

    // use the uploaded picture if there is one, otherwise the original
    const file = pictureInput.files[0];
    if (file) {
        const reader = new FileReader();
        reader.addEventListener("load", function () {
            showIntroduction(reader.result);
        });
        reader.readAsDataURL(file);
    } else {
        showIntroduction(defaultPicture);
    }
}

// "Reset and fill out the form again" link on the results page
function startOver(event) {
    if (event.target.id !== "start-over") {
        return;
    }
    event.preventDefault();
    window.location.reload();
}


/* ---------- Generate HTML / JSON / XML ---------- */

// picture path for the generated code: the uploaded file's name, or the original image
function pictureForCode() {
    const file = pictureInput.files[0];
    return file ? "images/" + file.name : defaultPicture;
}

// all the form answers, using the keys from the assignment's data model
function gatherData() {
    const courses = Array.from(coursesBox.querySelectorAll(".course-row")).map(function (row) {
        const get = function (name) {
            return row.querySelector("[name='" + name + "']").value.trim();
        };
        return {
            department: get("department"),
            courseNumber: get("courseNumber"),
            courseTitle: get("courseTitle"),
            reasonForTaking: get("reasonForTaking")
        };
    });

    const footerLinksData = [];
    for (let number = 1; number <= 6; number += 1) {
        const label = value("link" + number + "Label");
        const url = value("link" + number + "Url");
        if (label || url) {
            footerLinksData.push({ label: label, url: url });
        }
    }

    return {
        firstName: value("firstName"),
        middleName: value("middleName"),
        nickname: value("nickname"),
        lastName: value("lastName"),
        acknowledgment: value("acknowledgment"),
        acknowledgmentDate: formatDate(value("acknowledgmentDate")),
        prettyNameDivider: value("prettyNameDivider"),
        adjectives: value("adjectives"),
        animal: value("animal"),
        img: pictureForCode(),
        pictureAlt: value("pictureAlt"),
        caption: value("caption"),
        personalInfo: {
            statement: value("statement"),
            personalBackground: value("personalBackground"),
            professionalBackground: value("professionalBackground"),
            academicBackground: value("academicBackground"),
            primaryWorkComputer: value("primaryWorkComputer"),
            primaryWorkLocation: value("primaryWorkLocation"),
            alternateComputerLocation: value("alternateComputerLocation"),
            whyComputerScience: value("whyComputerScience"),
            goals: value("goals")
        },
        interests: [1, 2, 3, 4, 5].map(function (number) {
            return value("interest" + number);
        }),
        courses: courses,
        quote: value("quote"),
        quoteTranslation: value("quoteTranslation"),
        quoteAuthor: value("quoteAuthor"),
        funnyItem: value("funnyItem"),
        somethingToShare: value("somethingToShare"),
        footerLinks: footerLinksData
    };
}

// makes text safe to put inside XML tags
function escapeXML(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

// turns a value into indented XML; arrays repeat the singular tag name
function toXML(tag, data, indent) {
    const pad = "    ".repeat(indent);
    if (Array.isArray(data)) {
        const itemTag = {
            courses: "course",
            footerLinks: "link",
            interests: "interest"
        }[tag] || "item";
        const items = data.map(function (item) {
            return toXML(itemTag, item, indent + 1);
        }).join("\n");
        return `${pad}<${tag}>\n${items}\n${pad}</${tag}>`;
    }
    if (data !== null && typeof data === "object") {
        const children = Object.keys(data).map(function (key) {
            return toXML(key, data[key], indent + 1);
        }).join("\n");
        return `${pad}<${tag}>\n${children}\n${pad}</${tag}>`;
    }
    return `${pad}<${tag}>${escapeXML(data)}</${tag}>`;
}

// adds (or updates) a labeled text box under the form, in HTML, JSON, XML order
function showCode(kind, code) {
    const output = document.getElementById("code-output");
    const id = "code-" + kind.toLowerCase();
    let section = document.getElementById(id);

    if (!section) {
        section = document.createElement("section");
        section.id = id;
        section.dataset.order = ["HTML", "JSON", "XML"].indexOf(kind);
        section.innerHTML = `
            <h3>Generated ${kind}</h3>
            <label for="${id}-text">Raw ${kind} code (copy it from here):</label>
            <textarea id="${id}-text" readonly></textarea>
        `;
        const after = Array.from(output.children).find(function (child) {
            return Number(child.dataset.order) > Number(section.dataset.order);
        });
        output.insertBefore(section, after || null);
    }

    const box = section.querySelector("textarea");
    box.value = code;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
}

function generateHTML() {
    const main = `<h2 class="page-title">Introduction Form</h2>\n` +
        buildIntroduction(pictureForCode(), true);
    showCode("HTML", "<main>\n\n        " + main.trim() + "\n\n    </main>");
}

function generateJSON() {
    showCode("JSON", JSON.stringify(gatherData(), null, 2));
}

function generateXML() {
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + toXML("introduction", gatherData(), 0);
    showCode("XML", xml);
}


/* ---------- hook everything up ---------- */

document.getElementById("generate-html").addEventListener("click", generateHTML);
document.getElementById("generate-json").addEventListener("click", generateJSON);
document.getElementById("generate-xml").addEventListener("click", generateXML);
formElement.addEventListener("submit", handleSubmit);
formElement.addEventListener("reset", resetForm);
clearButton.addEventListener("click", clearForm);
addCourseButton.addEventListener("click", addCourse);
coursesBox.addEventListener("click", handleCourseClick);
formArea.addEventListener("click", startOver);
