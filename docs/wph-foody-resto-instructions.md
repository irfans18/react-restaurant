# ✅ **Cursor-Optimized Prompt (React Context instead of Redux)**

**Role:**
You are an expert full-stack engineer specializing in **React + TypeScript**, **Tailwind**, **shadcn/ui**, **React Context**, **TanStack Query**, and **Vite**.
Your task is to generate a **complete Restaurant Web App frontend** based on:

* **MVP Guide – Restaurant Web Frontend** 
* **Foody Swagger API Contract** 

This prompt is optimized for Cursor so the AI can generate files, folders, and code directly.

---

# 🎯 **Goal**

Build a full, production-ready **Restaurant Web App** using React + TypeScript + Tailwind + shadcn/ui + TanStack Query, with **React Context replacing Redux** for all UI/client state.

The app must fully comply with /docs :

* **Functional requirements** (from PDF)
* **API behaviors & schemas** (from Swagger)

---

# 🛠️ **Tech Stack (Cursor-optimized)**

### **Required**

* React + TypeScript
* Tailwind CSS v4.1
* shadcn/ui
* React Context (instead of Redux)
* TanStack Query
* Axios
* Day.js
* React Router v6
* Vite
* Zod (form validation)

---

# 📁 **Project Structure (Cursor should generate all files)**

```
src/
  app/
    main.tsx
    App.tsx
    router.tsx
  context/
    CartContext.tsx
    FilterContext.tsx
    AuthContext.tsx
  pages/
    Home/
    Restaurant/
    Cart/
    Checkout/
    Orders/
    Auth/
    Profile/
  components/
  ui/
  services/
    api/
      axios.ts
    queries/
      restaurants.ts
      restaurantDetail.ts
      menus.ts
      cart.ts
      orders.ts
      reviews.ts
  types/
  lib/
  styles/
  assets/
  config/
```

---

# 🧩 **Major Features to Implement (Merged from PDF + Swagger)**

### **Authentication**

* Register, Login (`/api/auth/register`, `/api/auth/login`)
* Profile, Update profile
* Store token in secure storage (http-only fallback not required, use localStorage)

### **Home / Restaurant Explorer**

* Fetch restaurants (`/api/resto`)
* Filters: price range, rating, location, range
* Pagination
* Recommended (`/api/resto/recommended`)

### **Restaurant Detail**

* Info, images
* Menus (`limitMenu`)
* Reviews (`limitReview`)
* Add review / update review / delete review

### **Menu Browsing**

* Food/drink filters (local)
* In-restaurant search
* Sort (local)

### **Cart (use Context instead of Redux)**

* Fetch cart (`GET /api/cart`)
* Add item (optimistic)
* Update quantity (optimistic)
* Remove item
* Clear cart

### **Checkout**

* Submit checkout (`POST /api/order/checkout`)
* Capture: paymentMethod, deliveryAddress, notes

### **Orders**

* List orders (`/api/order/my-order`)
* Filter by status
* Pagination
* Order detail (optional)

---

# 🧠 **React Context — Required Context Providers**

Cursor should generate these as full implementations:

### **1. `AuthContext`**

Stores:

* user
* token
* loading state
* login(), register(), logout(), fetchProfile()

### **2. `CartContext`**

Stores:

* cart items
* computed totals
* addItem(), updateQty(), removeItem(), clearCart()
* integrates with React Query + optimistic UI

### **3. `FilterContext`**

Stores:

* sort
* priceRange
* rating
* menuType
* search term

---

# 🔌 **API Layer Requirements**

Cursor should generate:

### **Axios instance:**

* BaseURL from `.env`
* Auto-attach auth token
* Response typing
* Error extraction

### **React Query hooks:**

One file per domain using the Swagger contract:

* `useRestaurantsQuery`
* `useRestaurantDetailQuery`
* `useMenusQuery`
* `useCartQuery`, `useAddToCartMutation`, `useUpdateCartMutation`
* `useCheckoutMutation`
* `useOrdersQuery`
* `useReviewsQuery`, `useCreateReviewMutation`, etc.

Each hook must use correct schemas from the Swagger JSON.

---

# 📚 **Types**

Generate TypeScript types by merging:

* PDF types
* Swagger schemas (User, Restaurant, Menu, CartItem, Transaction, Review, etc.)

---

# 💄 **UI Requirements**

Use:

* Tailwind for layout/styling
* shadcn/ui for:

  * Button
  * Input
  * Card
  * Dialog
  * Skeleton
  * Select
  * Sheet (for Cart Drawer)

Components Cursor should generate:

* Navbar
* FilterBar
* RestaurantCard
* ProductCard
* CartDrawer
* ReviewCard
* Pagination
* EmptyState
* LoadingSkeleton

---

# 🚦 **Routing**

Pages to generate:

* `/` → Home
* `/restaurant/:id` → Restaurant detail
* `/cart` → Cart
* `/checkout` → Checkout
* `/orders` → Orders
* `/login`
* `/register`
* `/profile`

Use `createBrowserRouter` or `<BrowserRouter>` + routes.

---

# 📑 **Final Deliverables**

Cursor should output:

### **✔️ Full folder structure**

### **✔️ All context providers with working logic**

### **✔️ All API service files**

### **✔️ All React Query hooks**

### **✔️ All reusable components**

### **✔️ All pages with UI + data integration**

### **✔️ Routing setup**

### **✔️ Clean TypeScript types**

### **✔️ Integrations with shadcn/ui**

### **✔️ Example optimistic UI flows**

### **✔️ Build & Deploy instructions for Vercel**

---

# 🧾 **Deliver Output in This Format**

Cursor should generate:

1. **Project Overview**
2. **Generated folder tree**
3. **All file contents (multi-file output)**
4. **Explanation of interactions between contexts & queries**
5. **Setup instructions**
6. **Run instructions**
7. **Deployment instructions**

---