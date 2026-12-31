# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## Approving an organization

Anyone can request an account for their organization ([ADR-018](../../docs/adrs/018-roles-organization-approval-and-demo-accounts.md)). Confirming the email creates it as `pending`, and signing in only works after Havn approves it, outside the app: in Studio, open the `organizations` table and change `status` to `approved` or `rejected`.

Locally, Studio is at http://127.0.0.1:54323 and the confirmation emails arrive at http://127.0.0.1:54324. No real email is sent.

## Emails

`templates/confirmation.html` is the email sent after sign-up. Its images are in `apps/web/public/email` and load from the Auth Site URL, so publish the site before sending the template to a hosted project. They must be PNG, because Gmail does not show SVG.
