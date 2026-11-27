import type { DashNavItem } from "@/components/admin/DashboardShell";

export const sellerNav: DashNavItem[] = [
  { group: "Seller Admin", label: "Overview", href: "/seller-admin/dashboard" },
  { group: "Seller Admin", label: "Products", href: "/seller-admin/products" },
  { group: "Seller Admin", label: "Orders", href: "/seller-admin/orders" },
  { group: "Seller Admin", label: "Inventory", href: "/seller-admin/products" },
  { group: "Seller Admin", label: "Store Settings", href: "/seller-admin/settings" },
];

export const masterNav: DashNavItem[] = [
  { group: "Master Admin", label: "Overview", href: "/admin/dashboard" },
  { group: "Master Admin", label: "Hero Carousel", href: "/admin/hero" },
  { group: "Master Admin", label: "Categories", href: "/admin/categories" },
  { group: "Master Admin", label: "Products", href: "/admin/products" },
  { group: "Master Admin", label: "Sellers", href: "/admin/sellers" },
  { group: "Master Admin", label: "Users", href: "/admin/users" },
  { group: "Master Admin", label: "Orders", href: "/admin/orders" },
  { group: "Master Admin", label: "Coupons", href: "/admin/coupons" },
  { group: "Seller Tools", label: "Inventory", href: "/admin/products" },
];
