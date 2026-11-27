# Zoya Ecommerce — Master Build Plan

> Premium Black & Gold ecommerce platform with User storefront, Seller Admin, Master Admin, and Razorpay payments.
>
> **Theme:** Black `#050505` / Charcoal `#121212` / Gold `#C6A75E` / Soft Gold `#E8D5A3`  
> **Stack:** Next.js (App Router) · MongoDB · Razorpay · JWT sessions  
> **Design goal:** Luxury, modern motion, high-end components — never generic SaaS UI.

---

## How to use this plan

Work **phase by phase**. Each feature block includes a ready-to-paste **implementation prompt**. Copy the prompt into Cursor when starting that feature. Mark phases `[ ]` → `[x]` as you complete them.

---

## Phase 0 — Foundation ✅

- [x] Project scaffold (Next.js + Tailwind)
- [x] Theme tokens (black / gold)
- [x] MongoDB connection via `.env.local`
- [x] Auth UI: User login/signup, Seller login/signup, Master Admin login (URL-only; signup removed)
- [x] Auth API + User model (roles: `user` | `seller` | `admin`)
- [x] Placeholder Zoya logo
- [x] Premium auth pages + fixed admin sidebar shell

---

## Phase 1 — Design System & Shared UI ✅

- [x] CSS variables for brand colors, radii, shadows, motion easings
- [x] Button variants: gold primary, ghost, outline-gold, danger
- [x] Inputs, selects, textareas with gold focus rings
- [x] Badge + panel/stat cards (admin)
- [x] Premium empty states on empty catalogs/carts
- [x] CSS motion (panel in, shimmer CTA, card hover lift, orbs)
- [x] Responsive store + admin layouts
- [x] Icon-ready (lucide-react installed); lucide usage can expand later
- [ ] Modal / Drawer / Toast / Skeleton loaders (optional polish)

---

## Phase 2 — Data Models (MongoDB) ✅

- [x] `User` — name, email, passwordHash, role, phone, avatar, addresses[], isActive
- [x] `SellerProfile` — userId, storeName, slug, description, approvalStatus, commissionRate
- [x] `Category` — name, slug, parentId, image, isActive, sortOrder
- [x] `Product` — sellerId, title, slug, description, images[], categoryId, variants[], price, compareAtPrice, stock, sku, tags[], status
- [x] `Cart` — userId, items[]
- [x] `Wishlist` — userId, productIds[]
- [x] `Order` — items, address, totals, payment/order status, sellerSplits, COD/pay_later
- [x] `Coupon` — code, type, value, minOrder, maxUses, usedCount, isActive
- [ ] `Payment` — deferred until Razorpay (Phase 6)
- [ ] `Review` / `Notification` / `AuditLog` / `Settings` — next polish pass

---

## Phase 3 — Authentication & Authorization ✅

- [x] Email + password auth for User / Seller / Admin
- [x] Proxy route protection (`proxy.ts`) for admin/seller/account/checkout/wishlist
- [x] Seller signup → User(role=seller) + SellerProfile(pending)
- [x] Master Admin signup removed (login only at `/admin`)
- [x] Logout (clear cookie + redirect)
- [ ] Password reset (email token) — later
- [ ] Rate limit login endpoints — later

### Routes
| Audience | Login | Signup | Dashboard |
|----------|-------|--------|-----------|
| Customer | `/login` | `/signup` | `/account` |
| Seller Admin | `/seller-admin` | `/seller-admin/signup` | `/seller-admin/dashboard` |
| Master Admin | `/admin` *(URL only)* | removed | `/admin/dashboard` |

---

## Phase 4 — Customer Storefront ✅

- [x] Premium landing / home (brand-first hero)
- [x] Category browsing + search filters
- [x] Product listing grid with hover scale
- [x] Product detail: gallery, stock, add-to-cart
- [x] Search on shop page
- [x] Cart page
- [x] Checkout flow (address → COD / pay later)
- [x] Order history on account
- [x] Wishlist page
- [x] Coupons at checkout
- [x] Footer + policy pages (shipping, returns, privacy, terms)
- [ ] Reviews & ratings UI — later
- [ ] Cart drawer (page cart works now)

---

## Phase 5 — Cart, Checkout & Orders ✅ (without Razorpay)

- [x] Add/update/remove cart items (stock validated)
- [x] Shipping address on checkout
- [x] Order creation + stock decrement
- [x] Order statuses editable by admin/seller
- [x] Multi-seller sellerSplits on order
- [ ] Guest cart merge — later
- [ ] Razorpay paid flow — Phase 6

---

## Phase 6 — Razorpay Integration ⏳ NEXT

- [ ] Setup keys + SDK
- [ ] Create Razorpay order API
- [ ] Checkout.js UI
- [ ] Verify payment signature
- [ ] Webhooks
- [ ] Refunds

> **Do this last** — COD / pay later already works for end-to-end orders.

---

## Phase 7 — Seller Admin Panel ✅

- [x] Seller dashboard (sales, orders, products, low stock)
- [x] Product CRUD (pending until approved; then create/edit)
- [x] Inventory via product stock fields
- [x] Orders for own products + status updates
- [x] Store settings view
- [ ] Earnings payouts detail / CSV bulk — later
- [ ] Notifications — later

---

## Phase 8 — Master Admin Panel ✅

- [x] Platform dashboard (GMV, orders, products, sellers)
- [x] Seller approve / reject / suspend
- [x] Category management (create/toggle/delete)
- [x] Product upload + edit (images via `/api/upload`)
- [x] Product moderation statuses
- [x] All orders + status/payment controls
- [x] User ban / unban
- [x] Coupons create/list
- [x] Master Admin signup removed; login URL-only
- [ ] Audit logs / CMS banners / deep settings — later

---

## Phase 9 — Notifications, Email & Ops 🟡

- [x] Local image uploads to `/public/uploads`
- [ ] Cloudinary / S3
- [ ] Transactional email
- [ ] In-app notifications
- [ ] SEO sitemap / OG polish

---

## Phase 10 — Polish, Security & Launch 🟡

- [x] Master Admin signup removed
- [x] Working seed path: Admin → Categories → Products → Shop → Cart → Checkout
- [ ] Rate limits / security headers
- [ ] Seed script
- [ ] Production deploy checklist

---

## Suggested Folder Structure (current)

```
app/
  (store)/              # home, shop, product, cart, checkout, account, wishlist, policies
  login/ signup/
  seller-admin/         # login, signup, dashboard, products, orders, settings
  admin/                # login, dashboard, categories, products, sellers, users, orders, coupons
  api/                  # auth, categories, products, cart, orders, upload, wishlist, coupons, admin/*
components/
  ui/ auth/ store/ admin/ brand/
lib/ models/
plan.md
```

---

## Env Checklist

```
MONGODB_URI=
JWT_SECRET=
NEXT_PUBLIC_APP_URL=

# Razorpay (Phase 6 — later)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
NEXT_PUBLIC_RAZORPAY_KEY_ID=
```

---

## How to use the site now

1. Open `/admin` → login as Master Admin
2. **Categories** → create categories
3. **Products → Add product** → upload images, set Live
4. Open `/` or `/shop` → browse
5. Customer `/signup` → add to cart → `/checkout` (COD)
6. Seller `/seller-admin/signup` → Admin **Sellers** → Approve → seller can add products

---

## Remaining big item

**Phase 6 Razorpay** — replace COD with online payments when you’re ready.
