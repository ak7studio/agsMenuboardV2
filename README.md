[AGS_README.md](https://github.com/user-attachments/files/35679336/AGS_README.md)
# AGS App --- Hotel Management & Operations

AGS App is a lightweight hotel operations and management application for
AGS Foods / AGS Hotel. It brings daily sales, shift-wise reconciliation,
expenses, menu management, vendor ledger, employee attendance, salary
payments and operational reporting into connected workflows.

The application is built around **AppSheet, Google Sheets and Google
Apps Script**. A Google Apps Script analytics API, described through
OpenAPI, connects structured ERP data to the **AGS LiveTracker Bot** for
business questions and reports.

> **Scope:** This README covers the AGS App ERP and analytics workflows
> only. POS billing and thermal-printer integration are excluded and are
> maintained as a separate workstream.

## Contents

-   [Overview](#overview)
-   [Technology stack](#technology-stack)
-   [Architecture](#architecture)
-   [Core modules](#core-modules)
-   [Data model](#data-model)
-   [Daily and shift sales workflow](#daily-and-shift-sales-workflow)
-   [Analytics API and AI reporting](#analytics-api-and-ai-reporting)
-   [Roles and access](#roles-and-access)
-   [Configuration and deployment](#configuration-and-deployment)
-   [Operational considerations](#operational-considerations)
-   [Roadmap](#roadmap)

## Overview

AGS App provides a mobile-friendly interface for capturing and reviewing
hotel operations, including:

-   Daily and shift-wise sales
-   Cash and digital payment collections
-   Operational and itemized expenses
-   Grocery vendor bills and settlements
-   Menu items, prices and availability
-   Production and procurement records
-   Employee attendance and shift tracking
-   Salary payments, advances and special payments
-   Business summaries and period-based analytics

Google Sheets is used as the operational data store, while AppSheet
provides the primary application interface.

## Technology stack

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Application UI          AppSheet                Mobile app, forms,
                                                  views, actions and user
                                                  workflows

  Data storage            Google Sheets           Operational tables and
                                                  business records

  Backend and automation  Google Apps Script      Data processing,
                                                  automation and API
                                                  endpoints

  API contract            OpenAPI                 Describes API
                                                  operations, parameters
                                                  and response structures

  AI reporting            Custom GPT --- AGS      Queries structured ERP
                          LiveTracker Bot         data and prepares
                                                  business reports
  -----------------------------------------------------------------------

## Architecture

``` text
Cashiers / Managers / Admin
            |
            v
        AppSheet
            |
            v
       Google Sheets
    (Operational Database)
            ^
            |
     Google Apps Script
      (Backend + API)
            |
            v
       OpenAPI API
            |
            v
   AGS LiveTracker Bot
   (Business Q&A / Reports)
```

### Component responsibilities

-   **AppSheet:** Captures and displays operational information for
    authorized users.
-   **Google Sheets:** Stores the records used by the app and reporting
    layer.
-   **Google Apps Script:** Implements backend logic, data retrieval,
    calculations, automation and API endpoints.
-   **OpenAPI:** Defines the API contract used by the connected GPT.
-   **AGS LiveTracker Bot:** Uses API responses to answer questions and
    prepare reports from available ERP data.

## Core modules

### 1. Daily Entry and Sales

The `DailyEntry` module consolidates daily business information,
including shift sales, expenses, procurement totals, notes and
submission metadata.

Sales are recorded by operational shift, including:

-   Early Morning
-   Morning
-   Evening

### 2. Shift Ledger

`ShiftLedger` stores shift-level collection and reconciliation
information, including:

-   Opening cash
-   Closing cash
-   Cash expenses
-   PhonePe collections
-   GPay collections
-   Shift sales
-   Shift identification and DailyEntry linkage
-   Record creation details

Shift records are associated with a DailyEntry using `EntryID` and
identified by `ShiftID`.

### 3. Expense Management

The expense workflow supports recording and reviewing operational costs.
Related tables include:

-   `ExpenseLineItems`
-   `CategoryMaster`
-   `ItemMaster`

The structure supports detailed expense records and category/item-based
analysis.

### 4. Grocery Vendor Ledger

`GroceryVendorLedger` tracks grocery vendor bills and payment settlement
information, including:

-   Date
-   Bill amount
-   Cash payment
-   UPI payment
-   Pending balance
-   Notes
-   Creation metadata

The analytics layer can expose summaries, payment splits, trends,
outstanding balances and transaction-level details, depending on the
deployed API response.

### 5. Menu Management

`MenuItems` maintains menu information used by hotel operations and menu
display workflows.

Known fields include:

-   `MenuItemID`
-   `ItemNameEn`
-   `ItemNameKn`
-   `MenuAvail`
-   `Category`
-   `Unit`
-   `SellingPrice`
-   `DisplayOrder`
-   `Qty`
-   `IsActive`

This supports Kannada and English item names, pricing, availability,
display order and active/inactive status.

### 6. Production and Procurement

Production-related records support tracking preparation quantities and
operational consumption. Procurement and expense records support
monitoring purchases and related costs. Units are maintained according
to the item being tracked, such as pieces, kilograms, litres and grams.

### 7. Employee Attendance

The `Attendance` table records employee attendance by date and shift.
Its fields include:

-   `AttendanceID`
-   `Date`
-   `EmployeeID`
-   `ShiftID`
-   `Status`
-   `CreatedBy`
-   `CreatedAt`

Attendance status values used by the application include `Present`,
`Absent`, `OT` and `HalfDay`.

Employee and shift master data are used to organize attendance records.

### 8. Salary Payments

`SalaryPayments` stores employee payment information, including:

-   Employee
-   Base salary
-   Special pay
-   Payment mode
-   Advance
-   Payment date
-   Balance payment
-   Creation metadata

This supports reviewing salary payments, advances and employee-wise
payment information.

### 9. Menu Display Board

The AGS menu display workflow supports showing menu information on an
Android TV. Requirements include Kannada and English menu presentations,
item prices, availability by time/shift and configurable background
images.

## Data model

The application uses Google Sheets tabs as its primary tables. Main
tables include:

  Table                   Purpose
  ----------------------- ----------------------------------------------------
  `DailyEntry`            Daily sales and expense consolidation
  `ShiftLedger`           Shift-wise collections and reconciliation
  `MenuItems`             Menu names, prices, availability and display order
  `ExpenseLineItems`      Detailed expense records
  `CategoryMaster`        Expense category master data
  `ItemMaster`            Expense item master data
  `GroceryVendorLedger`   Grocery vendor bills and settlements
  `Employees`             Employee master data
  `Attendance`            Employee attendance by date and shift
  `ShiftMaster`           Shift definitions
  `SalaryPayments`        Salary, advance and payment records
  `Users`                 Application user and access information

The deployed spreadsheet may contain additional supporting tables and
virtual columns.

## Daily and shift sales workflow

1.  A cashier records the relevant shift information in AppSheet.
2.  The shift record is associated with the relevant business date
    through `EntryID`.
3.  `ShiftLedger` stores opening/closing cash, expenses and digital
    payment collections.
4.  `DailyEntry` consolidates applicable shift sales and daily expenses.
5.  Managers review daily operational information through the app and
    reporting layer.

**Business date and record creation timestamp are different concepts.**
A shift record entered after midnight can still belong to the previous
business date when it is linked to that date's `EntryID`.

## Analytics API and AI reporting

AGS uses a Google Apps Script API to expose structured operational data
for reporting. The API is described using an OpenAPI schema and
connected to the AGS LiveTracker Bot.

The analytics layer is intended to support questions and reports
covering:

-   Sales summaries and trends
-   Expense summaries and transaction details
-   Menu sales and production information
-   Vendor and grocery ledger information
-   Employee and attendance information
-   Business health and dashboard metrics

The exact actions, filters and response fields depend on the currently
deployed Apps Script version and OpenAPI schema.

### Data accuracy

The AGS LiveTracker Bot reports information returned by the connected
API. Check reports against the underlying Google Sheets records when:

-   A date range returns no records
-   A report appears incomplete
-   A total does not reconcile with its component transactions
-   A field is missing or returned in an unexpected format

Use explicit start and end dates when exact calendar-month boundaries
are required.

## Roles and access

The application uses role-based access patterns for different
operational responsibilities. Roles configured in the app may include:

-   **Admin:** Administrative control and configuration.
-   **Master:** Management of permitted master data.
-   **Editor:** Operational data entry and updates within assigned
    permissions.

Actual access is determined by current AppSheet security filters,
expressions, actions and table permissions. Review those settings before
changing user roles or deploying changes.

## Configuration and deployment

This README documents the application architecture. Deployment values
and credentials should be maintained in the relevant Google and AppSheet
environments rather than committed to source control.

A typical maintenance workflow is:

1.  Update the relevant Google Sheet structure only when required.
2.  Update AppSheet table definitions and column settings after schema
    changes.
3.  Update Google Apps Script backend code and test affected functions.
4.  Deploy a new Apps Script version when API behavior changes.
5.  Update the OpenAPI schema when request parameters or response
    structures change.
6.  Test the connected AGS LiveTracker Bot against representative
    records and date ranges.
7.  Verify that existing app workflows continue to work.

### Secrets and sensitive data

Do not commit the following to GitHub:

-   API keys or access tokens
-   Passwords
-   Private spreadsheet data or customer/employee personal information
-   Service-account credentials
-   Sensitive deployment configuration

Use the appropriate platform settings or secure configuration mechanism
for secrets. Keep sample data anonymized.

## Operational considerations

-   Preserve stable keys such as `EntryID`, `MenuItemID`, `EmployeeID`
    and `AttendanceID`.
-   Avoid renaming Google Sheet headers without checking their use in
    Apps Script and AppSheet.
-   Treat business dates separately from `CreatedAt` timestamps.
-   Test date filters at month boundaries, including months with 28, 29,
    30 and 31 days.
-   Validate totals against transaction-level records.
-   Test changes with a small set of records before applying them to
    live workflows.
-   Keep a backup before making structural changes to production sheets
    or app formulas.

## Roadmap

Potential areas for continued development include:

-   Further automation of daily operational workflows
-   Expanded expense and vendor analytics
-   Improved employee and attendance reporting
-   Additional business performance dashboards
-   Continued improvements to API reliability and AI-assisted reporting

------------------------------------------------------------------------

## Project scope

This repository describes the **AGS App hotel management and ERP
workflows** built around AppSheet, Google Sheets and Google Apps Script.

**POS billing and thermal-printer integration are outside the scope of
this README and are maintained as a separate workstream.**
