import { useEffect, useState } from 'react';
import {
  Clock,
  DollarSign,
  LayoutDashboard,
  MessageSquare,
  PieChart,
  Send,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DashboardLayout from '../components/DashboardLayout';
import { StatCard, StatusBadge } from '../components/CommonUI';
import {
  addDoc,
  collection,
  ensureParticipantChat,
  orderBy,
  sendSupportMessage,
  serverTimestamp,
  subscribeCollection,
  subscribeDoc,
  where,
} from '../services/farmService';
import {
  formatDateTime,
  formatInt,
  formatLkr,
  mapFirestoreError,
  parseDate,
} from '../utils/farmHelpers';
import { db } from '../config/firebase';

const inputCls =
  'w-full rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] px-3.5 py-2 text-xs text-[#111827] dark:text-white focus:border-[#1B3B2B] dark:focus:border-[#2E6F40] outline-none transition';

export default function ShareholderPortalPage() {
  const { userProfile, firebaseUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [holder, setHolder] = useState(null);
  const [equityConfig, setEquityConfig] = useState(null);
  const [profitLogs, setProfitLogs] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);

  const [reqType, setReqType] = useState('buy_more');
  const [reqShares, setReqShares] = useState(100);
  const [reqNote, setReqNote] = useState('');
  const [submittingReq, setSubmittingReq] = useState(false);

  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const uid = firebaseUser?.uid || '';
  const chatId = uid ? `shareholder_${uid}` : '';

  useEffect(() => {
    if (!uid) return undefined;
    const unsubs = [
      subscribeDoc(['shareholders', uid], setHolder),
      subscribeDoc(['farm_settings', 'equity'], setEquityConfig),
      subscribeCollection('monthly_profit_logs', (list) => {
        list.sort(
          (a, b) =>
            (parseDate(b.confirmedAt)?.getTime() || 0) -
            (parseDate(a.confirmedAt)?.getTime() || 0)
        );
        setProfitLogs(list);
      }),
      subscribeCollection(
        'dividend_payouts',
        setPayouts,
        () => {},
        [where('shareholderUid', '==', uid)]
      ),
      subscribeCollection(
        'share_requests',
        (list) => {
          list.sort(
            (a, b) =>
              (parseDate(b.createdAt)?.getTime() || 0) -
              (parseDate(a.createdAt)?.getTime() || 0)
          );
          setRequests(list);
        },
        () => {},
        [where('shareholderUid', '==', uid)]
      ),
    ];

    if (db && chatId) {
      unsubs.push(
        subscribeCollection(
          `support_chats/${chatId}/messages`,
          setMessages,
          () => {},
          [orderBy('createdAt', 'asc')]
        )
      );
    }

    return () => unsubs.forEach((u) => u());
  }, [uid, chatId]);

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatText.trim() || !uid) return;
    setSendingChat(true);
    try {
      await ensureParticipantChat({
        uid,
        name: holder?.name || userProfile?.name || 'Shareholder',
        category: 'shareholder',
      });
      await sendSupportMessage({
        chatId,
        senderId: uid,
        senderName: holder?.name || userProfile?.name || 'Shareholder',
        senderRole: 'shareholder',
        text: chatText,
        incrementAdminUnread: true,
      });
      setChatText('');
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setSendingChat(false);
    }
  };

  const handleSubmitShareRequest = async (e) => {
    e.preventDefault();
    if (!db || !holder) return;
    setSubmittingReq(true);
    try {
      const sharePrice = Number(equityConfig?.sharePriceLkr || 100);
      await addDoc(collection(db, 'share_requests'), {
        shareholderUid: uid,
        shareholderName: holder.name || userProfile?.name || 'Shareholder',
        requestType: reqType,
        requestedShares: Math.max(1, Math.floor(Number(reqShares))),
        estimatedValueLkr: Math.max(1, Math.floor(Number(reqShares))) * sharePrice,
        note: reqNote.trim(),
        status: 'pending',
        adminResponseNote: '',
        createdAt: serverTimestamp(),
      });
      showSuccess('Share request submitted for Admin approval.');
      setReqNote('');
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setSubmittingReq(false);
    }
  };

  const totalShares = Number(equityConfig?.totalShares || 50000);
  const ownedShares = Number(holder?.sharesOwned || 0);
  const ownershipPct = totalShares > 0 ? (ownedShares / totalShares) * 100 : 0;
  const userStatus = String(userProfile?.status || '').toLowerCase();
  const isApproved = Boolean(holder && holder.status === 'active');

  const navItems = isApproved
    ? [
        { href: '#equity-overview', icon: LayoutDashboard, label: 'Portfolio Overview' },
        { href: '#profit-logs', icon: TrendingUp, label: 'Profit Distributions' },
        { href: '#dividend-payouts', icon: DollarSign, label: 'Dividend Payouts' },
        { href: '#share-requests', icon: PieChart, label: 'Share Requests' },
        { href: '#investor-chat', icon: MessageSquare, label: 'Investor Support' },
      ]
    : [
        { href: '#verification-status', icon: Clock, label: 'Verification Gate' },
        { href: '#pending-chat', icon: MessageSquare, label: 'Investor Support' },
      ];

  return (
    <DashboardLayout
      roleTitle="Stakeholder Portal"
      sectionTitle="Stakeholder Equity Portal"
      navItems={navItems}
    >
      <div className="space-y-6">
        {!isApproved ? (
          <div id="verification-status" className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-8 space-y-4">
              {userStatus === 'rejected' ? (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex items-center justify-center text-red-600 dark:text-red-400">
                    <ShieldAlert className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <h2 className="font-heading text-2xl font-extrabold text-[#111827] dark:text-white">
                    Registration Not Approved
                  </h2>
                  <p className="text-sm text-[#525856] dark:text-[#9CA3AF] leading-relaxed">
                    Your shareholder application was marked as rejected by Administration. Please
                    reach out via Investor Support Chat if you need assistance.
                  </p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-700 dark:text-amber-400">
                    <Clock className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-bold">
                    PENDING ADMIN VERIFICATION
                  </div>
                  <h2 className="font-heading text-2xl font-extrabold text-[#111827] dark:text-white">
                    Awaiting Shareholder Approval
                  </h2>
                  <p className="text-sm text-[#525856] dark:text-[#9CA3AF] leading-relaxed">
                    Thank you for registering with Wimalasooriya Farms. Once an Administrator
                    reviews and approves your account in the Admin Console, your equity portfolio
                    and dividend statements will unlock automatically in real time.
                  </p>
                </>
              )}
            </div>

            <div
              id="pending-chat"
              className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 flex flex-col h-[420px]"
            >
              <div className="flex items-center gap-2 pb-3 border-b border-[#E5E7E2] dark:border-[#262E2B]">
                <MessageSquare
                  className="w-5 h-5 text-[#1B3B2B] dark:text-[#86EFAC]"
                  strokeWidth={1.75}
                />
                <div>
                  <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                    Investor Relations Support
                  </h3>
                  <p className="text-[11px] text-[#525856] dark:text-[#9CA3AF]">
                    Message Admin directly
                  </p>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
                {messages.length === 0 ? (
                  <p className="text-xs text-[#525856] dark:text-[#9CA3AF] text-center pt-10">
                    No messages yet. Ask about onboarding or share allocations.
                  </p>
                ) : (
                  messages.map((m) => {
                    const mine = m.senderId === uid;
                    return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs ${
                            mine
                              ? 'bg-[#1B3B2B] dark:bg-[#2E6F40] text-white'
                              : 'bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-[#F3F4F6]'
                          }`}
                        >
                          <div className="font-bold text-[10px] opacity-75 mb-0.5">
                            {m.senderName}
                          </div>
                          <div>{m.text}</div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <form
                onSubmit={handleSendChat}
                className="pt-3 border-t border-[#E5E7E2] dark:border-[#262E2B] flex gap-2"
              >
                <label htmlFor="shareholder-pending-chat" className="sr-only">
                  Message Investor Desk
                </label>
                <input
                  id="shareholder-pending-chat"
                  name="pendingChatMessage"
                  type="text"
                  placeholder="Message investor desk..."
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="submit"
                  disabled={sendingChat}
                  aria-label="Send message"
                  className="rounded-xl bg-[#1B3B2B] dark:bg-[#2E6F40] text-white px-3.5 py-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div id="equity-overview" className="space-y-6">
            {/* Unlocked Shareholder Portfolio KPIs */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={PieChart}
                label="Shares Owned"
                value={formatInt(ownedShares)}
                sub={`Cert: ${holder.certificateNo || 'Pending Allocation'}`}
                accent="forest"
              />
              <StatCard
                icon={TrendingUp}
                label="Ownership Share"
                value={`${ownershipPct.toFixed(2)}%`}
                sub={`Invested: ${formatLkr(holder.totalInvestedLkr)}`}
                accent="forest"
              />
              <StatCard
                icon={DollarSign}
                label="Unpaid Dividends"
                value={formatLkr(holder.unpaidDividendBalanceLkr)}
                sub={`Min payout: ${formatLkr(equityConfig?.minDividendPayoutLkr || 5000)}`}
                accent="emerald"
              />
              <StatCard
                icon={DollarSign}
                label="Total Paid Out"
                value={formatLkr(holder.totalDividendsPaidLkr)}
                sub={`Total earned: ${formatLkr(holder.totalDividendsEarnedLkr)}`}
                accent="amber"
              />
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
              {/* Profit Logs & Payouts */}
              <div className="lg:col-span-7 space-y-6">
                <div
                  id="profit-logs"
                  className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#16A34A]" strokeWidth={1.75} />
                    <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                      Confirmed Profit Distributions
                    </h2>
                  </div>
                  {profitLogs.length === 0 ? (
                    <p className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                      No profit distributions published yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-60 overflow-y-auto">
                      {profitLogs.map((log) => (
                        <div
                          key={log.id}
                          className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-3.5 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm font-bold text-[#111827] dark:text-white">
                              {log.periodLabel || log.id}
                            </div>
                            <div className="text-xs text-[#525856] dark:text-[#9CA3AF] tabular-nums">
                              Confirmed Profit: {formatLkr(log.confirmedProfit)} &bull; Pool:{' '}
                              {formatLkr(log.totalAllocatedInvestorPayout)}
                            </div>
                          </div>
                          <StatusBadge status={log.status || 'confirmed'} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  id="dividend-payouts"
                  className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <DollarSign
                      className="w-5 h-5 text-[#1B3B2B] dark:text-[#86EFAC]"
                      strokeWidth={1.75}
                    />
                    <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                      My Dividend Payouts
                    </h2>
                  </div>
                  {payouts.length === 0 ? (
                    <p className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                      No cycle payouts recorded for your account yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {payouts.map((p) => (
                        <div
                          key={p.id}
                          className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-3 flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-bold text-[#111827] dark:text-white">
                              {p.periodLabel}
                            </div>
                            <div className="text-[#525856] dark:text-[#9CA3AF] tabular-nums">
                              {p.sharesSnapshot} shares ({Number(p.ownershipPct || 0).toFixed(2)}%)
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                              {formatLkr(p.payoutAmountLkr)}
                            </span>
                            <StatusBadge status={p.status} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Share Requests + Support Chat */}
              <div className="lg:col-span-5 space-y-6">
                <form
                  id="share-requests"
                  onSubmit={handleSubmitShareRequest}
                  className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-3.5"
                >
                  <div className="flex items-center gap-2">
                    <PieChart
                      className="w-5 h-5 text-[#1B3B2B] dark:text-[#86EFAC]"
                      strokeWidth={1.75}
                    />
                    <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                      Submit Share Request
                    </h2>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="shareholder-req-type" className="sr-only">
                        Request Type
                      </label>
                      <select
                        id="shareholder-req-type"
                        name="requestType"
                        value={reqType}
                        onChange={(e) => setReqType(e.target.value)}
                        className={inputCls}
                      >
                        <option value="buy_more">Buy More Shares</option>
                        <option value="buyback_exit">Buyback / Exit</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="shareholder-req-shares" className="sr-only">
                        Requested Shares
                      </label>
                      <input
                        id="shareholder-req-shares"
                        name="requestedShares"
                        type="number"
                        min={1}
                        value={reqShares}
                        onChange={(e) => setReqShares(Number(e.target.value))}
                        className={`${inputCls} tabular-nums`}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="shareholder-req-note" className="sr-only">
                      Note for Admin
                    </label>
                    <input
                      id="shareholder-req-note"
                      name="requestNote"
                      type="text"
                      placeholder="Optional note for Admin..."
                      value={reqNote}
                      onChange={(e) => setReqNote(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReq}
                    className="w-full rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold py-2.5 text-xs transition cursor-pointer"
                  >
                    {submittingReq ? 'Submitting...' : 'Send Request to Admin'}
                  </button>

                  {requests.length > 0 && (
                    <div className="pt-2 space-y-1.5 max-h-32 overflow-y-auto">
                      {requests.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between text-[11px] bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] px-3 py-2 rounded-lg"
                        >
                          <span className="text-[#111827] dark:text-[#E5E7EB]">
                            {r.requestType === 'buy_more' ? 'Buy' : 'Sell'} {r.requestedShares} sh
                            &bull; {formatDateTime(r.createdAt)}
                          </span>
                          <StatusBadge status={r.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </form>

                <div
                  id="investor-chat"
                  className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-5 flex flex-col h-[340px]"
                >
                  <div className="flex items-center gap-2 pb-2.5 border-b border-[#E5E7E2] dark:border-[#262E2B]">
                    <MessageSquare
                      className="w-4 h-4 text-[#1B3B2B] dark:text-[#86EFAC]"
                      strokeWidth={1.75}
                    />
                    <h3 className="font-heading text-sm font-bold text-[#111827] dark:text-white">
                      Investor Support Chat
                    </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto py-3 space-y-2">
                    {messages.map((m) => {
                      const mine = m.senderId === uid;
                      return (
                        <div
                          key={m.id}
                          className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[82%] rounded-2xl px-3 py-1.5 text-xs ${
                              mine
                                ? 'bg-[#1B3B2B] dark:bg-[#2E6F40] text-white'
                                : 'bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-[#F3F4F6]'
                            }`}
                          >
                            <div className="font-bold text-[10px] opacity-75">{m.senderName}</div>
                            <div>{m.text}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <form
                    onSubmit={handleSendChat}
                    className="pt-2 border-t border-[#E5E7E2] dark:border-[#262E2B] flex gap-2"
                  >
                    <label htmlFor="shareholder-chat-msg" className="sr-only">
                      Support Message
                    </label>
                    <input
                      id="shareholder-chat-msg"
                      name="chatMessage"
                      type="text"
                      placeholder="Type a message..."
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      className={`${inputCls} flex-1`}
                    />
                    <button
                      type="submit"
                      disabled={sendingChat}
                      aria-label="Send message"
                      className="rounded-xl bg-[#1B3B2B] dark:bg-[#2E6F40] text-white px-3 py-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
