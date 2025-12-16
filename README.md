# Foody Restaurant Frontend

A production-ready React + TypeScript + Vite frontend for the Foody restaurant marketplace. The app implements the MVP guide, Foody Swagger contract, and the reference UI screens supplied in `/docs`.

## ✨ Tech Stack

- **React 19** + **TypeScript** (strict mode) + **Vite**
- **Tailwind CSS v4.1** with **shadcn/ui** primitives
- **React Router v7** for routing
- **TanStack Query (React Query)** 
- **React Context** for client-side state (Auth, Cart, Filters)
- **Axios** for HTTP requests
- **Zod** for form validation
- **Day.js** for date handling
- **React Hook Form** for form management

## 🎯 Features

### Authentication
- User registration and login
- Protected routes for authenticated users
- Profile management with update functionality
- Secure token storage in localStorage
- Auto-attach authentication token to API requests

### Restaurant Discovery
- Restaurant listing with pagination
- Advanced filtering (price range, rating, location, category)
- Search functionality with suggestions
- Recommended restaurants
- Category-based browsing

### Restaurant Details
- Detailed restaurant information
- Menu items with categories
- Product cards with add-to-cart functionality
- Customer reviews and ratings
- Review management (create, update, delete) with optimistic UI

### Shopping Cart
- Add, update, and remove items
- Real-time cart updates with optimistic UI
- Cart drawer for quick access
- Mobile cart summary
- Persistent cart state

### Checkout & Orders
- Secure checkout flow
- Order placement
- Order history with pagination
- Order status tracking
- Success page after order completion

### User Experience
- **Optimistic UI updates** for all mutations (instant feedback)
- Loading states and skeletons
- Error handling with graceful rollback
- Responsive design (mobile and desktop)
- Toast notifications for user actions

## 📁 Project Structure

```
react-restaurant/
├── docs/                          # Project documentation
│   ├── foody-swagger.json         # API contract and schemas
│   ├── MVP_Guide_Restaurant_Web_Frontend-2.pdf  # Functional requirements
│   ├── colors.png                 # Design color reference
│   ├── Typography.png             # Typography reference
│   └── ui/                        # UI mockups
│       ├── desktop/               # Desktop designs
│       └── mobile/                # Mobile designs
│
├── public/                        # Static assets
│   └── assets/                    # Images and logos
│
└── src/
    ├── app/                       # Application entry and routing
    │   ├── main.tsx              # App entry point
    │   ├── app-layout.tsx        # Main layout component
    │   └── router.tsx            # Route definitions
    │
    ├── components/               # Reusable components
    │   ├── common/              # Shared components
    │   │   ├── auth-layout.tsx
    │   │   ├── cart-drawer.tsx
    │   │   ├── category-filter.tsx
    │   │   ├── empty-state.tsx
    │   │   ├── error-element.tsx
    │   │   ├── filter-bar.tsx
    │   │   ├── loading-skeleton.tsx
    │   │   ├── mobile-cart-summary.tsx
    │   │   ├── my-account-layout.tsx
    │   │   ├── navbar.tsx
    │   │   ├── pagination.tsx
    │   │   ├── product-card.tsx
    │   │   ├── protected-route.tsx
    │   │   ├── restaurant-card.tsx
    │   │   ├── review-card.tsx
    │   │   ├── review-form-dialog.tsx
    │   │   └── search-suggestions.tsx
    │   └── ui/                   # shadcn/ui components
    │       ├── badge.tsx
    │       ├── button.tsx
    │       ├── card.tsx
    │       ├── dialog.tsx
    │       ├── input.tsx
    │       ├── password-input.tsx
    │       ├── select.tsx
    │       ├── separator.tsx
    │       ├── sheet.tsx
    │       ├── skeleton.tsx
    │       └── textarea.tsx
    │
    ├── context/                  # React Context providers
    │   ├── auth-context.tsx     # Authentication state
    │   ├── cart-context.tsx     # Shopping cart state
    │   └── filter-context.tsx   # Filter state
    │
    ├── pages/                    # Page components
    │   ├── Auth/
    │   │   ├── login.tsx
    │   │   └── register.tsx
    │   ├── Cart/
    │   │   └── index.tsx
    │   ├── Category/
    │   │   └── index.tsx
    │   ├── Checkout/
    │   │   └── index.tsx
    │   ├── Home/
    │   │   └── index.tsx
    │   ├── Orders/
    │   │   └── index.tsx
    │   ├── Profile/
    │   │   └── index.tsx
    │   ├── Restaurant/
    │   │   └── index.tsx
    │   └── Success/
    │       └── index.tsx
    │
    ├── services/                 # API services
    │   ├── api/
    │   │   └── axios.ts         # Axios instance configuration
    │   └── queries/              # TanStack Query hooks
    │       ├── cart.ts
    │       ├── menus.ts
    │       ├── orders.ts
    │       ├── restaurant-detail.ts
    │       ├── restaurants.ts
    │       ├── reviews.ts
    │       └── search.ts
    │
    ├── types/                    # TypeScript type definitions
    │   └── index.ts
    │
    ├── config/                   # Configuration files
    │   └── config.ts
    │
    ├── lib/                      # Utility functions
    │   └── utils.ts
    │
    ├── App.css                   # Global styles
    └── index.css                 # Tailwind CSS imports
```

## 🏗️ Architecture

