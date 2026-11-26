# Internet Technologies

This project is a React and Express market website backed by MySQL. Public vendor profiles, products, event schedules, favourites, applications, feedback, and announcements use the API and database. New accounts are visitors; organisers approve stallholder applications before a business is listed.

## First-time setup

1. Install Node.js and MySQL.
2. Copy `.env.example` to `.env` and set your MySQL connection details and a long random `JWT_SECRET`. Do not commit `.env`.
3. Run `database/schema.sql` in MySQL Workbench. It creates the tables and inserts sample market details, vendors, products, and events. Change the single `market_settings` row to configure dates, venue, opening times, and entry price.
4. In one terminal, run `npm run server`.
5. In another terminal, run `npm run dev`, then open the local address printed by Vite.

## Existing database

Back up the database before changing its structure. Start `npm run server` once so the API can add the new consent, vendor, and event columns to the existing tables. Stop the server, run the updated `database/schema.sql` to create the products table and add sample data, then start the server and Vite again. The schema uses `CREATE TABLE IF NOT EXISTS`; it does not delete or replace existing records.

## Accounts and roles

Registration and login store password hashes in MySQL and use an HTTP-only session cookie. Visitors can save vendors and events, submit vendor feedback, and apply to become a stallholder. The organiser dashboard can approve or reject applications, create events, and publish announcements.

To create an organiser account, register it through the website and change that account's role in MySQL:

```sql
UPDATE users SET role = 'organiser' WHERE email = 'organiser@example.com';
```

Only assign the organiser role to trusted accounts. Stallholder access is granted after an organiser approves an application.

## Current prototype boundaries

The database-backed core workflows are implemented. Email delivery for password recovery, Apple sign-in, third-party maps/weather, online payments, and push notifications need external providers and credentials; the prototype does not claim those services are active.
