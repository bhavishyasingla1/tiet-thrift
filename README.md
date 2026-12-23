# TIET Thrift

**A second-hand marketplace for Thapar University students.** Sell what you don't need, buy what you do, and keep it on campus.

**[See the demo](https://tiet-thrift.vercel.app)**

![TIET Thrift home page with search and categories](docs/screenshots/home.jpg)

> The demo is an early design preview. The home page works, but some links inside it do not, and the items shown are samples.

## Features in the code

- Sign in with a `@thapar.edu` Google account, or with a code sent by email
- Create, edit and delete listings with photos
- Search and filter by category, price and tags
- Message the seller on WhatsApp with a ready-made text
- A dashboard for your own listings

## Run it on your computer

You need [Node.js](https://nodejs.org/) 20 or newer and a free [Supabase](https://supabase.com/) project.

```bash
git clone https://github.com/bhavishyasingla1/tiet-thrift.git
cd tiet-thrift
npm install
cp .env.example .env.local
```

1. Put your Supabase URL and anon key in `.env.local`. This file is ignored by git, so your keys stay private.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor to make the tables.
3. Start it with `npm run dev` and open `http://localhost:3000`.

## Built with

Next.js, TypeScript, Tailwind CSS and Supabase (sign-in, database and photo storage). Hosted on Vercel.

| Path | What it holds |
|---|---|
| `src/app/` | Pages: home, listings, login, dashboard |
| `src/lib/` | Supabase, sign-in and listing functions |
| `supabase/schema.sql` | Database tables and rules |

## License

[MIT](LICENSE)

---

Made by [Bhavishya Singla](https://bhavishyasingla.com). I build things with AI and show you how. [GitHub](https://github.com/bhavishyasingla1) · [LinkedIn](https://www.linkedin.com/in/bhavishyasingla1/)
