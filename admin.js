/**
 * ==========================================================
 * AGS MENU BOARD V2
 * admin.js
 * ----------------------------------------------------------
 * Part A
 * Initialization
 * Loading
 * Dashboard
 * Table Rendering
 * ==========================================================
 */

let menuItems = [];

let currentItem = null;

let menuModal = null;

document.addEventListener("DOMContentLoaded", init);

/* ==========================================================
   INIT
========================================================== */

function init() {

    menuModal = new bootstrap.Modal(
        document.getElementById("menuModal")
    );

    registerEvents();

    loadDashboard();

    loadMenu();

}

/* ==========================================================
   EVENTS
========================================================== */

function registerEvents() {

    document
        .getElementById("btnRefresh")
        .addEventListener("click", loadMenu);

    document
        .getElementById("btnNewItem")
        .addEventListener("click", newMenuItem);

    document
        .getElementById("txtSearch")
        .addEventListener("keyup", searchMenu);

    document
        .getElementById("ddlCategory")
        .addEventListener("change", filterCategory);

    document
        .getElementById("ImageURL")
        .addEventListener("keyup", previewImage);

    document
        .getElementById("btnSave")
        .addEventListener("click", saveMenuItem);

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

                showToast(response.message);

                return;

            }

            menuItems = response.data;

            renderTable();

            populateCategoryFilter();

        })
        .withFailureHandler(function (error) {

            hideLoading();

            showToast(error.message);

        })
        .apiGetMenuItems();

}

/* ==========================================================
   LOAD DASHBOARD
========================================================== */

function loadDashboard() {

    google.script.run
        .withSuccessHandler(function (response) {

            if (!response.success)
                return;

            const d = response.data;

            document.getElementById("totalItems").textContent =
                d.totalItems;

            document.getElementById("activeItems").textContent =
                d.activeItems;

            document.getElementById("inactiveItems").textContent =
                d.inactiveItems;

            document.getElementById("breakfastItems").textContent =
                d.breakfast;

            document.getElementById("lunchItems").textContent =
                d.lunch;

            document.getElementById("eveningItems").textContent =
                d.evening;

        })
        .apiDashboard();

}

/* ==========================================================
   TABLE
========================================================== */

function renderTable() {

    const tbody =
        document.getElementById("menuTableBody");

    tbody.innerHTML = "";

    menuItems.forEach(function (item, index) {

        tbody.appendChild(createRow(item, index));

    });

}

/* ==========================================================
   CREATE TABLE ROW
========================================================== */

function createRow(item, index) {

    const tr = document.createElement("tr");

    const image = item.ImageURL
        ? `<img src="${item.ImageURL}"
                 class="rounded"
                 width="50"
                 height="50"
                 style="object-fit:cover;">`
        : `<div class="text-secondary">
                <i class="bi bi-image"></i>
           </div>`;

    const status = item.IsActive
        ? `<span class="badge bg-success">Active</span>`
        : `<span class="badge bg-danger">Inactive</span>`;

    tr.innerHTML = `

        <td>${index + 1}</td>

        <td>${image}</td>

        <td>${item.ItemNameEn}</td>

        <td>${item.ItemNameKn}</td>

        <td>${item.Category}</td>

        <td>${item.MenuAvail}</td>

        <td>₹${Number(item.SellingPrice).toFixed(2)}</td>

        <td>${item.Qty}</td>

        <td>${status}</td>

        <td>

            <button
                class="btn btn-sm btn-primary me-1"
                onclick="editMenuItem('${item.MenuItemID}')">

                <i class="bi bi-pencil"></i>

            </button>

            <button
                class="btn btn-sm btn-danger me-1"
                onclick="deleteMenuItem('${item.MenuItemID}')">

                <i class="bi bi-trash"></i>

            </button>

            <button
                class="btn btn-sm btn-warning"
                onclick="toggleActive('${item.MenuItemID}')">

                <i class="bi bi-check2-circle"></i>

            </button>

        </td>

    `;

    return tr;

}

/* ==========================================================
   SEARCH
========================================================== */

function searchMenu() {

    const keyword =
        document
            .getElementById("txtSearch")
            .value
            .toLowerCase();

    const filtered = menuItems.filter(item => {

        return (
            String(item.ItemNameEn).toLowerCase().includes(keyword) ||
            String(item.ItemNameKn).toLowerCase().includes(keyword) ||
            String(item.Category).toLowerCase().includes(keyword) ||
            String(item.MenuAvail).toLowerCase().includes(keyword)
        );

    });

    renderFilteredTable(filtered);

}

/* ==========================================================
   CATEGORY FILTER
========================================================== */

function filterCategory() {

    const category =
        document
            .getElementById("ddlCategory")
            .value;

    if (category === "All") {

        renderTable();

        return;

    }

    const filtered = menuItems.filter(item =>
        item.Category === category
    );

    renderFilteredTable(filtered);

}

/* ==========================================================
   RENDER FILTERED TABLE
========================================================== */

function renderFilteredTable(items) {

    const tbody =
        document.getElementById("menuTableBody");

    tbody.innerHTML = "";

    items.forEach(function (item, index) {

        tbody.appendChild(
            createRow(item, index)
        );

    });

}

