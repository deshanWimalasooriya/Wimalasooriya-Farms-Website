import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  Bird,
  DollarSign,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShoppingCart,
  Store,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import { subscribeCollection, subscribeDoc } from '../services/farmService';
import { formatInt, formatLkr } from '../utils/farmHelpers';
import DashboardLayout from './DashboardLayout';

const ROUTE_TITLES = {
  '/admin': 'Executive Overview',
  '/admin/flock': 'Flock & Production',
  '/admin/finance': 'Finance & Dividends',
  '/admin/orders': 'Orders & Egg Bags',
  '/admin/customers': 'Customers & Route Map',
  '/admin/fleet': 'Fleet Logistics',
  '/admin/team': 'Team & ID Cards',
  '/admin/shareholders': 'Shareholders & Equity',
  '/admin/chat': 'Support Chat Hub',
  '/admin/inquiries': 'Website Inquiries',
  '/admin/settings': 'Farm Settings',
};

export default function AdminLayout() {
  const location = useLocation();
  const [metrics, setMetrics] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [orders, setOrders] = useState([]);
  const [claims, setClaims] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [holders, setHolders] = useState([]);
  const [chats, setChats] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  useEffect(() => {
    const unsubs = [
      subscribeDoc(['farm_metrics', 'current'], setMetrics),
      subscribeDoc(['farm_metrics', 'inventory'], setInventory),
      subscribeCollection('orders', setOrders),
      subscribeCollection('egg_bag_claims', setClaims),
      subscribeCollection('users', setPendingUsers),
      subscribeCollection('shareholders', setHolders),
      subscribeCollection('support_chats', setChats),
      subscribeCollection('web_inquiries', setInquiries, () => {}),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const liveEggs = Number(inventory?.totalEggs ?? metrics?.todayEggCount ?? 0);
  const activeHens = Number(metrics?.currentHenCount || 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const pendingClaimsCount = claims.filter(
    (c) => String(c.status || 'pending').toLowerCase() === 'pending'
  ).length;
  const activeHolderUids = new Set(holders.filter((h) => h.status === 'active').map((h) => h.id));
  const pendingShareholderCount = pendingUsers.filter((u) => {
    const r = String(u.role || '').toLowerCase();
    const st = String(u.status || '').toLowerCase();
    return r === 'shareholder' && !activeHolderUids.has(u.id) && st !== 'rejected' && st !== 'active';
  }).length;
  const unreadChatsCount = chats.reduce((acc, c) => acc + Number(c.unreadByAdmin || 0), 0);
  const newInquiriesCount = inquiries.filter((i) => (i.status || 'new') === 'new').length;

  const navItems = [
    { to: '/admin', end: true, icon: LayoutDashboard, label: 'Overview' },
    { to: '/admin/flock', icon: Bird, label: 'Flock & Production' },
    { to: '/admin/finance', icon: DollarSign, label: 'Finance & Dividends' },
    {
      to: '/admin/orders',
      icon: ShoppingCart,
      label: 'Orders & Egg Bags',
      badge: pendingOrdersCount + pendingClaimsCount,
    },
    { to: '/admin/customers', icon: Store, label: 'Customers & Map' },
    { to: '/admin/fleet', icon: Truck, label: 'Fleet Logistics' },
    { to: '/admin/team', icon: Users, label: 'Team & ID Cards' },
    {
      to: '/admin/shareholders',
      icon: TrendingUp,
      label: 'Shareholders',
      badge: pendingShareholderCount,
    },
    { to: '/admin/chat', icon: MessageSquare, label: 'Support Chat', badge: unreadChatsCount },
    { to: '/admin/inquiries', icon: Inbox, label: 'Web Inquiries', badge: newInquiriesCount },
    { to: '/admin/settings', icon: Settings, label: 'Farm Settings' },
  ];

  const headerMetrics = (
    <>
      <span className="px-2.5 py-1 rounded-full bg-[#F3F4F2] border border-[#E3E7E1] text-[#111827] dark:bg-white/[0.06] dark:border-white/10 dark:text-white/85 text-[11px] font-semibold tabular-nums">
        Stock: {formatInt(liveEggs)} Eggs
      </span>
      <span className="px-2.5 py-1 rounded-full bg-[#F3F4F2] border border-[#E3E7E1] text-[#111827] dark:bg-white/[0.06] dark:border-white/10 dark:text-white/85 text-[11px] font-semibold tabular-nums">
        Flock: {formatInt(activeHens)} Hens
      </span>
      <span className="px-2.5 py-1 rounded-full bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-emerald-500/15 dark:border-emerald-400/25 dark:text-emerald-300 text-[11px] font-semibold tabular-nums">
        Rate: {formatLkr(metrics?.unitEggPrice || 40)}
      </span>
    </>
  );

  return (
    <DashboardLayout
      roleTitle="Admin Console"
      sectionTitle={ROUTE_TITLES[location.pathname] || 'Admin Console'}
      navItems={navItems}
      headerMetrics={headerMetrics}
    >
      <Outlet />
    </DashboardLayout>
  );
}
