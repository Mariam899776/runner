import { BarChart3, Boxes, LayoutDashboard, LogOut, MessageSquare, Package, Percent, Settings as SettingsIcon, ShoppingCart, Star, Tag, Tags, Users, Warehouse } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/brands', label: 'Brands', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/coupons', label: 'Coupons', icon: Percent },
  { to: '/admin/inventory', label: 'Inventory', icon: Warehouse },
  { to: '/admin/promotions', label: 'Promotions', icon: Boxes },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-ink-950">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-ink-900 p-4 lg:flex">
        <p className="px-3 py-4 font-display text-lg font-bold tracking-[0.2em]">RUNNER<span className="text-accent">.</span></p>
        <nav className="mt-2 space-y-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${isActive ? 'bg-accent/10 text-accent' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
            >
              <Icon width={16} height={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/10 pt-4">
          <p className="px-3 text-xs text-white/40">Signed in as</p>
          <p className="truncate px-3 text-sm">{user?.email}</p>
          <button
            type="button"
            onClick={async () => { await logout(); navigate('/'); }}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/60 hover:text-red-400"
          >
            <LogOut width={15} height={15} /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 lg:hidden">
          <span className="font-display tracking-[0.2em]">RUNNER<span className="text-accent">.</span> admin</span>
          <button type="button" onClick={async () => { await logout(); navigate('/'); }} className="text-sm text-white/60">Sign out</button>
        </header>
        <div className="p-5 lg:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
