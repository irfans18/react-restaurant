# Foody Restaurant Frontend

A production-ready React + TypeScript + Vite frontend for the Foody restaurant marketplace. The app implements the MVP guide, Foody Swagger contract, and the reference UI screens supplied in `/docs`.

## ✨ Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS 4.0 with shadcn/ui primitives
- React Router v6
- TanStack Query for server state
- React Context for Auth, Cart, and Filters
- Axios, Zod, Day.js

## 📁 Key Structure
```
src/
  app/            # Router + providers
  components/     # shadcn/ui + common components
  context/        # Auth, Cart, Filter contexts
  pages/          # Home, Restaurant, Cart, Checkout, Orders, Auth, Profile
  services/       # Axios + React Query hooks
  types/          # Swagger-aligned models
```

## ⚙️ Environment
Create a `.env` file (or `.env.local`) with the API base URL if different from the default production endpoint.
```
VITE_API_BASE_URL=https://foody-api-xi.vercel.app
```

## 🚀 Setup
```bash
bun install
bun run dev
```
Visit `http://localhost:5173`.

## �� Recommended Checks
```bash
bun run lint
bun run build
```

## ☁️ Deploying to Vercel
1. Connect the repository to Vercel.
2. Set `VITE_API_BASE_URL` under Project → Settings → Environment Variables.
3. Build command: `bun run build`
4. Output directory: `dist`

## 📄 Documentation
- Functional requirements: `docs/MVP_Guide_Restaurant_Web_Frontend-2.pdf`
- API reference: `docs/foody-swagger.json`
- UI references: `docs/ui/desktop/*`
