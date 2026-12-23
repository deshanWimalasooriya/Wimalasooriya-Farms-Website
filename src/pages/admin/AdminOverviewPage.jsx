import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bird,
  DollarSign,
  Egg,
  Gift,
  Inbox,
  MessageSquare,
  ShoppingCart,
  UserCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { StatCard, StatusBadge } from '../../components/CommonUI';
import { subscribeCollection, subscribeDoc } from '../../services/farmService';
import { formatDateTime, formatInt, formatLkr, parseDate } from '../../utils/farmHelpers';

export default function AdminOverviewPage() {
  const { isDark } = useTheme();
  const [metrics, setMetrics] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [eggLogs, setEggLogs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [claims, setClaims] = useState([]);
  const [users, setUsers] = useState([]);
  const [holders, setHolders] = useState([]);
  const [chats, setChats] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const unsubs = [
      subscribeDoc(['farm_metrics', 'current'], setMetrics),
      subscribeDoc(['farm_metrics', 'inventory'], setInventory),
      subscribeCollection('financial_ledger', setLedger),
      subscribeCollection('egg_logs', setEggLogs),
      subscribeCollection('orders', setOrders),
      subscribeCollection('egg_bag_claims', setClaims),
      subscribeCollection('users', setUsers),
      subscribeCollection('shareholders', setHolders),
      subscribeCollection('support_chats', setChats),
      subscribeCollection('web_inquiries', setInquiries, () => {}),
      subscribeCollection('activity_logs', (list) => {
        list.sort(
          (a, b) =>
            (parseDate(b.createdAt)?.getTime() || 0) -
            (parseDate(a.createdAt)?.getTime() || 0)
        );
        setActivities(list.slice(0, 10));
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const liveEggs = Number(inventory?.totalEggs ?? metrics?.todayEggCount ?? 0);
  const activeHens = Number(metrics?.currentHenCount || 0);

  const todaySales = useMemo(() => {
    const now = new Date();
    return ledger.reduce((sum, tx) => {
      const d = parseDate(tx.timestamp);
      if (
        d &&
        tx.type === 'income' &&
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      ) {
        return sum + Number(tx.amount || 0);
      }
      return sum;
    }, 0);
  }, [ledger]);

  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const pendingClaims = claims.filter(
    (c) => String(c.status || 'pending').toLowerCase() === 'pending'
  ).length;
  const activeHolderUids = new Set(holders.filter((h) => h.status === 'active').map((h) => h.id));
  const pendingShareholders = users.filter((u) => {
    const r = String(u.role || '').toLowerCase();
    const st = String(u.status || '').toLowerCase();
    return r === 'shareholder' && !activeHolderUids.has(u.id) && st !== 'rejected' && st !== 'active';
  }).length;
  const unreadChats = chats.reduce((acc, c) => acc + Number(c.unreadByAdmin || 0), 0);
  const newInquiries = inquiries.filter((i) => (i.status || 'new') === 'new').length;

  const chartData = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        produced: 0,
        sold: 0,
        income: 0,
        expense: 0,
      });
    }
    const map = Object.fromEntries(days.map((d) => [d.key, d]));
    eggLogs.forEach((e) => {
      const dt = parseDate(e.timestamp);
      if (!dt) return;
      const b = map[dt.toISOString().slice(0, 10)];
      if (!b) return;
      b.produced += Number(e.producedCount || 0);
      b.sold += Number(e.soldCount || 0);
    });
    ledger.forEach((tx) => {
      const dt = parseDate(tx.timestamp);
      if (!dt) return;
      const b = map[dt.toISOString().slice(0, 10)];
      if (!b) return;
      if (tx.type === 'income') b.income += Number(tx.amount || 0);
      if (tx.type === 'expense') b.expense += Number(tx.amount || 0);
    });
    return days;
  }, [eggLogs, ledger]);

  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : '#E3E7E1';
  const axisStroke = isDark ? 'rgba(255,255,255,0.55)' : '#525856';
  const tooltipStyle = {
    backgroundColor: isDark ? '#121C16' : '#FFFFFF',
    border: isDark ? '1px solid rgba(255,255,255,0.15)' : '1px solid #E3E7E1',
    borderRadius: '12px',
    color: isDark ? '#FFFFFF' : '#111827',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#12231B] dark:text-white">
            Executive Command Center
          </h2>
          <p className="text-sm text-[#525856] dark:text-white/65">
            Real-time telemetry across Wimalasooriya Farms operations, orders &amp; equity.
          </p>
        </div>
      </div>

      {/* 8 Live KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Egg}
          label="Live Egg Stock"
          value={formatInt(liveEggs)}
          sub={`Rate: ${formatLkr(metrics?.unitEggPrice || 40)} / egg`}
          accent="forest"
        />
        <StatCard
          icon={Bird}
          label="Active Flock"
          value={`${formatInt(activeHens)} Hens`}
          sub={`Feed Stock: ${formatInt(metrics?.feedPacketStock || 0)} pkts`}
          accent="emerald"
        />
        <StatCard
          icon={DollarSign}
          label="Today's Revenue"
          value={formatLkr(todaySales, 0)}
          sub="Synced from financial_ledger"
          accent="emerald"
        />
        <StatCard
          icon={ShoppingCart}
          label="Pending Orders"
          value={pendingOrders}
          sub={
            <Link
              to="/admin/orders"
              className="text-[#1B3B2B] dark:text-emerald-400 font-semibold hover:underline"
            >
              Manage Orders &rarr;
            </Link>
          }
          accent={pendingOrders > 0 ? 'amber' : 'forest'}
        />
        <StatCard
          icon={Gift}
          label="Egg Bag Claims"
          value={pendingClaims}
          sub={
            <Link
              to="/admin/orders"
              className="text-[#16A34A] dark:text-emerald-400 font-semibold hover:underline"
            >
              Fulfill Claims &rarr;
            </Link>
          }
          accent="emerald"
        />
        <StatCard
          icon={UserCheck}
          label="Pending Shareholders"
          value={pendingShareholders}
          sub={
            <Link
              to="/admin/shareholders"
              className="text-[#1B3B2B] dark:text-emerald-400 font-semibold hover:underline"
            >
              Review Approvals &rarr;
            </Link>
          }
          accent={pendingShareholders > 0 ? 'amber' : 'forest'}
        />
        <StatCard
          icon={MessageSquare}
          label="Unread Support Chats"
          value={unreadChats}
          sub={
            <Link
              to="/admin/chat"
              className="text-[#1B3B2B] dark:text-emerald-400 font-semibold hover:underline"
            >
              Open Inbox &rarr;
            </Link>
          }
          accent="forest"
        />
        <StatCard
          icon={Inbox}
          label="New Web Inquiries"
          value={newInquiries}
          sub={
            <Link
              to="/admin/inquiries"
              className="text-[#16A34A] dark:text-emerald-400 font-semibold hover:underline"
            >
              View Inquiries &rarr;
            </Link>
          }
          accent={newInquiries > 0 ? 'amber' : 'forest'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5">
          <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white mb-4">
            7-Day Egg Production vs. Sales
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="label" stroke={axisStroke} fontSize={11} />
                <YAxis stroke={axisStroke} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="produced"
                  name="Collected"
                  fill={isDark ? '#34D399' : '#1B3B2B'}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="sold"
                  name="Sold"
                  fill={isDark ? '#D6B265' : '#C58917'}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5">
          <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white mb-4">
            7-Day Income vs. Expenses (LKR)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="label" stroke={axisStroke} fontSize={11} />
                <YAxis stroke={axisStroke} fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill={isDark ? '#34D399' : '#1B3B2B'}
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill={isDark ? '#F87171' : '#DC2626'}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Logs */}
      <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Activity
            className="w-5 h-5 text-[#1B3B2B] dark:text-emerald-400"
            strokeWidth={1.75}
          />
          <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
            Recent Audit Activity Logs
          </h3>
        </div>
        {activities.length === 0 ? (
          <p className="text-xs text-[#525856] dark:text-white/55">
            No audit entries logged yet.
          </p>
        ) : (
          <div className="divide-y divide-[#E3E7E1] dark:divide-white/10">
            {activities.map((a) => (
              <div
                key={a.id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#111827] dark:text-white">{a.title}</span>
                  <span className="text-[#525856] dark:text-white/65">
                    {' '}
                    &mdash; {a.description}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <StatusBadge status={a.category} />
                  <span className="text-[#525856] dark:text-white/55 tabular-nums">
                    {formatDateTime(a.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
