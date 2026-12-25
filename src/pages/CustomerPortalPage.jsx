import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Egg,
  Gift,
  LayoutDashboard,
  MessageSquare,
  Send,
  ShoppingBag,
  Store,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DashboardLayout from '../components/DashboardLayout';
import {
  LoadingSkeleton,
  Modal,
  StatCard,
  StatusBadge,
} from '../components/CommonUI';
import {
  CustomerLoyaltyBanner,
  LoyaltyGuideContent,
} from '../components/LoyaltyBadges';
import {
  doc,
  ensureParticipantChat,
  orderBy,
  placeCustomerOrder,
  sendSupportMessage,
  submitCustomerEggBagClaim,
  subscribeCollection,
  subscribeDoc,
  updateDoc,
  where,
} from '../services/farmService';
import {
  calculateLoyaltyTier,
  formatDateTime,
  formatInt,
  formatLkr,
  mapFirestoreError,
  parseDate,
} from '../utils/farmHelpers';
import { db } from '../config/firebase';

const inputCls =
  'w-full rounded-xl bg-white border border-[#DCE6E0] text-[#0D2117] dark:bg-[#0B140F] dark:border-[#1E3529] dark:text-white focus:border-[#0F764A] dark:focus:border-[#10B981] px-4 py-2.5 text-sm font-semibold outline-none transition';

const glassCard =
  'rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl';

