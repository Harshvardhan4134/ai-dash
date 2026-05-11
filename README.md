Guardian AI Dashboard (Prototype)

Next.js + Tailwind dashboard UI for AI moderation & risk intelligence.

### What’s included

- `Overview`, `Raw Data Analyzer`, `Manual Output & Results`, `Integrations`, `Policy Engine`, `Reports & Audit`
- **Functional prototype flows** using `localStorage`:
  - Alerts dropdown + mark read
  - Profile panel (role + mode switch)
  - Policy create/edit (persisted)
  - Raw Analyzer run → Results (persisted) + History tab

### Tech

- Next.js App Router
- Tailwind CSS v4
- No external UI libs (small in-house `Card`, `Button`, `Modal`, `Dropdown`, `Toast`)

## Getting Started

Install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Deploy on Vercel

- Import the repo in Vercel
- Framework: **Next.js**
- Build command: `npm run build`
- Output: (auto)

This repo is Vercel-ready out of the box.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
