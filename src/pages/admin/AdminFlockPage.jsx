import { useEffect, useMemo, useState } from 'react';
import { Bird, Egg, MinusCircle, PlusCircle } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { StatCard, StatusBadge } from '../../components/CommonUI';
import {
  recordEggReduction,
  recordEggYield,
  recordFlockChange,
  subscribeCollection,
  subscribeDoc,
} from '../../services/farmService';
import {
  formatDateTime,
  formatInt,
  mapFirestoreError,
  parseDate,
} from '../../utils/farmHelpers';

const fieldCls =
  'w-full rounded-xl bg-[#F8F8F5] dark:bg-white/[0.05] border border-[#E3E7E1] dark:border-white/15 px-3 py-2 text-xs text-[#111827] dark:text-white outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60 dark:[&>option]:bg-[#121C16] dark:[&>option]:text-white';

export default function AdminFlockPage() {
  const { userProfile } = useAuth();
  const { isDark } = useTheme();
  const { showSuccess, showError } = useToast();

  const [metrics, setMetrics] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [flockLedger, setFlockLedger] = useState([]);
  const [eggLogs, setEggLogs] = useState([]);

  const [henAction, setHenAction] = useState('add');
  const [henCount, setHenCount] = useState(50);
  const [henReason, setHenReason] = useState('New Batch');
  const [yieldCount, setYieldCount] = useState(500);
  const [redType, setRedType] = useState('breakage');
  const [redCount, setRedCount] = useState(10);
  const [redNotes, setRedNotes] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const unsubs = [
      subscribeDoc(['farm_metrics', 'current'], setMetrics),
      subscribeDoc(['farm_metrics', 'inventory'], setInventory),
      subscribeCollection('flock_ledger', (list) => {
        list.sort(
          (a, b) =>
            (parseDate(b.timestamp)?.getTime() || 0) -
            (parseDate(a.timestamp)?.getTime() || 0)
        );
        setFlockLedger(list);
      }),
      subscribeCollection('egg_logs', (list) => {
        list.sort(
          (a, b) =>
            (parseDate(b.timestamp)?.getTime() || 0) -
            (parseDate(a.timestamp)?.getTime() || 0)
        );
        setEggLogs(list);
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const currentHens = Number(metrics?.currentHenCount || 0);
  const totalEggs = Number(inventory?.totalEggs ?? metrics?.todayEggCount ?? 0);

  const flockSeries = useMemo(() => {
    const asc = [...flockLedger].reverse();
    const deltas = asc.map((e) =>
      e.action === 'add' ? Number(e.count || 0) : -Number(e.count || 0)
    );
    const totalDelta = deltas.reduce((a, b) => a + b, 0);
    let running = Math.max(0, currentHens - totalDelta);
    return asc.map((e, idx) => {
      running = Math.max(0, running + deltas[idx]);
      return {
        label:
          parseDate(e.timestamp)?.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          }) || `#${idx + 1}`,
        hens: running,
      };
    });
  }, [flockLedger, currentHens]);

  const handleFlockSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await recordFlockChange({
        action: henAction,
        count: henCount,
        reason: henReason,
        loggedBy: userProfile?.name || 'Admin Web',
      });
      showSuccess(
        `Recorded flock change: ${henAction === 'add' ? '+' : '-'}${henCount} hens`
      );
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleYieldSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await recordEggYield({
        producedCount: yieldCount,
        loggedBy: userProfile?.name || 'Admin Web',
      });
      showSuccess(`Recorded +${formatInt(yieldCount)} eggs collected!`);
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReductionSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await recordEggReduction({
        type: redType,
        count: redCount,
        notes: redNotes,
        loggedBy: userProfile?.name || 'Admin Web',
      });
      showSuccess(`Logged ${redCount} eggs (${redType})`);
      setRedNotes('');
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : '#E3E7E1';
  const axisStroke = isDark ? 'rgba(255,255,255,0.55)' : '#525856';
  const lineStroke = isDark ? '#34D399' : '#1B3B2B';
  const areaFill = isDark ? 'rgba(52, 211, 153, 0.2)' : 'rgba(27, 59, 43, 0.14)';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[#12231B] dark:text-white">
          Flock &amp; Production Management
        </h2>
        <p className="text-sm text-[#525856] dark:text-white/65">
          Manage layer batches, mortality, daily egg yields, home usage, and breakage deductions.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          icon={Bird}
          label="Active Flock Count"
          value={`${formatInt(currentHens)} Hens`}
          sub="farm_metrics/current"
          accent="emerald"
        />
        <StatCard
          icon={Egg}
          label="Live Egg Stock"
          value={formatInt(totalEggs)}
          sub="farm_metrics/inventory"
          accent="forest"
        />
        <StatCard
          icon={PlusCircle}
          label="Feed Packet Stock"
          value={`${formatInt(metrics?.feedPacketStock || 0)} Pkts`}
          sub="Auto-updated on Feed entries"
          accent="amber"
        />
      </div>

      {/* Flock Size Chart */}
      <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-6">
        <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white mb-4">
          Flock Size Over Time
        </h3>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={
                flockSeries.length ? flockSeries : [{ label: 'Current', hens: currentHens }]
              }
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="label" stroke={axisStroke} fontSize={11} />
              <YAxis stroke={axisStroke} fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#121C16' : '#FFFFFF',
                  border: isDark ? '1px solid rgba(255,255,255,0.15)' : '1px solid #E3E7E1',
                  borderRadius: '12px',
                  color: isDark ? '#FFFFFF' : '#111827',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="hens"
                stroke={lineStroke}
                fill={areaFill}
                strokeWidth={2.5}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Action Forms */}
      <div className="grid lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleFlockSubmit}
          className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 space-y-3.5"
        >
          <h3 className="font-heading text-sm font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <Bird className="w-4 h-4 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
            Update Flock Batch / Mortality
          </h3>
          <label htmlFor="flock-hen-action" className="sr-only">
            Flock Action
          </label>
          <select
            id="flock-hen-action"
            name="henAction"
            value={henAction}
            onChange={(e) => {
              const val = e.target.value;
              setHenAction(val);
              setHenReason(val === 'add' ? 'New Batch' : 'Natural Death');
            }}
            className={fieldCls}
          >
            <option value="add">Add Hens (+)</option>
            <option value="remove">Deduct Hens (-)</option>
          </select>
          <label htmlFor="flock-hen-count" className="sr-only">
            Hen Count
          </label>
          <input
            id="flock-hen-count"
            name="henCount"
            type="number"
            min={1}
            required
            value={henCount}
            onChange={(e) => setHenCount(Number(e.target.value))}
            className={`${fieldCls} tabular-nums`}
            placeholder="Hen count"
          />
          <label htmlFor="flock-hen-reason" className="sr-only">
            Flock Reason
          </label>
          <select
            id="flock-hen-reason"
            name="henReason"
            value={henReason}
            onChange={(e) => setHenReason(e.target.value)}
            className={fieldCls}
          >
            {henAction === 'add' ? (
              <option value="New Batch">New Batch</option>
            ) : (
              <>
                <option value="Natural Death">Natural Death</option>
                <option value="Culled">Culled</option>
                <option value="Sold">Sold</option>
              </>
            )}
          </select>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold py-2.5 text-xs shadow-lg transition cursor-pointer"
          >
            Save Flock Change
          </button>
        </form>

        <form
          onSubmit={handleYieldSubmit}
          className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 space-y-3.5"
        >
          <h3 className="font-heading text-sm font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <Egg className="w-4 h-4 text-[#1B3B2B] dark:text-emerald-400" strokeWidth={1.75} />
            Record Daily Egg Yield
          </h3>
          <label htmlFor="flock-egg-yield" className="sr-only">
            Eggs Collected
          </label>
          <input
            id="flock-egg-yield"
            name="yieldCount"
            type="number"
            min={1}
            required
            value={yieldCount}
            onChange={(e) => setYieldCount(Number(e.target.value))}
            className={`${fieldCls} tabular-nums`}
            placeholder="Eggs collected"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold py-2.5 text-xs shadow-lg transition cursor-pointer"
          >
            + Add Egg Collection
          </button>
        </form>

        <form
          onSubmit={handleReductionSubmit}
          className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 space-y-3.5"
        >
          <h3 className="font-heading text-sm font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <MinusCircle className="w-4 h-4 text-red-600 dark:text-red-400" strokeWidth={1.75} />
            Log Home Usage / Breakage
          </h3>
          <label htmlFor="flock-red-type" className="sr-only">
            Reduction Type
          </label>
          <select
            id="flock-red-type"
            name="reductionType"
            value={redType}
            onChange={(e) => setRedType(e.target.value)}
            className={fieldCls}
          >
            <option value="breakage">Breakage / Spoilage</option>
            <option value="home_usage">Home Usage</option>
          </select>
          <label htmlFor="flock-red-count" className="sr-only">
            Reduction Egg Count
          </label>
          <input
            id="flock-red-count"
            name="reductionCount"
            type="number"
            min={1}
            required
            value={redCount}
            onChange={(e) => setRedCount(Number(e.target.value))}
            className={`${fieldCls} tabular-nums`}
          />
          <label htmlFor="flock-red-notes" className="sr-only">
            Reduction Notes
          </label>
          <input
            id="flock-red-notes"
            name="reductionNotes"
            type="text"
            value={redNotes}
            onChange={(e) => setRedNotes(e.target.value)}
            placeholder="Notes (optional)"
            className={fieldCls}
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl border border-red-200 dark:border-red-400/25 bg-red-50/50 dark:bg-red-500/10 text-red-700 dark:text-red-300 hover:bg-red-100/70 dark:hover:bg-red-500/20 font-semibold py-2.5 text-xs transition cursor-pointer"
          >
            Deduct From Stock
          </button>
        </form>
      </div>

      {/* History Tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 space-y-3">
          <h3 className="font-heading text-sm font-bold text-[#111827] dark:text-white">
            Recent Flock Ledger
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {flockLedger.slice(0, 15).map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between text-xs rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 px-3 py-2.5"
              >
                <div>
                  <span className="font-bold text-[#111827] dark:text-white tabular-nums">
                    {f.action === 'add' ? `+${f.count}` : `-${f.count}`} Hens
                  </span>{' '}
                  &bull; <span className="text-[#525856] dark:text-white/65">{f.reason}</span>
                </div>
                <span className="text-[#525856] dark:text-white/55 tabular-nums">
                  {formatDateTime(f.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 space-y-3">
          <h3 className="font-heading text-sm font-bold text-[#111827] dark:text-white">
            Recent Egg Logs
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {eggLogs.slice(0, 15).map((e) => (
              <div
                key={e.id}
                className="flex items-center justify-between text-xs rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <StatusBadge status={e.type || 'production'} />
                  <span className="font-bold text-[#111827] dark:text-white tabular-nums">
                    {formatInt(e.count || e.producedCount || e.soldCount || e.brokenCount)} eggs
                  </span>
                </div>
                <span className="text-[#525856] dark:text-white/55 tabular-nums">
                  {formatDateTime(e.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
