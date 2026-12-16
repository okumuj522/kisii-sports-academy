# Kisii University & Regional Sports Academy (KUSA Sports Academy)

Official full-stack web platform for the **Kisii University & Regional Sports Academy**, founded by **Ocholla James**, serving Kisii University student-athletes and grassroots talent across Kisii County and the greater Gusii region.

## Features

- **Founder’s Spotlight**: Dedicated profile and vision of Founder & Academy Director **Ocholla James**.
- **5 Core Sports Programs**: Football (Soccer), Athletics (Track & Field), Basketball (5x5 & 3x3), Volleyball, and Rugby (7s & 15s) with live enrollment capacities, Kisii training venues, and coaching staff.
- **Fixtures, Trials & Results Calendar**: Filterable schedule across Kisii University Main Pitch, Gusii Stadium Tartan Track, and campus courts.
- **Athlete Registration & Tracking ID**: Online trial registration returning a unique tracking code (`KSA-2026-XXXX`) with live status lookup.
- **Athlete & Founder Admin Portal (`/portal`)**: JWT-authenticated portal where Founder **Ocholla James** can review registrations, invite athletes to trials, publish fixtures/news, and read inquiries.
- **Vercel-Ready Serverless Architecture**: Express API exposed via `api/index.js` + static frontend in `public/` with `vercel.json` rewrites.

## Local Development

```bash
npm install
cp .env.example .env
npm start
```

Open `http://localhost:3000` (and `http://localhost:3000/portal` for the Athlete/Admin Portal).

### Running Tests

```bash
npm test
```

## Default Seeded Accounts

- **Founder / Admin**: `ocholla@kisiisportsacademy.ke` (password configurable via `ADMIN_PASSWORD` in `.env`, default `KisiiAcademy2026!`)
- **Demo Athlete**: `brian.mokaya@kisiiuniversity.ac.ke` (default `Athlete2026!`)

> **Important**: Set `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in your Vercel project environment variables before production use. Note that on Vercel serverless without an external database, runtime writes use `/tmp` ephemeral storage; connect a managed database (e.g. Postgres/Turso) for multi-instance persistence.