/* ==========================================================
   CATEGORY DROPDOWN
========================================================== */

function populateCategoryFilter() {

    const ddl =
        document.getElementById("ddlCategory");

    const current =
        ddl.value;

    ddl.innerHTML =
        `<option value="All">All Categories</option>`;

    const categories =
        [...new Set(menuItems.map(x => x.Category))]
            .sort();

    categories.forEach(function (category) {

        ddl.innerHTML +=
            `<option value="${category}">
            ${category}
        </option>`;

    });

    ddl.value = current || "All";

}

/* ==========================================================
   IMAGE PREVIEW
========================================================== */

function previewImage() {

    const url =
        document
            .getElementById("ImageURL")
            .value
            .trim();

    const img =
        document
            .getElementById("imgPreview");

    if (!url) {

        img.classList.add("d-none");

        img.src = "";

        return;

    }

    img.src = url;

    img.classList.remove("d-none");

}

/* ==========================================================
   LOADING
========================================================== */

function showLoading() {

    document
        .getElementById("loadingOverlay")
        .classList
        .remove("d-none");

}

function hideLoading() {

    document
        .getElementById("loadingOverlay")
        .classList
        .add("d-none");

}

/* ==========================================================
   TOAST
========================================================== */

function showToast(message) {

    document
        .querySelector("#toastMessage .toast-body")
        .textContent = message;

    const toast =
        new bootstrap.Toast(
            document.getElementById("toastMessage")
        );

    toast.show();

}

/* ==========================================================
   NEW MENU ITEM
========================================================== */

function newMenuItem() {

    currentItem = null;

    clearForm();

    menuModal.show();

}

/* ==========================================================
   EDIT MENU ITEM
========================================================== */

function editMenuItem(menuItemId) {

    currentItem =
        menuItems.find(x => x.MenuItemID === menuItemId);

    if (!currentItem)
        return;

    setValue("MenuItemID", currentItem.MenuItemID);
    setValue("ItemNameEn", currentItem.ItemNameEn);
    setValue("ItemNameKn", currentItem.ItemNameKn);
    setValue("Category", currentItem.Category);
    setValue("MenuAvail", currentItem.MenuAvail);
    setValue("Unit", currentItem.Unit);
    setValue("SellingPrice", currentItem.SellingPrice);
    setValue("DisplayOrder", currentItem.DisplayOrder);
    setValue("Qty", currentItem.Qty);
    setValue("ImageURL", currentItem.ImageURL);

    document.getElementById("IsActive").checked =
        currentItem.IsActive;

    previewImage();

    menuModal.show();

}

/* ==========================================================
   SAVE
========================================================== */

function saveMenuItem() {

    const item = {

        MenuItemID: getValue("MenuItemID"),

        ItemNameEn: getValue("ItemNameEn"),

        ItemNameKn: getValue("ItemNameKn"),

        Category: getValue("Category"),

        MenuAvail: getValue("MenuAvail"),

        Unit: getValue("Unit"),

        SellingPrice: Number(getValue("SellingPrice")),

        DisplayOrder: Number(getValue("DisplayOrder")),

        Qty: Number(getValue("Qty")),

        ImageURL: getValue("ImageURL"),

        IsActive: document.getElementById("IsActive").checked

    };

    showLoading();

    if (item.MenuItemID) {

        google.script.run
            .withSuccessHandler(onSaveSuccess)
            .withFailureHandler(onSaveFailure)
            .apiUpdateMenuItem(item);

    } else {

        google.script.run
            .withSuccessHandler(onSaveSuccess)
            .withFailureHandler(onSaveFailure)
            .apiCreateMenuItem(item);

    }

}

function onSaveSuccess(response){

    hideLoading();

    if(!response.success){

        showToast(response.message);

        return;

    }

    menuModal.hide();

    loadMenu();

    loadDashboard();

    showToast(response.data);

}

function onSaveFailure(error){

    hideLoading();

    showToast(error.message);

}

/* ==========================================================
   DELETE
========================================================== */

function deleteMenuItem(menuItemId) {

    if (!confirm("Delete this menu item?"))
        return;

    showLoading();

    google.script.run

        .withSuccessHandler(function (response) {

            hideLoading();

            if (!response.success) {

                showToast(response.message);

                return;

            }

            loadMenu();

            loadDashboard();

            showToast(response.data);

        })

        .withFailureHandler(function (error) {

            hideLoading();

            showToast(error.message);

        })

        .apiDeleteMenuItem(menuItemId);

}

/* ==========================================================
   TOGGLE ACTIVE
========================================================== */

function toggleActive(menuItemId) {

    google.script.run

        .withSuccessHandler(function () {

            loadMenu();

            loadDashboard();

        })

        .apiToggleActive(menuItemId);

}

/* ==========================================================
   FORM HELPERS
========================================================== */

function clearForm() {

    document.getElementById("menuForm").reset();

    setValue("MenuItemID", "");

    document
        .getElementById("imgPreview")
        .classList
        .add("d-none");

}

function getValue(id) {

    return document
        .getElementById(id)
        .value
        .trim();

}

function setValue(id, value) {

    document
        .getElementById(id)
        .value = value || "";

}