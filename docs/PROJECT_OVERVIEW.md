# Project Overview

## Purpose

The **Shoes Business Management System** digitizes and centralizes operations for a shoe business operating across two primary sales channels:

- **Wholesale Sales:** Bulk orders to businesses and wholesale buyers.
- **Retail Sales:** Individual pair sales processed via a fast Point of Sale (POS) interface.

## Initial Release Scope

1. Manager Dashboard
2. Cashier Dashboard
3. Products Management (categories, brands, sizes, colors, SKUs, wholesale & retail pricing)
4. Inventory Management (stock in/out, adjustments, movement history, low-stock alerts, damaged/returned stock)
5. Purchasing Management (suppliers, purchase orders, goods receiving, landed costs, supplier balances)
6. Wholesale & Retail Sales
7. POS System
8. Customers Management
9. Payments (cash, mobile money, partial/split payments, receivables/payables)
10. Expenses
11. Financial Reports & Profit/Loss
12. Authentication & User Management (Manager & Cashier roles only)

## Core Business Rules

- Every shoe product supports multiple variants (size + color) with unique SKUs and independent stock levels.
- Wholesale and retail prices are tracked separately.
- Inventory increases only upon confirmed goods receiving and decreases upon completed sales; every change is logged in stock movements.
- Partial payments and outstanding customer/supplier balances are tracked accurately.
- Additional purchasing costs (shipping, transport) are factored into true product cost and profit calculations.
- Invalid stock reductions and duplicate transactions are prevented, and key operations are recorded in audit logs.

> *Detailed module specifications will be added as each module is built.*
