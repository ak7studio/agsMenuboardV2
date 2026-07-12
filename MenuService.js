/**
 * ==========================================================
 * AGS MENU BOARD V2
 * MenuService.gs
 * ----------------------------------------------------------
 * Business Logic for MenuItems
 * ==========================================================
 */

var MenuService = {};

/**
 * Returns MenuItems sheet.
 */
MenuService.getSheet = function () {
  return Utils.getSheet(CONFIG.MENU_SHEET);
};

/**
 * Returns all menu items.
 */
MenuService.getAllMenuItems = function () {

  const sheet = MenuService.getSheet();

  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    return [];
  }

  const headers = Utils.getHeaders(sheet);

  const values = sheet
    .getRange(2, 1, lastRow - 1, headers.length)
    .getValues();

  const items = values.map(row => Utils.rowToObject(headers, row));

  items.sort((a, b) => {
    return Number(a.DisplayOrder || 0) - Number(b.DisplayOrder || 0);
  });

  return items;
};

/**
 * Returns a single menu item by MenuItemID.
 */
MenuService.getMenuItem = function (menuItemId) {

  const items = MenuService.getAllMenuItems();

  const item = items.find(i => i.MenuItemID === menuItemId);

  if (!item) {
    throw new Error("Menu item not found: " + menuItemId);
  }

  return item;
};

/**
 * ==========================================================
 * Create Menu Item
 * ==========================================================
 */
MenuService.createMenuItem = function (item) {

  const sheet = MenuService.getSheet();
  const headers = Utils.getHeaders(sheet);

  // Generate Menu ID if not supplied
  if (!item.MenuItemID || item.MenuItemID === "") {
    item.MenuItemID = Utils.generateNextId(sheet, "MENU");
  }

  // Validation
  if (!item.ItemNameEn)
    throw new Error("English Name is required.");

  if (!item.ItemNameKn)
    throw new Error("Kannada Name is required.");

  if (!item.Category)
    throw new Error("Category is required.");

  if (!item.MenuAvail)
    throw new Error("Menu Availability is required.");

  if (item.SellingPrice === "" || item.SellingPrice == null)
    throw new Error("Selling Price is required.");

  if (item.DisplayOrder === "" || item.DisplayOrder == null)
    item.DisplayOrder = sheet.getLastRow();

  if (item.Qty === "" || item.Qty == null)
    item.Qty = 0;

  if (!item.ImageURL)
    item.ImageURL = "";

  if (item.IsActive == null)
    item.IsActive = true;

  const row = Utils.objectToRow(headers, item);

  sheet.appendRow(row);

  return item;
};


/**
 * ==========================================================
 * Update Menu Item
 * ==========================================================
 */
MenuService.updateMenuItem = function (item) {

  const sheet = MenuService.getSheet();

  const headers = Utils.getHeaders(sheet);

  const rowNumber = Utils.findRowById(
    sheet,
    "MenuItemID",
    item.MenuItemID
  );

  if (!rowNumber)
    throw new Error("Menu Item not found.");

  const row = Utils.objectToRow(headers, item);

  sheet
    .getRange(rowNumber, 1, 1, headers.length)
    .setValues([row]);

  return item;
};


/**
 * ==========================================================
 * Delete Menu Item
 * ==========================================================
 */
MenuService.deleteMenuItem = function (menuItemId) {

  const sheet = MenuService.getSheet();

  const rowNumber = Utils.findRowById(
    sheet,
    "MenuItemID",
    menuItemId
  );

  if (!rowNumber)
    throw new Error("Menu Item not found.");

  sheet.deleteRow(rowNumber);

  return true;
};

/**
 * ==========================================================
 * Search Menu
 * ==========================================================
 */
MenuService.searchMenu = function (keyword) {

  if (!keyword)
    return MenuService.getAllMenuItems();

  keyword = keyword.toString().trim().toLowerCase();

  return MenuService.getAllMenuItems().filter(item => {

    return (
      String(item.ItemNameEn || "").toLowerCase().includes(keyword) ||
      String(item.ItemNameKn || "").toLowerCase().includes(keyword) ||
      String(item.Category || "").toLowerCase().includes(keyword) ||
      String(item.MenuAvail || "").toLowerCase().includes(keyword)
    );

  });

};


/**
 * ==========================================================
 * Filter Category
 * ==========================================================
 */
MenuService.filterCategory = function (category) {

  if (!category || category === "All")
    return MenuService.getAllMenuItems();

  return MenuService
    .getAllMenuItems()
    .filter(item => item.Category === category);

};


/**
 * ==========================================================
 * Toggle Active
 * ==========================================================
 */
MenuService.toggleActive = function (menuItemId) {

  const sheet = MenuService.getSheet();

  const headers = Utils.getHeaders(sheet);

  const rowNumber = Utils.findRowById(
    sheet,
    "MenuItemID",
    menuItemId
  );

  if (!rowNumber)
    throw new Error("Menu Item not found.");

  const values = sheet
    .getRange(rowNumber, 1, 1, headers.length)
    .getValues()[0];

  const item = Utils.rowToObject(headers, values);

  item.IsActive = !(
    item.IsActive === true ||
    String(item.IsActive).toUpperCase() === "TRUE"
  );

  const row = Utils.objectToRow(headers, item);

  sheet
    .getRange(rowNumber, 1, 1, headers.length)
    .setValues([row]);

  return item.IsActive;
};


/**
 * ==========================================================
 * Dashboard Statistics
 * ==========================================================
 */
MenuService.getDashboard = function () {

  const items = MenuService.getAllMenuItems();

  const dashboard = {

    totalItems: items.length,

    activeItems:
      items.filter(i => i.IsActive === true).length,

    inactiveItems:
      items.filter(i => i.IsActive !== true).length,

    breakfast:
      items.filter(i => i.Category === "Breakfast").length,

    lunch:
      items.filter(i => i.Category === "Lunch").length,

    evening:
      items.filter(i => i.Category === "Evening").length

  };

  return dashboard;

};