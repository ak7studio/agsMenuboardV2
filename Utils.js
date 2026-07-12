/**
 * ==========================================================
 * AGS MENU BOARD V2
 * Utils.gs
 * ==========================================================
 */

var Utils = {};

/**
 * Returns a sheet by name.
 */
Utils.getSheet = function (sheetName) {

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error("Sheet not found : " + sheetName);
  }

  return sheet;
};


/**
 * Returns header row.
 */
Utils.getHeaders = function (sheet) {

  const lastColumn = sheet.getLastColumn();

  return sheet
    .getRange(1, 1, 1, lastColumn)
    .getValues()[0];

};


/**
 * Converts row array to object.
 */
Utils.rowToObject = function (headers, row) {

  const obj = {};

  headers.forEach(function (header, index) {

    obj[header] = row[index];

  });

  return obj;

};


/**
 * Converts object back to row.
 */
Utils.objectToRow = function (headers, obj) {

  return headers.map(function (header) {

    return obj[header];

  });

};

/**
 * ==========================================================
 * Find Row By ID
 * ==========================================================
 */
Utils.findRowById = function (sheet, headerName, value) {

  const headers = Utils.getHeaders(sheet);

  const columnIndex = headers.indexOf(headerName);

  if (columnIndex === -1) {
    throw new Error("Header not found: " + headerName);
  }

  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    return null;
  }

  const values = sheet
    .getRange(2, columnIndex + 1, lastRow - 1, 1)
    .getValues();

  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]) === String(value)) {
      return i + 2; // Actual sheet row
    }
  }

  return null;
};


/**
 * ==========================================================
 * Generate Next ID
 * Example:
 * MENU001
 * MENU002
 * ==========================================================
 */
Utils.generateNextId = function (sheet, prefix) {

  const headers = Utils.getHeaders(sheet);

  const idColumn = headers.indexOf("MenuItemID");

  if (idColumn === -1) {
    throw new Error("MenuItemID column not found.");
  }

  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    return prefix + "001";
  }

  const ids = sheet
    .getRange(2, idColumn + 1, lastRow - 1, 1)
    .getValues()
    .flat()
    .filter(String);

  let max = 0;

  ids.forEach(function (id) {

    const number = parseInt(
      String(id).replace(prefix, ""),
      10
    );

    if (!isNaN(number) && number > max) {
      max = number;
    }

  });

  return prefix + String(max + 1).padStart(3, "0");

};


/**
 * ==========================================================
 * Is Empty
 * ==========================================================
 */
Utils.isEmpty = function (value) {

  return (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  );

};


/**
 * ==========================================================
 * Convert value to Boolean
 * ==========================================================
 */
Utils.toBoolean = function (value) {

  if (value === true || value === false) {
    return value;
  }

  return String(value).toUpperCase() === "TRUE";

};


/**
 * ==========================================================
 * Safe Number
 * ==========================================================
 */
Utils.toNumber = function (value) {

  const number = Number(value);

  return isNaN(number) ? 0 : number;

};