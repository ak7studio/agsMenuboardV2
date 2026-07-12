/**
 * ==========================================================
 * AGS MENU BOARD V2
 * Code.gs
 * ----------------------------------------------------------
 * Purpose:
 * Entry point for the Web App.
 * This file should contain ONLY routing and API wrappers.
 *
 * Business logic belongs in:
 *     MenuService.gs
 *
 * Utility methods belong in:
 *     Utils.gs
 * ==========================================================
 */

const CONFIG = {
  APP_NAME: "AGS Menu Admin V2",
  MENU_SHEET: "MenuItems"
};

/* ==========================================================
   WEB APP
========================================================== */

function doGet(e) {

  const page = (e && e.parameter.page) || "admin";

  switch (page) {

    case "menu":
      return HtmlService
        .createHtmlOutputFromFile("menu")
        .setTitle("AGS Menu Display");

    case "admin":
    default:
      return HtmlService
        .createHtmlOutputFromFile("admin")
        .setTitle(CONFIG.APP_NAME);
  }
}

/* ==========================================================
   MENU API
========================================================== */

/**
 * Returns all menu items.
 */
function apiGetMenuItems() {
  try {

    return successResponse(
      MenuService.getAllMenuItems()
    );

  } catch (err) {

    return errorResponse(err);

  }
}

/**
 * Returns one menu item.
 */
function apiGetMenuItem(menuItemId) {

  try {

    return successResponse(
      MenuService.getMenuItem(menuItemId)
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/**
 * Creates a new menu item.
 */
function apiCreateMenuItem(item) {

  try {

    MenuService.createMenuItem(item);

    return successResponse(
      "Menu item created successfully."
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/**
 * Updates an existing menu item.
 */
function apiUpdateMenuItem(item) {

  try {

    MenuService.updateMenuItem(item);

    return successResponse(
      "Menu item updated successfully."
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/**
 * Deletes a menu item.
 */
function apiDeleteMenuItem(menuItemId) {

  try {

    MenuService.deleteMenuItem(menuItemId);

    return successResponse(
      "Menu item deleted successfully."
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/**
 * Toggle Active/Inactive
 */
function apiToggleActive(menuItemId) {

  try {

    MenuService.toggleActive(menuItemId);

    return successResponse(
      "Status updated."
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/**
 * Search menu.
 */
function apiSearchMenu(keyword) {

  try {

    return successResponse(
      MenuService.searchMenu(keyword)
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/**
 * Filter by category.
 */
function apiFilterCategory(category) {

  try {

    return successResponse(
      MenuService.filterCategory(category)
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/**
 * Dashboard statistics.
 */
function apiDashboard() {

  try {

    return successResponse(
      MenuService.getDashboard()
    );

  } catch (err) {

    return errorResponse(err);

  }

}

/* ==========================================================
   RESPONSE HELPERS
========================================================== */

function successResponse(data) {

  return {
    success: true,
    data: data,
    timestamp: new Date()
  };

}

function errorResponse(error) {

  Logger.log(error);

  return {
    success: false,
    message: error.toString(),
    timestamp: new Date()
  };

}