export default function CustomerPortalPage() {
  const { userProfile, firebaseUser } = useAuth();
  const { showSuccess, showError } = useToast();

  const [inventory, setInventory] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [settings, setSettings] = useState(null);
  const [orders, setOrders] = useState([]);
  const [claims, setClaims] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const [orderQty, setOrderQty] = useState(100);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [claimQty, setClaimQty] = useState(1);
  const [claimingBag, setClaimingBag] = useState(false);
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const uid = firebaseUser?.uid || '';
  const chatId = uid ? `customer_${uid}` : '';

  useEffect(() => {
    if (!uid) return undefined;
    const unsubs = [
      subscribeDoc(['farm_metrics', 'inventory'], setInventory),
      subscribeDoc(['farm_metrics', 'current'], setMetrics),
      subscribeDoc(['farm_settings', 'main_settings'], setSettings),
      subscribeCollection(
        'orders',
        (list) => {
          list.sort(
            (a, b) =>
              (parseDate(b.timestamp)?.getTime() || 0) -
              (parseDate(a.timestamp)?.getTime() || 0)
          );
          setOrders(list);
          setLoading(false);
        },
        (e) => showError(mapFirestoreError(e)),
        [where('customerId', '==', uid)]
      ),
      subscribeCollection(
        'egg_bag_claims',
        (list) => {
          list.sort(
            (a, b) =>
              (parseDate(b.createdAt)?.getTime() || 0) -
              (parseDate(a.createdAt)?.getTime() || 0)
          );
          setClaims(list);
        },
        () => {},
        [where('customerId', '==', uid)]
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
  }, [uid, chatId, showError]);

  const unitPrice = Number(settings?.unitEggPrice || metrics?.unitEggPrice || 40);
  const liveStock = Number(inventory?.totalEggs ?? metrics?.todayEggCount ?? 0);
  const lifetimeEggs = Number(userProfile?.lifetimeEggsPurchased || 0);
  const eggBagBalance = Number(userProfile?.eggBagBalance || 0);
  const carryOver = Number(userProfile?.eggBagCarryOver ?? lifetimeEggs % 100);
  const totalClaimed = Number(userProfile?.totalEggBagClaimed || 0);
  const tier =
    userProfile?.loyaltyTier && userProfile.loyaltyTier !== 'None'
      ? userProfile.loyaltyTier
      : calculateLoyaltyTier(lifetimeEggs);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacingOrder(true);
    try {
      await placeCustomerOrder({
        customer: { ...userProfile, uid },
        quantity: orderQty,
        unitPrice,
      });
      showSuccess(`Order for ${formatInt(orderQty)} eggs placed successfully!`);
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleCancelOrder = async (order) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), { status: 'Cancelled' });
      showSuccess('Order cancelled.');
    } catch (err) {
      showError(mapFirestoreError(err));
    }
  };

  const handleClaimEggBag = async (e) => {
    e.preventDefault();
    setClaimingBag(true);
    try {
      await submitCustomerEggBagClaim({
        customer: { ...userProfile, uid },
        claimedCount: claimQty,
      });
      showSuccess(`Claimed ${claimQty} free Egg Bag egg(s)! Pending farm dispatch.`);
      setClaimQty(1);
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setClaimingBag(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatText.trim() || !uid) return;
    setSendingChat(true);
    try {
      await ensureParticipantChat({
        uid,
        name: userProfile?.shopName || userProfile?.name || 'Customer',
        category: 'customer',
      });
      await sendSupportMessage({
        chatId,
        senderId: uid,
        senderName: userProfile?.shopName || userProfile?.name || 'Customer',
        senderRole: 'customer',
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

  const navItems = [
    { href: '#shop-overview', icon: LayoutDashboard, label: 'Overview' },
    { href: '#place-order', icon: ShoppingBag, label: 'Place Order' },
    { href: '#egg-bag', icon: Gift, label: 'My Egg Bag' },
    { href: '#order-history', icon: Store, label: 'Order History' },
    { href: '#shop-support', icon: MessageSquare, label: 'Farm Support Chat' },
    {
      icon: BookOpen,
      label: 'Loyalty & Badge Guide',
      onClick: () => setGuideOpen(true),
    },
  ];

  const headerActions = (
    <button
      type="button"
      onClick={() => setGuideOpen(true)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE6E0] bg-[#EEF5F1] text-[#0F764A] dark:border-[#1E3529] dark:bg-white/10 dark:text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#DCE6E0] dark:hover:bg-white/15 transition cursor-pointer"
    >
      <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
      <span className="hidden sm:inline">Badge Guide</span>
    </button>
  );

  return (
    <DashboardLayout
      roleTitle="Commercial Shop"
      sectionTitle="Commercial Shop Portal"
      navItems={navItems}
      headerActions={headerActions}
    >
      <div id="shop-overview" className="space-y-6">
        <CustomerLoyaltyBanner
          lifetimeEggs={lifetimeEggs}
          tierOverride={tier}
          eggBagBalance={eggBagBalance}
          carryOver={carryOver}
          totalClaimed={totalClaimed}
          onOpenGuide={() => setGuideOpen(true)}
        />

        {/* Top KPIs */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Egg}
            label="Live Egg Rate"
            value={formatLkr(unitPrice)}
            sub={`Live Farm Stock: ${formatInt(liveStock)} eggs`}
            accent="forest"
          />
          <StatCard
            icon={Award}
            label="Loyalty Status"
            value={tier === 'None' ? 'Bronze' : tier}
            sub={`${formatInt(lifetimeEggs)} lifetime eggs delivered`}
            accent="amber"
          />
          <StatCard
            icon={Gift}
            label="My Egg Bag"
            value={`${formatInt(eggBagBalance)} Free Eggs`}
            sub={`Carry-over: ${carryOver}/100 (${formatInt(totalClaimed)} claimed)`}
            accent="emerald"
          />
          <StatCard
            icon={ShoppingBag}
            label="Orders Placed"
            value={formatInt(orders.length)}
            sub={`${orders.filter((o) => o.status === 'Pending').length} pending approval`}
            accent="forest"
          />
        </div>

        {/* Order Form + Egg Bag Claim */}
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            id="place-order"
            onSubmit={handlePlaceOrder}
            className={`lg:col-span-7 ${glassCard} p-6 space-y-4`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EEF5F1] border border-[#DCE6E0] text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                  Place Wholesale Egg Order
                </h2>
                <p className="text-xs text-[#4B5E54] dark:text-white/60">
                  Minimum 50 eggs. Points &amp; My Egg Bag bonuses credit automatically upon delivery.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-end">
              <div>
                <label
                  htmlFor="customer-order-qty"
                  className="block text-xs font-semibold text-[#0D2117] dark:text-white/80 mb-1.5"
                >
                  Egg Quantity *
                </label>
                <input
                  id="customer-order-qty"
                  name="orderQuantity"
                  type="number"
                  min={50}
                  step={10}
                  required
                  value={orderQty}
                  onChange={(e) => setOrderQty(Number(e.target.value))}
                  className={`${inputCls} tabular-nums`}
                />
              </div>
              <div className="rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 dark:bg-[#10B981]/12 dark:border-[#10B981]/30 px-4 py-2.5">
                <div className="text-[11px] font-medium text-[#4B5E54] dark:text-white/65">
                  Estimated Total
                </div>
                <div className="font-heading text-lg font-extrabold text-[#0F764A] dark:text-[#10B981] tabular-nums">
                  {formatLkr(orderQty * unitPrice)}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold px-6 py-3 text-sm transition-all disabled:opacity-60 cursor-pointer"
            >
              {placingOrder ? 'Placing Order...' : 'Submit Wholesale Order'}
            </button>
          </form>

          <form
            id="egg-bag"
            onSubmit={handleClaimEggBag}
            className={`lg:col-span-5 ${glassCard} p-6 space-y-4`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                <Gift className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                  Claim Free Egg Bag Rewards
                </h2>
                <p className="text-xs text-[#4B5E54] dark:text-white/60">
                  Available:{' '}
                  <strong className="text-[#0F764A] dark:text-[#10B981] tabular-nums">
                    {eggBagBalance} eggs
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <label htmlFor="customer-claim-qty" className="sr-only">
                Free Eggs to Claim
              </label>
              <input
                id="customer-claim-qty"
                name="claimQuantity"
                type="number"
                min={1}
                max={Math.max(1, eggBagBalance)}
                disabled={eggBagBalance <= 0}
                value={claimQty}
                onChange={(e) => setClaimQty(Number(e.target.value))}
                className={`${inputCls} flex-1 tabular-nums disabled:opacity-50`}
              />
              <button
                type="submit"
                disabled={claimingBag || eggBagBalance <= 0}
                className="rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold px-5 py-2.5 text-sm disabled:opacity-40 transition whitespace-nowrap cursor-pointer"
              >
                {claimingBag ? 'Claiming...' : 'Claim Free Eggs'}
              </button>
            </div>

            {claims.length > 0 && (
              <div className="pt-2 space-y-2 max-h-36 overflow-y-auto">
                {claims.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between text-xs rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] px-3 py-2"
                  >
                    <span className="text-[#0D2117] dark:text-white/85">
                      <strong className="tabular-nums">{c.claimedCount} eggs</strong> &bull;{' '}
                      {formatDateTime(c.createdAt)}
                    </span>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>

        {/* Order History & Support Chat */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div id="order-history" className={`lg:col-span-7 ${glassCard} p-6 space-y-4`}>
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-[#0F764A] dark:text-[#10B981]" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                Order History
              </h2>
            </div>

            {loading ? (
              <LoadingSkeleton rows={4} />
            ) : orders.length === 0 ? (
              <div className="text-sm text-[#4B5E54] dark:text-white/55 py-8 text-center">
                No wholesale orders placed yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] dark:hover:bg-white/[0.06] p-4 flex flex-wrap items-center justify-between gap-3 transition"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#0D2117] dark:text-white flex items-center gap-2 tabular-nums">
                        <Egg
                          className="w-4 h-4 text-[#0F764A] dark:text-[#10B981]"
                          strokeWidth={1.75}
                        />
                        {formatInt(o.quantity)} Eggs &bull; {formatLkr(o.totalPrice)}
                      </div>
                      <div className="text-xs text-[#4B5E54] dark:text-white/60 mt-0.5">
                        #{o.id.slice(0, 8)} &bull; {formatDateTime(o.timestamp)}
                        {o.earnedBagEggs > 0 && (
                          <span className="text-[#0F764A] dark:text-[#10B981] font-semibold">
                            {' '}
                            &bull; +{o.earnedBagEggs} Egg Bag
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={o.status} />
                      {o.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(o)}
                          className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-300 hover:underline font-semibold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            id="shop-support"
            className={`lg:col-span-5 ${glassCard} p-6 flex flex-col h-[480px]`}
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#DCE6E0] dark:border-[#1E3529]">
              <MessageSquare
                className="w-5 h-5 text-[#0F764A] dark:text-[#10B981]"
                strokeWidth={1.75}
              />
              <div>
                <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                  Live Farm Support Chat
                </h2>
                <p className="text-[11px] text-[#4B5E54] dark:text-white/60">
                  Direct line to Wimalasooriya Dispatch
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
              {messages.length === 0 ? (
                <p className="text-xs text-[#4B5E54] dark:text-white/55 text-center pt-10">
                  Send a message for delivery updates or wholesale questions.
                </p>
              ) : (
                messages.map((m) => {
                  const mine = m.senderId === uid;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs ${
                          mine
                            ? 'bg-[#0F764A] text-white dark:bg-[#10B981] dark:text-[#04140B] font-medium'
                            : 'bg-[#EEF5F1] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/[0.06] dark:border-[#1E3529] dark:text-white'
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
              className="pt-3 border-t border-[#DCE6E0] dark:border-[#1E3529] flex gap-2"
            >
              <label htmlFor="customer-chat-msg" className="sr-only">
                Support Chat Message
              </label>
              <input
                id="customer-chat-msg"
                name="chatMessage"
                type="text"
                placeholder="Type a message..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                className="flex-1 rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] text-[#0D2117] dark:bg-[#0B140F] dark:border-[#1E3529] dark:text-white dark:placeholder:text-white/40 px-3.5 py-2 text-xs outline-none focus:border-[#0F764A] dark:focus:border-[#10B981]"
              />
              <button
                type="submit"
                disabled={sendingChat}
                aria-label="Send message"
                className="rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] px-3.5 py-2 font-bold cursor-pointer"
              >
                <Send className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </form>
          </div>
        </div>
      </div>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Loyalty & Badge Guide"
        subtitle="Points, Lifetime Tiers & 1-per-100 Egg Bag"
        maxWidth="max-w-4xl"
      >
        <LoyaltyGuideContent />
      </Modal>
    </DashboardLayout>
  );
}
