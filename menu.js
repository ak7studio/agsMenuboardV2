/**
 * ==========================================================
 * AGS MENU BOARD V2
 * menu.js
 * ----------------------------------------------------------
 * Part A
 * Load Menu
 * Session Detection
 * Render Menu
 * ==========================================================
 */

let menuItems = [];
let currentSession = "";

// Auto refresh every 5 minutes
const REFRESH_INTERVAL = 5 * 60 * 1000;

document.addEventListener("DOMContentLoaded", init);

/* ==========================================================
   INIT
========================================================== */

function init() {

    currentSession = getCurrentSession();

    updateSessionTitle();

    loadMenu();

    setInterval(loadMenu, REFRESH_INTERVAL);

}

/* ==========================================================
   LOAD MENU
========================================================== */

function loadMenu() {

    showLoading();

    google.script.run

        .withSuccessHandler(function (response) {

            hideLoading();

            if (!response.success) {

                console.error(response.message);

                return;

            }

            menuItems = response.data;

            renderMenu();

        })

        .withFailureHandler(function (error) {

            hideLoading();

            console.error(error);

        })

        .apiGetMenuItems();

}

/* ==========================================================
   CURRENT SESSION
========================================================== */

function getCurrentSession() {

    const hour = new Date().getHours();

    if (hour >= 4 && hour < 11)
        return "Morning";

    if (hour >= 11 && hour < 16)
        return "Lunch";

    return "Evening";

}

/* ==========================================================
   TITLE
========================================================== */

function updateSessionTitle() {

    document.getElementById("sessionTitle")
        .textContent =
        currentSession.toUpperCase() + " MENU";

}

/* ==========================================================
   RENDER MENU
========================================================== */

function renderMenu() {

    const grid =
        document.getElementById("menuGrid");

    grid.innerHTML = "";

    const items = menuItems

        .filter(item => {

            if (!item.IsActive)
                return false;

            if (item.MenuAvail === "All Day")
                return true;

            return item.MenuAvail === currentSession;

        })

        .sort(function (a, b) {

            return Number(a.DisplayOrder) -
                Number(b.DisplayOrder);

        });

    if (items.length === 0) {

        showEmptyMessage();

        return;

    }

    items.forEach(function (item) {

        grid.appendChild(
            createMenuCard(item)
        );

    });

}

/* ==========================================================
   CREATE MENU CARD
========================================================== */

function createMenuCard(item) {

    const card = document.createElement("div");

    card.className = "menu-card";

    const image = item.ImageURL
        ? `
            <div class="menu-image">
                <img
                    src="${item.ImageURL}"
                    alt="${item.ItemNameEn}">
            </div>
          `
        : `
            <div class="menu-image placeholder">
                <i class="bi bi-image"></i>
            </div>
          `;

    card.innerHTML = `

        ${image}

        <div class="menu-content">

            <div class="menu-name-kn">

                ${item.ItemNameKn}

            </div>

            <div class="menu-name-en">

                ${item.ItemNameEn}

            </div>

            <div class="menu-footer">

                <div class="menu-price">

                    ₹${Number(item.SellingPrice).toFixed(0)}

                </div>

                <div class="menu-unit">

                    ${item.Unit}

                </div>

            </div>

        </div>

    `;

    return card;

}

/* ==========================================================
   LOADING
========================================================== */

function showLoading() {

    document
        .getElementById("loadingOverlay")
        .style.display = "flex";

}

function hideLoading() {

    document
        .getElementById("loadingOverlay")
        .style.display = "none";

}

/* ==========================================================
   EMPTY MENU
========================================================== */

function showEmptyMessage() {

    const grid =
        document.getElementById("menuGrid");

    grid.innerHTML = `

        <div class="empty-menu">

            <i class="bi bi-emoji-frown display-1"></i>

            <h2>

                No Menu Available

            </h2>

            <p>

                Please check back later.

            </p>

        </div>

    `;

}