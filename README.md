# ID WORKING

**Your Identity. Verified Faster.**

ID WORKING is a demonstration prototype for a digital identity-document submission and application-status experience. It is designed to show how a person could create a demo account, submit an identity-document application, and view its status in a simple interface.

> **Prototype and safety notice:** This repository contains a demonstration only. Identity checks, account authentication, and application review/status changes are simulated in the browser. The project is not connected to Nigeria's NIMC/NIN verification systems, ME Network, ME PASS, or a production identity-verification provider. Do not enter real NINs, identity documents, passwords, or other sensitive personal information. Use fictional test data only.

## Demo features

- Landing page describing the ID WORKING concept.
- Demo account registration and sign-in flow.
- Sample application records and status labels.
- Identity-document application form for demonstration purposes.
- Dashboard and profile views.
- Sample records marked as demo data in the interface.
- Browser-local storage for prototype account and application data.

## Technology

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

## Requirements

- Node.js (a current supported LTS release is recommended)
- npm

## Run locally

1. Download or clone this repository.
2. Open a terminal in the project directory (the directory containing `package.json`).
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite in your browser.

## Demo sign-in

The app provides a built-in demo sign-in option. If entering credentials manually, the demo account shown in the application is:

- Email: `demo@idworking.app`
- Password: `demo123`

These are public demonstration credentials, not a secure account. Do not reuse this password elsewhere.

## Useful commands

```bash
npm run dev       # Start the local development server
npm run build     # Create a production build in dist/
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
npm run typecheck # Run the TypeScript check
```

## Data handling and limitations

- The prototype stores demo user and application records in the browser's `localStorage`.
- The current demo authentication stores the entered password in browser-local storage. This is not secure authentication and must not be used for real accounts.
- Uploaded document images are held temporarily in memory for the current browser session; this is not a secure document-storage or verification workflow.
- No real identity verification, automated NIN lookup, human review service, blockchain transaction, or ME Network integration is implemented in this source code.
- A production service would require a secure backend, proper authentication, encrypted and access-controlled document handling, privacy/legal review, audit logging, and an authorized identity-verification integration.

## Repository contents

- `src/` — React application, pages, components, types, and helper modules.
- `index.html` — Vite HTML entry point.
- `package.json` / `package-lock.json` — dependencies and npm scripts.
- `vite.config.ts`, `tsconfig*.json`, `tailwind.config.js`, `postcss.config.js` — build and tooling configuration.

## Project status

This is a hackathon/demo prototype. The published Bolt-hosted application is a separate deployment; this repository contains the source code needed to install and run the prototype locally.
