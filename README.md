# Dutta Cycle & Sons

The shop website. Riders can browse without an account. Adding a cycle sends them through Google sign-in, then the cycle sits on their list. After payment, a bill is prepared for the same email.

## Stack

Next.js (React pages + a Node.js server), TypeScript, Tailwind, Prisma with SQLite, and NextAuth. One project is a better fit for a shop than a separate API: the catalog is real pages, and sign-in, the list, and bills stay in the same TypeScript code.

## Run it

```bash
npm install
npm run db:setup
npm run dev
```

Open http://localhost:3000

Workshop preview, until Google is connected:

- Rider: `customer@duttacycle.local` / `cycle123`
- Admin: `admin@duttacycle.local` / `admin123`

Set `ALLOW_DEMO_LOGIN=false` before the site is public.

## Google sign-in

1. In Google Cloud, create an OAuth client of type Web application.
2. Add this redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Put the client id and secret in `.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
4. Add your Gmail to `ADMIN_EMAILS` if that account should open the shop desk.
5. Restart `npm run dev`.

Adding a cycle then goes straight to Google. After sign-in, the cycle is on that person's list.

## Bills

- UPI: the rider pays your `STORE_UPI` id, enters the reference, and the bill is issued immediately.
- EMI, or pay at the shop: the bill is sent when you mark the order **Paid** on the shop desk.
- With SMTP filled in (`.env`), the bill is emailed. Without it, the bill is saved in `data/bills` and shown on the order page so you can print it or send it on WhatsApp.

## Shop desk

Sign in as an admin and open **Shop desk**. The desk is split into its own screens:

- **Cycles** — base price, selling price, video, 360° frames, and which services that cycle offers
- **Services** — the workshop services, then tick a different set on each cycle
- **Sales** — how many of each cycle sold online and at the counter
- **Counter bill** — a walk-in sale: ask for name and mobile, then send the bill on WhatsApp or by email
- **Online orders** — confirm EMI and pay-at-shop payments so the bill goes out

Change `STORE_UPI`, `STORE_ADDRESS`, `STORE_PHONE`, and `STORE_WHATSAPP` in `.env` before you share the site.