### State Management

The application uses a hybrid state management approach:

- **React Context** for client-side UI state:
  - `AuthContext`: User authentication state, token management
  - `CartContext`: Shopping cart state and operations
  - `FilterContext`: Restaurant filtering state

- **TanStack Query** for server state:
  - All API data fetching and caching
  - Mutations with optimistic updates
  - Automatic refetching and cache invalidation

- **Local State** for component-specific UI state:
  - Form inputs, modals, dropdowns, etc.

### Optimistic UI Updates

All mutations implement optimistic UI updates for instant user feedback:

- **Cart Operations**: Add, update, remove items update UI immediately
- **Reviews**: Create, update, delete reviews with instant feedback
- **Orders**: Order placement shows immediate confirmation
- **Profile**: Profile updates reflect instantly

If a mutation fails, the UI automatically rolls back to the previous state with error notification.

### API Integration

- Axios instance configured with base URL from environment variables
- Automatic authentication token attachment
- Centralized error handling
- TypeScript types aligned with Swagger schemas
- One query file per domain for maintainability

## ⚙️ Environment Setup

Create a `.env` file (or `.env.local`) in the root directory:

```env
VITE_API_BASE_URL=https://foody-api-xi.vercel.app
```

The default API base URL is `https://foody-api-xi.vercel.app` if not specified.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd react-restaurant
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional if using default API):
```bash
cp .env.example .env  # If .env.example exists
# Or create .env manually with VITE_API_BASE_URL
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and visit `http://localhost:5173`

## 📜 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production (TypeScript check + Vite build)
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint to check code quality

## 🧪 Development Workflow

### Code Standards

- **TypeScript**: Strict mode enabled, use `type` instead of `interface`
- **File Naming**: 
  - Components: PascalCase (e.g., `RestaurantCard.tsx`)
  - Non-components: kebab-case (e.g., `restaurant-detail.ts`)
  - Hooks: kebab-case with `use-` prefix (e.g., `use-restaurant-query.ts`)
- **State Management**: React Context for UI state, TanStack Query for server state
- **Styling**: Tailwind CSS with shadcn/ui components
- **Forms**: React Hook Form with Zod validation

### Adding New Features

1. Create types in `src/types/index.ts` (reference Swagger schemas)
2. Add API queries in `src/services/queries/`
3. Create components in `src/components/common/` or `src/components/ui/`
4. Add pages in `src/pages/`
5. Update router in `src/app/router.tsx` if needed
6. Implement optimistic UI updates for all mutations

### Testing Changes

```bash
# Check for TypeScript errors
npm run build

# Check for linting errors
npm run lint

# Preview production build
npm run build
npm run preview
```

## ☁️ Deployment

### Deploying to Vercel

1. **Connect Repository**:
   - Go to [Vercel](https://vercel.com)
   - Import your Git repository

2. **Configure Environment Variables**:
   - Go to Project → Settings → Environment Variables
   - Add `VITE_API_BASE_URL` with your API URL

3. **Build Settings**:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Deploy**:
   - Vercel will automatically deploy on every push to main branch
   - Or manually trigger deployment from the dashboard

### Build Output

The production build creates an optimized bundle in the `dist/` directory:
- Minified JavaScript and CSS
- Optimized assets
- TypeScript type checking
- Tree-shaking for unused code

## 📄 Documentation References

- **API Contract**: `docs/foody-swagger.json` - Complete API endpoints, request/response schemas, and authentication requirements
- **Functional Requirements**: `docs/MVP_Guide_Restaurant_Web_Frontend-2.pdf` - Detailed feature specifications
- **Design References**: 
  - `docs/colors.png` - Color palette
  - `docs/Typography.png` - Typography guidelines
  - `docs/ui/desktop/` - Desktop UI mockups
  - `docs/ui/mobile/` - Mobile UI mockups

## 🔧 Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

**TypeScript errors:**
```bash
# Clear cache and rebuild
rm -rf node_modules/.vite
npm run build
```

**API connection issues:**
- Verify `VITE_API_BASE_URL` in `.env` file
- Check CORS settings on API server
- Verify API server is running

**Dependencies issues:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## 🛠️ Tech Stack Details

### Core Dependencies

- `react` & `react-dom` (^19.2.0) - UI framework
- `react-router-dom` (^7.9.6) - Routing
- `@tanstack/react-query` (^5.90.11) - Server state management
- `axios` (^1.13.2) - HTTP client
- `zod` (^4.1.13) - Schema validation
- `react-hook-form` (^7.66.1) - Form management
- `dayjs` (^1.11.19) - Date utilities

### UI Dependencies

- `tailwindcss` (^4.1.17) - Utility-first CSS
- `@radix-ui/*` - Headless UI primitives
- `lucide-react` (^0.555.0) - Icon library
- `sonner` (^2.0.7) - Toast notifications
- `class-variance-authority` - Component variants

### Development Dependencies

- `typescript` (~5.9.3) - Type checking
- `vite` (^7.2.4) - Build tool
- `@vitejs/plugin-react-swc` - Fast React refresh
- `eslint` - Code linting
- `@tailwindcss/vite` - Tailwind integration

## 📝 License

This project is private and proprietary.

## 🤝 Contributing

This is a private assignment project. For questions or issues, please contact the project maintainer.

---

**Built with ❤️ using React, TypeScript, and modern web technologies**
