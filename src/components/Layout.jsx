import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Bell,
  ChefHat,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const customerLinks = [
  ["Overview", "/customer", LayoutDashboard],
  ["Explore food", "/customer/menu", Utensils],
  ["My cart", "/customer/cart", ShoppingBag],
  ["My orders", "/customer/orders", ClipboardList],
  ["Payments", "/customer/payments", CreditCard],
  ["Notifications", "/customer/notifications", Bell],
  ["My profile", "/customer/profile", Settings],
];
const ownerLinks = [
  ["Overview", "/owner", LayoutDashboard],
  ["Order management", "/owner/orders", ClipboardList],
  ["Food items", "/owner/foods", Utensils],
  ["Categories", "/owner/categories", Package],
  ["Daily menu", "/owner/menu", ChefHat],
  ["Payments & refunds", "/owner/payments", CreditCard],
  ["Reports & analytics", "/owner/reports", LayoutDashboard],
  ["Notifications", "/owner/notifications", Bell],
  ["Owner profile", "/owner/profile", Settings],
];

export default function Layout({ portal }) {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const isOwner = portal === "owner";
  const links = isOwner ? ownerLinks : customerLinks;
  const root = isOwner ? "/owner" : "/customer";

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="flex items-center gap-3 px-6 py-7">
          <div className="brand-mark">
            <Utensils size={21} />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight">
              FoodieFreak
            </div>
            <div className="text-xs text-slate-400">
              {isOwner ? "Canteen operations" : "Food, made simple"}
            </div>
          </div>
          <button
            className="ml-auto lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X />
          </button>
        </div>
        <div className="px-5 pb-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">
          {isOwner ? "Owner workspace" : "Customer workspace"}
        </div>
        <nav className="space-y-1 px-3">
          {links.map(([label, path, Icon]) => (
            <NavLink
              key={path}
              end={path === root}
              to={path}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : ""}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {!isOwner && label === "My cart" && cartCount > 0 && (
                <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700">
                  {cartCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        {/* <div className="absolute bottom-5 left-3 right-3 rounded-2xl bg-slate-800 p-4 text-white">
          <div className="text-sm font-semibold">{isOwner ? "Canteen operations" : "Need a hand?"}</div>
          <p className="mt-1 text-xs leading-5 text-slate-300">{isOwner ? "Manage your menu and process incoming customer orders." : "Contact your canteen administrator for help with orders."}</p>
        </div> */}
      </aside>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="lg:pl-[260px]">
        <header className="topbar">
          <button
            className="mr-3 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>
          <div>
            <div className="text-sm font-semibold text-slate-800">
              {isOwner ? "Owner workspace" : "Customer workspace"}
            </div>
            <div className="text-xs text-slate-400">
              {isOwner
                ? "Canteen management and analytics"
                : "Discover food and manage your orders"}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button
              className="icon-button"
              onClick={() => navigate(`${root}/notifications`)}
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="flex items-center gap-2">
              <div className="avatar">
                {(user?.name || user?.email || "U").slice(0, 1).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <div className="max-w-36 truncate text-sm font-semibold">
                  {user?.name || user?.email || "User"}
                </div>
                <div className="text-xs capitalize text-slate-400">
                  {isOwner ? "Canteen owner" : "Customer"}
                </div>
              </div>
            </div>
            <button title="Sign out" className="icon-button" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
