/*
    menu.js - Tea Menu page
    Dynamic feature 1: filter buttons show only hot teas, iced teas or sweets.
    Dynamic feature 2: "Add to order" buttons build an order with a live total.
*/

const filterButtons = document.querySelectorAll("#menu-filters button");
const menuItems = document.querySelectorAll("#tea-menu article");
const orderList = document.getElementById("order-list");
const orderTotal = document.getElementById("order-total");
const clearOrderButton = document.getElementById("clear-order");

// the order, keyed by item name: { name, price, quantity }
const order = {};


/* ---------- feature 1: filtering ---------- */

function filterMenu(category) {
    menuItems.forEach(function (item) {
        const matches = category === "all" || item.dataset.category === category;
        item.hidden = !matches;
    });

    // show which filter is on, for sighted and screen-reader users
    filterButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.filter === category));
    });
}

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        filterMenu(button.dataset.filter);
    });
});


/* ---------- feature 2: order builder ---------- */

function formatPrice(amount) {
    return "$" + amount.toFixed(2);
}

function showOrder() {
    const names = Object.keys(order);
    orderList.replaceChildren();

    if (names.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "Nothing yet. Add a tea or a sweet from the menu.";
        orderList.append(empty);
        orderTotal.textContent = formatPrice(0);
        clearOrderButton.disabled = true;
        return;
    }

    let total = 0;
    names.forEach(function (name) {
        const line = order[name];
        total += line.price * line.quantity;

        const row = document.createElement("li");
        row.textContent = line.quantity + " × " + name + " — " + formatPrice(line.price * line.quantity) + " ";

        // a small button to take one away
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "−";
        removeButton.setAttribute("aria-label", "Remove one " + name);
        removeButton.addEventListener("click", function () {
            changeQuantity(name, line.price, -1);
        });
        row.append(removeButton);
        orderList.append(row);
    });

    orderTotal.textContent = formatPrice(total);
    clearOrderButton.disabled = false;
}

function changeQuantity(name, price, amount) {
    if (!order[name]) {
        order[name] = { price: price, quantity: 0 };
    }
    order[name].quantity += amount;
    if (order[name].quantity <= 0) {
        delete order[name];
    }
    showOrder();
}

// put an "Add to order" button in every menu item
menuItems.forEach(function (item) {
    const name = item.querySelector("h4").firstChild.textContent.trim();
    const price = Number(item.dataset.price);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "Add to order";
    addButton.setAttribute("aria-label", "Add " + name + " to order");
    addButton.addEventListener("click", function () {
        changeQuantity(name, price, 1);
    });
    item.append(addButton);
});

clearOrderButton.addEventListener("click", function () {
    Object.keys(order).forEach(function (name) {
        delete order[name];
    });
    showOrder();
});

filterMenu("all");
showOrder();
