import { useEffect, useState } from 'react';
import { Check, PieChart, TrendingUp, UserCheck, X } from 'lucide-react';
import { EmptyState, Modal, StatCard, StatusBadge } from '../../components/CommonUI';
import { useToast } from '../../context/ToastContext';
import {
  approvePendingShareholder,
  rejectPendingShareholder,
  resolveShareRequest,
  subscribeCollection,
  subscribeDoc,
  where,
} from '../../services/farmService';
import {
  formatDateTime,
  formatInt,
  formatLkr,
  mapFirestoreError,
  parseDate,
} from '../../utils/farmHelpers';

export default function AdminShareholdersPage() {
  const { showSuccess, showError } = useToast();
  const [equityConfig, setEquityConfig] = useState(null);
  const [holders, setHolders] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [shareRequests, setShareRequests] = useState([]);
  const [approveModal, setApproveModal] = useState(null);
  const [initialShares, setInitialShares] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const unsubs = [
      subscribeDoc(['farm_settings', 'equity'], setEquityConfig),
      subscribeCollection('shareholders', (list) => {
        list.sort((a, b) => Number(b.sharesOwned || 0) - Number(a.sharesOwned || 0));
        setHolders(list);
      }),
      subscribeCollection(
        'users',
        (list) => {
          list.sort(
            (a, b) =>
              (parseDate(b.createdAt)?.getTime() || 0) -
              (parseDate(a.createdAt)?.getTime() || 0)
          );
          setPendingUsers(list);
        },
        () => {},
        [where('role', '==', 'shareholder')]
      ),
      subscribeCollection('share_requests', (list) => {
        list.sort((a, b) => {
          const ap = a.status === 'pending';
          const bp = b.status === 'pending';
          if (ap !== bp) return ap ? -1 : 1;
          return (
            (parseDate(b.createdAt)?.getTime() || 0) -
            (parseDate(a.createdAt)?.getTime() || 0)
          );
        });
        setShareRequests(list);
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const activeHolderUids = new Set(holders.filter((h) => h.status === 'active').map((h) => h.id));
  const pendingSignups = pendingUsers.filter((u) => {
    const st = String(u.status || '').toLowerCase();
    return !activeHolderUids.has(u.id) && st !== 'rejected' && st !== 'active' && st !== 'approved';
  });

  const poolLimit = Number(equityConfig?.investorPoolLimit || 10000);
  const allocated = Number(equityConfig?.allocatedInvestorShares || 0);
  const available = Math.max(0, poolLimit - allocated);
  const totalShares = Number(equityConfig?.totalShares || 50000);
  const sharePrice = Number(equityConfig?.sharePriceLkr || 100);

  const handleConfirmApprove = async (e) => {
    e.preventDefault();
    if (!approveModal) return;
    setBusy(true);
    try {
      await approvePendingShareholder({
        applicant: approveModal,
        initialShares,
      });
      showSuccess(`Approved ${approveModal.name} as a Shareholder!`);
      setApproveModal(null);
      setInitialShares(0);
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRejectSignup = async (u) => {
    try {
      await rejectPendingShareholder(u);
      showSuccess(`Rejected sign-up for ${u.name}.`);
    } catch (err) {
      showError(mapFirestoreError(err));
    }
  };

  const handleResolveRequest = async (req, approve) => {
    try {
      await resolveShareRequest(req, approve);
      showSuccess(`Share request ${approve ? 'approved' : 'rejected'}.`);
    } catch (err) {
      showError(mapFirestoreError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[#12231B] dark:text-white">
          Shareholder Management &amp; Approvals
        </h2>
        <p className="text-sm text-[#525856] dark:text-white/65">
          Review self-registered investors, assign initial equity, manage cap table, and resolve
          share requests.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          icon={PieChart}
          label="Investor Pool Allocated"
          value={`${formatInt(allocated)} / ${formatInt(poolLimit)}`}
          sub={`${formatInt(available)} shares left in pool`}
          accent="forest"
        />
        <StatCard
          icon={TrendingUp}
          label="Share Price"
          value={formatLkr(sharePrice)}
          sub={`Active Shareholders: ${holders.filter((h) => h.status === 'active').length}/${equityConfig?.maxShareholders || 49}`}
          accent="emerald"
        />
        <StatCard
          icon={UserCheck}
          label="Pending Sign-Ups"
          value={pendingSignups.length}
          sub={`${shareRequests.filter((r) => r.status === 'pending').length} pending share requests`}
          accent={pendingSignups.length > 0 ? 'amber' : 'forest'}
        />
      </div>

      {/* Pending Shareholder Approvals */}
      <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#1B3B2B] dark:text-emerald-400" strokeWidth={1.75} />
            Pending Shareholder Sign-Ups
          </h3>
          {pendingSignups.length > 0 && (
            <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-[#D6B265]/15 text-amber-800 dark:text-[#D6B265] border border-amber-200 dark:border-[#D6B265]/30 tabular-nums">
              {pendingSignups.length} Waiting
            </span>
          )}
        </div>

        {pendingSignups.length === 0 ? (
          <p className="text-xs text-[#525856] dark:text-white/55">
            No pending shareholder sign-up approvals.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {pendingSignups.map((u) => (
              <div
                key={u.id}
                className="rounded-2xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#111827] dark:text-white">
                      {u.name}
                    </div>
                    <div className="text-xs text-[#525856] dark:text-white/60">{u.email}</div>
                  </div>
                  <StatusBadge status="pending" />
                </div>
                <div className="text-xs text-[#525856] dark:text-white/60 space-y-0.5">
                  <div>Phone: {u.phone || 'Not provided'}</div>
                  <div>Registered: {formatDateTime(u.createdAt)}</div>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleRejectSignup(u)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-red-200 dark:border-red-400/25 bg-red-50/50 dark:bg-red-500/10 text-red-700 dark:text-red-300 py-2 text-xs font-semibold cursor-pointer transition"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInitialShares(0);
                      setApproveModal(u);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] py-2 text-xs font-semibold shadow-lg cursor-pointer transition"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Approve &amp; Assign Equity
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share Requests */}
      <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-6 space-y-3">
        <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
          Share Buy-More &amp; Exit Requests
        </h3>
        {shareRequests.length === 0 ? (
          <p className="text-xs text-[#525856] dark:text-white/55">
            No investor share requests submitted yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {shareRequests.map((r) => (
              <div
                key={r.id}
                className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#111827] dark:text-white flex items-center gap-2">
                    {r.shareholderName}
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="text-[#525856] dark:text-white/60 mt-0.5 tabular-nums">
                    {r.requestType === 'buy_more' ? 'Buy Additional' : 'Buy-Back / Exit'}:{' '}
                    <strong className="text-[#111827] dark:text-white">
                      {formatInt(r.requestedShares)} shares
                    </strong>{' '}
                    &bull; Est. {formatLkr(r.estimatedValueLkr)}
                  </div>
                </div>
                {r.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveRequest(r, false)}
                      className="rounded-xl border border-red-200 dark:border-red-400/25 bg-red-50/50 dark:bg-red-500/10 text-red-700 dark:text-red-300 px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveRequest(r, true)}
                      className="rounded-xl bg-[#1B3B2B] text-white dark:bg-white dark:text-[#101C15] px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      Approve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Shareholders Cap Table */}
      <div className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-6 space-y-4">
        <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
          Active Shareholders Cap Table
        </h3>
        {holders.length === 0 ? (
          <EmptyState icon={TrendingUp} title="No Shareholders Active" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F3F4F2] dark:bg-white/[0.03] border-b border-[#E3E7E1] dark:border-white/10 text-[#525856] dark:text-white/55 uppercase tracking-[0.12em] text-[11px]">
                  <th className="py-2.5 px-3 font-semibold">Investor</th>
                  <th className="py-2.5 px-3 font-semibold">Certificate</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Shares</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Ownership</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Invested</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7E1] dark:divide-white/10">
                {holders.map((h) => {
                  const pct =
                    totalShares > 0 ? (Number(h.sharesOwned || 0) / totalShares) * 100 : 0;
                  return (
                    <tr
                      key={h.id}
                      className="hover:bg-[#F8F8F5] dark:hover:bg-white/[0.04] transition-colors"
                    >
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#111827] dark:text-white">{h.name}</div>
                        <div className="text-[11px] text-[#525856] dark:text-white/55">
                          {h.email}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#525856] dark:text-white/65">
                        {h.certificateNo || 'Pending'}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-[#1B3B2B] dark:text-emerald-400 tabular-nums">
                        {formatInt(h.sharesOwned)}
                      </td>
                      <td className="py-3 px-3 text-right text-[#111827] dark:text-white/85 tabular-nums">
                        {pct.toFixed(2)}%
                      </td>
                      <td className="py-3 px-3 text-right text-[#16A34A] dark:text-emerald-400 font-semibold tabular-nums">
                        {formatLkr(h.totalInvestedLkr)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <StatusBadge status={h.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(approveModal)}
        onClose={() => setApproveModal(null)}
        title="Approve Shareholder Sign-Up"
        subtitle={approveModal ? `${approveModal.name} (${approveModal.email})` : ''}
      >
        {approveModal && (
          <form onSubmit={handleConfirmApprove} className="space-y-4">
            <div className="text-xs text-[#525856] dark:text-white/65 space-y-1 bg-[#F8F8F5] dark:bg-white/[0.04] p-3.5 rounded-xl border border-[#E3E7E1] dark:border-white/10">
              <div>Phone: {approveModal.phone || 'Not provided'}</div>
              <div className="text-[#1B3B2B] dark:text-emerald-400 font-semibold tabular-nums">
                Available in Pool: {formatInt(available)} shares &bull; {formatLkr(sharePrice)} /
                share
              </div>
            </div>
            <div>
              <label
                htmlFor="approve-initial-shares"
                className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1.5"
              >
                Initial Shares to Assign (Default 0)
              </label>
              <input
                id="approve-initial-shares"
                name="initialShares"
                type="number"
                min={0}
                max={available}
                value={initialShares}
                onChange={(e) => setInitialShares(Number(e.target.value))}
                className="w-full rounded-xl bg-[#F8F8F5] dark:bg-white/[0.05] border border-[#E3E7E1] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#111827] dark:text-white outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60 tabular-nums"
              />
              {initialShares > 0 && (
                <p className="text-xs text-[#16A34A] dark:text-emerald-400 font-bold mt-1 tabular-nums">
                  Allocation Value: {formatLkr(initialShares * sharePrice)}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold py-2.5 text-sm shadow-lg cursor-pointer transition"
            >
              {busy ? 'Creating Shareholder...' : 'Confirm Approval'}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
