# Naming Convention Compliance Recap

## Quick Summary Table

| Category | Action | Count | Files Affected |
|----------|--------|-------|----------------|
| **Component Files** | Rename (kebab-case → PascalCase) | 20 | `components/common/*.tsx`, `components/ui/password-input.tsx`, `pages/Auth/*.tsx`, `app/app-layout.tsx` |
| **Context Files** | Rename (kebab-case → PascalCase) | 3 | `context/*-context.tsx` |
| **Import Updates** | Edit (update all imports) | ~50+ | All files importing renamed components |
| **shadcn/ui Components** | Consider rename | 10 | `components/ui/*.tsx` (optional, follows shadcn convention) |
| **Non-component Files** | No change needed | 15+ | Already compliant (kebab-case) |

## Summary
This document lists all files that need to be renamed to comply with the development standards:
- **Component files** (`.tsx`): Should use **PascalCase** (e.g., `Navbar.tsx`, `AuthLayout.tsx`)
- **Non-component files** (`.ts`): Should use **kebab-case** (e.g., `restaurant-detail.ts`, `auth-context.ts`)

## Files to Rename

### Component Files (kebab-case → PascalCase)

| Current Path | New Path | Status | Notes |
|------------|----------|--------|-------|
| `src/components/common/auth-layout.tsx` | `src/components/common/AuthLayout.tsx` | ❌ Needs rename | Component file |
| `src/components/common/cart-drawer.tsx` | `src/components/common/CartDrawer.tsx` | ❌ Needs rename | Component file |
| `src/components/common/category-filter.tsx` | `src/components/common/CategoryFilter.tsx` | ❌ Needs rename | Component file |
| `src/components/common/empty-state.tsx` | `src/components/common/EmptyState.tsx` | ❌ Needs rename | Component file |
| `src/components/common/error-element.tsx` | `src/components/common/ErrorElement.tsx` | ❌ Needs rename | Component file |
| `src/components/common/filter-bar.tsx` | `src/components/common/FilterBar.tsx` | ❌ Needs rename | Component file |
| `src/components/common/loading-skeleton.tsx` | `src/components/common/LoadingSkeleton.tsx` | ❌ Needs rename | Component file |
| `src/components/common/my-account-layout.tsx` | `src/components/common/MyAccountLayout.tsx` | ❌ Needs rename | Component file |
| `src/components/common/navbar.tsx` | `src/components/common/Navbar.tsx` | ❌ Needs rename | Component file |
| `src/components/common/pagination.tsx` | `src/components/common/Pagination.tsx` | ❌ Needs rename | Component file |
| `src/components/common/product-card.tsx` | `src/components/common/ProductCard.tsx` | ❌ Needs rename | Component file |
| `src/components/common/protected-route.tsx` | `src/components/common/ProtectedRoute.tsx` | ❌ Needs rename | Component file |
| `src/components/common/restaurant-card.tsx` | `src/components/common/RestaurantCard.tsx` | ❌ Needs rename | Component file |
| `src/components/common/review-card.tsx` | `src/components/common/ReviewCard.tsx` | ❌ Needs rename | Component file |
| `src/components/common/review-form-dialog.tsx` | `src/components/common/ReviewFormDialog.tsx` | ❌ Needs rename | Component file |
| `src/components/common/search-suggestions.tsx` | `src/components/common/SearchSuggestions.tsx` | ❌ Needs rename | Component file |
| `src/components/ui/password-input.tsx` | `src/components/ui/PasswordInput.tsx` | ❌ Needs rename | Component file |
| `src/pages/Auth/login.tsx` | `src/pages/Auth/Login.tsx` | ❌ Needs rename | Component file |
| `src/pages/Auth/register.tsx` | `src/pages/Auth/Register.tsx` | ❌ Needs rename | Component file |
| `src/app/app-layout.tsx` | `src/app/AppLayout.tsx` | ❌ Needs rename | Component file |

### Context Files (kebab-case → PascalCase)

| Current Path | New Path | Status | Notes |
|------------|----------|--------|-------|
| `src/context/auth-context.tsx` | `src/context/AuthContext.tsx` | ❌ Needs rename | Context provider component |
| `src/context/cart-context.tsx` | `src/context/CartContext.tsx` | ❌ Needs rename | Context provider component |
| `src/context/filter-context.tsx` | `src/context/FilterContext.tsx` | ❌ Needs rename | Context provider component |

### Non-Component Files (Already Compliant ✅)

| Current Path | Status | Notes |
|------------|--------|-------|
| `src/services/queries/cart.ts` | ✅ Compliant | kebab-case |
| `src/services/queries/menus.ts` | ✅ Compliant | kebab-case |
| `src/services/queries/orders.ts` | ✅ Compliant | kebab-case |
| `src/services/queries/restaurant-detail.ts` | ✅ Compliant | kebab-case |
| `src/services/queries/restaurants.ts` | ✅ Compliant | kebab-case |
| `src/services/queries/reviews.ts` | ✅ Compliant | kebab-case |
| `src/services/queries/search.ts` | ✅ Compliant | kebab-case |
| `src/services/api/axios.ts` | ✅ Compliant | kebab-case |
| `src/lib/utils.ts` | ✅ Compliant | kebab-case |
| `src/config/config.ts` | ✅ Compliant | kebab-case |
| `src/types/index.ts` | ✅ Compliant | kebab-case |
| `src/app/router.tsx` | ✅ Compliant | kebab-case (non-component) |
| `src/app/main.tsx` | ✅ Compliant | kebab-case (non-component) |

### Page Index Files (Already Compliant ✅)

| Current Path | Status | Notes |
|------------|--------|-------|
| `src/pages/Cart/index.tsx` | ✅ Compliant | Uses index.tsx pattern |
| `src/pages/Category/index.tsx` | ✅ Compliant | Uses index.tsx pattern |
| `src/pages/Checkout/index.tsx` | ✅ Compliant | Uses index.tsx pattern |
| `src/pages/Home/index.tsx` | ✅ Compliant | Uses index.tsx pattern |
| `src/pages/Orders/index.tsx` | ✅ Compliant | Uses index.tsx pattern |
| `src/pages/Profile/index.tsx` | ✅ Compliant | Uses index.tsx pattern |
| `src/pages/Restaurant/index.tsx` | ✅ Compliant | Uses index.tsx pattern |
| `src/pages/Success/index.tsx` | ✅ Compliant | Uses index.tsx pattern |

### UI Component Files (shadcn/ui - Consider Exception)

| Current Path | New Path | Status | Notes |
|------------|----------|--------|-------|
| `src/components/ui/badge.tsx` | `src/components/ui/Badge.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/button.tsx` | `src/components/ui/Button.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/card.tsx` | `src/components/ui/Card.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/dialog.tsx` | `src/components/ui/Dialog.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/input.tsx` | `src/components/ui/Input.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/select.tsx` | `src/components/ui/Select.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/separator.tsx` | `src/components/ui/Separator.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/sheet.tsx` | `src/components/ui/Sheet.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/skeleton.tsx` | `src/components/ui/Skeleton.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |
| `src/components/ui/textarea.tsx` | `src/components/ui/Textarea.tsx` | ⚠️ Consider | shadcn/ui component (typically kebab-case, but standards say PascalCase) |

## Statistics

- **Total files needing rename (required)**: 23
  - Component files: 20
  - Context files: 3
- **Files to consider renaming (shadcn/ui)**: 10
- **Files already compliant**: 15+

## Action Required

After renaming files, all import statements throughout the codebase will need to be updated to reflect the new file names.

