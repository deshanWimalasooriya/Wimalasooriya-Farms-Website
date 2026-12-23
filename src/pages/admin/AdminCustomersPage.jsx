import { useEffect, useState } from 'react';
import { Edit3, MapPin, Phone, Search, Store } from 'lucide-react';
import {
  EmptyState,
  LoyaltyBadgeChip,
  Modal,
  StatusBadge,
} from '../../components/CommonUI';
import ShopMap from '../../components/ShopMap';
import { useToast } from '../../context/ToastContext';
import { db } from '../../config/firebase';
import {
  doc,
  logActivity,
  serverTimestamp,
  subscribeCollection,
  updateDoc,
} from '../../services/farmService';
import {
  formatDateTime,
  formatInt,
  formatLkr,
  mapFirestoreError,
  parseDate,
} from '../../utils/farmHelpers';

const fieldCls =
  'w-full rounded-xl bg-white dark:bg-white/[0.05] border border-[#E3E7E1] dark:border-white/15 px-3 py-2 text-xs text-[#111827] dark:text-white outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60';

export default function AdminCustomersPage() {
  const { showSuccess, showError } = useToast();
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [claims, setClaims] = useState([]);
  const [search, setSearch] = useState('');
  const [showMap, setShowMap] = useState(true);
  const [selectedShop, setSelectedShop] = useState(null);
  const [editingShop, setEditingShop] = useState(false);
  const [editForm, setEditForm] = useState({
    shopName: '',
    shopAddress: '',
    phone: '',
    latitude: '',
    longitude: '',
  });
  const [savingShop, setSavingShop] = useState(false);

  useEffect(() => {
    const unsubs = [
      subscribeCollection('users', (list) => {
        setCustomers(
          list.filter((u) => String(u.role || '').toLowerCase().includes('customer'))
        );
      }),
      subscribeCollection('orders', setOrders),
      subscribeCollection('egg_bag_claims', setClaims),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      (c.shopName || '').toLowerCase().includes(q) ||
      (c.name || '').toLowerCase().includes(q) ||
      (c.shopAddress || '').toLowerCase().includes(q)
    );
  });

  const selectedOrders = selectedShop
    ? orders
        .filter((o) => o.customerId === selectedShop.id)
        .sort(
          (a, b) =>
            (parseDate(b.timestamp)?.getTime() || 0) -
            (parseDate(a.timestamp)?.getTime() || 0)
        )
    : [];
  const selectedClaims = selectedShop
    ? claims.filter((c) => c.customerId === selectedShop.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#12231B] dark:text-white">
            Customers Registry, History &amp; Route Map
          </h2>
          <p className="text-sm text-[#525856] dark:text-white/65">
            Inspect commercial shops, loyalty tiers, Egg Bag balances, and GPS delivery routes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMap((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-white/[0.06] border border-[#E3E7E1] dark:border-white/15 px-4 py-2 text-xs font-semibold text-[#1B3B2B] dark:text-white hover:bg-[#F3F4F2] dark:hover:bg-white/12 transition cursor-pointer"
        >
          <MapPin className="w-4 h-4" strokeWidth={1.75} />
          {showMap ? 'Hide Route Map' : 'Show Route Map'}
        </button>
      </div>

      {showMap && <ShopMap shops={filtered} onSelectShop={setSelectedShop} />}

      <div className="relative max-w-md">
        <label htmlFor="admin-customer-search" className="sr-only">
          Search Shops
        </label>
        <Search
          className="w-4 h-4 text-[#525856] dark:text-white/55 absolute left-3.5 top-3"
          strokeWidth={1.75}
        />
        <input
          id="admin-customer-search"
          name="customerSearch"
          type="text"
          placeholder="Search shop name, owner, or town..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl bg-white dark:bg-white/[0.05] border border-[#E3E7E1] dark:border-white/15 pl-10 pr-4 py-2.5 text-sm text-[#111827] dark:text-white placeholder:text-[#525856] dark:placeholder:text-white/40 outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Store} title="No Shops Found" />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((shop) => (
            <div
              key={shop.id}
              onClick={() => setSelectedShop(shop)}
              className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 cursor-pointer space-y-3 wf-card-hover"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                    {shop.shopName || shop.name}
                  </h3>
                  <p className="text-xs text-[#525856] dark:text-white/60">{shop.name}</p>
                </div>
                <LoyaltyBadgeChip
                  lifetimeEggs={shop.lifetimeEggsPurchased}
                  tierOverride={shop.loyaltyTier}
                />
              </div>

              <div className="text-xs text-[#525856] dark:text-white/65 space-y-1">
                <div className="flex items-center gap-1.5">
                  <MapPin
                    className="w-3.5 h-3.5 text-[#1B3B2B] dark:text-emerald-400 shrink-0"
                    strokeWidth={1.75}
                  />
                  <span className="truncate">{shop.shopAddress || 'No address saved'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.75} />
                  <span className="tabular-nums">{shop.phone || 'No phone'}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E3E7E1] dark:border-white/10 flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#16A34A] dark:text-emerald-400 font-bold">
                  Egg Bag: {formatInt(shop.eggBagBalance || 0)} free
                </span>
                <span className="text-[#525856] dark:text-white/60">
                  {formatInt(shop.lifetimeEggsPurchased || 0)} bought
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedShop)}
        onClose={() => {
          setSelectedShop(null);
          setEditingShop(false);
        }}
        title={selectedShop?.shopName || selectedShop?.name || 'Customer History'}
        subtitle={selectedShop?.shopAddress || selectedShop?.email}
        maxWidth="max-w-2xl"
      >
        {selectedShop && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] p-3 border border-[#E3E7E1] dark:border-white/10">
                <div className="text-[#525856] dark:text-white/55">Loyalty Tier</div>
                <div className="mt-1">
                  <LoyaltyBadgeChip
                    lifetimeEggs={selectedShop.lifetimeEggsPurchased}
                    tierOverride={selectedShop.loyaltyTier}
                  />
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] p-3 border border-[#E3E7E1] dark:border-white/10">
                <div className="text-[#525856] dark:text-white/55">Egg Bag Balance</div>
                <div className="text-base font-bold text-[#16A34A] dark:text-emerald-400 mt-1 tabular-nums">
                  {formatInt(selectedShop.eggBagBalance || 0)} eggs
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] p-3 border border-[#E3E7E1] dark:border-white/10">
                <div className="text-[#525856] dark:text-white/55">Total Claimed</div>
                <div className="text-base font-bold text-[#111827] dark:text-white mt-1 tabular-nums">
                  {formatInt(selectedShop.totalEggBagClaimed || 0)} eggs
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedShop.phone && (
                <a
                  href={`tel:${selectedShop.phone}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] dark:bg-white text-white dark:text-[#101C15] font-semibold px-4 py-2 text-xs shadow-lg"
                >
                  <Phone className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Call {selectedShop.phone}
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditForm({
                    shopName: selectedShop.shopName || selectedShop.name || '',
                    shopAddress: selectedShop.shopAddress || '',
                    phone: selectedShop.phone || '',
                    latitude: selectedShop.latitude ?? '',
                    longitude: selectedShop.longitude ?? '',
                  });
                  setEditingShop((v) => !v);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E3E7E1] dark:border-white/15 bg-[#F3F4F2] dark:bg-white/[0.06] text-[#111827] dark:text-white font-semibold px-4 py-2 text-xs cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                {editingShop ? 'Cancel Edit' : 'Edit Shop Details'}
              </button>
            </div>

            {editingShop && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!db || !selectedShop) return;
                  setSavingShop(true);
                  try {
                    const patch = {
                      shopName: editForm.shopName.trim(),
                      shopAddress: editForm.shopAddress.trim(),
                      phone: editForm.phone.trim(),
                      latitude: editForm.latitude !== '' ? Number(editForm.latitude) : null,
                      longitude: editForm.longitude !== '' ? Number(editForm.longitude) : null,
                      updatedAt: serverTimestamp(),
                    };
                    await updateDoc(doc(db, 'users', selectedShop.id), patch);
                    await logActivity({
                      action: 'customer_shop_updated',
                      category: 'Orders',
                      title: 'Shop Profile Updated',
                      description: `Updated ${patch.shopName || selectedShop.name}`,
                      targetId: selectedShop.id,
                    });
                    setSelectedShop((prev) => (prev ? { ...prev, ...patch } : null));
                    setEditingShop(false);
                    showSuccess('Shop details updated.');
                  } catch (err) {
                    showError(mapFirestoreError(err));
                  } finally {
                    setSavingShop(false);
                  }
                }}
                className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 p-4 space-y-3"
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="edit-shop-name"
                      className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1"
                    >
                      Shop Name
                    </label>
                    <input
                      id="edit-shop-name"
                      name="shopName"
                      type="text"
                      required
                      value={editForm.shopName}
                      onChange={(e) => setEditForm({ ...editForm, shopName: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-shop-phone"
                      className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1"
                    >
                      Phone Number
                    </label>
                    <input
                      id="edit-shop-phone"
                      name="shopPhone"
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="edit-shop-address"
                      className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1"
                    >
                      Shop Address
                    </label>
                    <input
                      id="edit-shop-address"
                      name="shopAddress"
                      type="text"
                      value={editForm.shopAddress}
                      onChange={(e) => setEditForm({ ...editForm, shopAddress: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-shop-lat"
                      className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1"
                    >
                      Latitude
                    </label>
                    <input
                      id="edit-shop-lat"
                      name="shopLatitude"
                      type="number"
                      step="any"
                      value={editForm.latitude}
                      onChange={(e) => setEditForm({ ...editForm, latitude: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-shop-lng"
                      className="block text-xs font-semibold text-[#111827] dark:text-white/85 mb-1"
                    >
                      Longitude
                    </label>
                    <input
                      id="edit-shop-lng"
                      name="shopLongitude"
                      type="number"
                      step="any"
                      value={editForm.longitude}
                      onChange={(e) => setEditForm({ ...editForm, longitude: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingShop}
                  className="rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold px-4 py-2 text-xs shadow-lg cursor-pointer transition"
                >
                  {savingShop ? 'Saving...' : 'Save Shop Changes'}
                </button>
              </form>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase text-[#525856] dark:text-white/55 mb-2">
                Order History ({selectedOrders.length})
              </h4>
              {selectedOrders.length === 0 ? (
                <p className="text-xs text-[#525856] dark:text-white/55">No orders placed yet.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {selectedOrders.map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between text-xs bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 px-3 py-2 rounded-xl"
                    >
                      <span className="text-[#111827] dark:text-white/85 tabular-nums">
                        {formatInt(o.quantity)} eggs &bull; {formatLkr(o.totalPrice)} &bull;{' '}
                        {formatDateTime(o.timestamp)}
                      </span>
                      <StatusBadge status={o.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedClaims.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase text-[#525856] dark:text-white/55 mb-2">
                  Egg Bag Claims ({selectedClaims.length})
                </h4>
                <div className="space-y-1.5">
                  {selectedClaims.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between text-xs bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 px-3 py-2 rounded-xl"
                    >
                      <span className="text-[#111827] dark:text-white/85 tabular-nums">
                        {c.claimedCount} eggs &bull; {formatDateTime(c.createdAt)}
                      </span>
                      <StatusBadge status={c.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
