# AGS MenuBoard V2 – Apps Script-ready Emerald & Gold update

## Important Apps Script file naming
Google Apps Script server-side files use `.gs`. HTML templates and client-side CSS/JS partials are created as HTML files in the Apps Script editor.

## Files to create/replace
- Replace: `Code.gs`, `Utils.gs`, `MenuService.gs`, `admin.html`, `menu.html`
- Add: `AnnouncementService.gs`
- Add HTML partials: `admin_css.html`, `admin_js.html`, `menu_css.html`, `menu_js.html`

When creating HTML files in Apps Script, use the base names `admin_css`, `admin_js`, `menu_css`, and `menu_js` (the editor adds `.html`). Paste each matching file's contents. The page templates already include these partials with `HtmlService.createHtmlOutputFromFile(...)`.

## Before deployment
1. Make a copy/version backup of the current Apps Script project.
2. Confirm the spreadsheet is the same AGS spreadsheet and the `MenuItems` tab headers match the existing project.
3. Add/replace files as listed above. Do not delete unrelated project files.
4. Save and run the project’s available test functions, then open `?page=admin` and `?page=menu`.
5. Test menu reads, create/edit/delete, quick quantity/status updates, announcement creation, date visibility, Kannada rendering, and TV rotation.
6. Deploy a new version only after tests pass.

## New sheet
The announcement service creates `MenuAnnouncements` on first use with headers:
`AnnouncementID, Type, TitleKn, MessageKn, TitleEn, MessageEn, IsActive, StartDate, EndDate, DisplayOrder, CreatedAt, UpdatedAt`

## Behavior
- Kannada first, English second
- Up to 8 items per page, 4 columns × 2 rows on wide displays
- 11-second page rotation
- 5-minute data refresh
- Responsive tablet/mobile layout

## Access control
`?page=admin` and `?page=menu` are routes, not authenticated roles. Preserve and test your existing authorization separately. This patch does not create user authentication or role enforcement.

This is a prepared code package, not yet deployed to your live Apps Script project.
