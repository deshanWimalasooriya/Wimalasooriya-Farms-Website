import { useEffect, useState } from 'react';
import { AlertTriangle, Plus, Truck, Wrench } from 'lucide-react';
import { EmptyState, Modal, StatusBadge } from '../../components/CommonUI';
import { useToast } from '../../context/ToastContext';
import {
  saveVehicle,
  subscribeCollection,
  toggleVehicleStatus,
} from '../../services/farmService';
import { formatDate, formatLkr, mapFirestoreError, parseDate } from '../../utils/farmHelpers';

const fieldCls =
  'w-full rounded-xl bg-[#F8F8F5] dark:bg-white/[0.05] border border-[#E3E7E1] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#111827] dark:text-white outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60 dark:[&>option]:bg-[#121C16] dark:[&>option]:text-white';

function hasExpiredDocs(v) {
  const now = new Date();
  return [
    v.insuranceExpiryDate,
    v.revenueLicenseExpiryDate,
    v.ecoTestExpiryDate,
    v.fitnessCertExpiryDate,
  ].some((d) => {
    const dt = parseDate(d);
    return dt && dt < now;
  });
}

export default function AdminFleetPage() {
  const { showSuccess, showError } = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [groups, setGroups] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [historyVehicle, setHistoryVehicle] = useState(null);
  const [historyLogs, setHistoryLogs] = useState([]);

  const [form, setForm] = useState({
    regNumber: '',
    vehicleType: 'Lorry',
    makeModel: '',
    fuelType: 'Diesel',
    driverName: '',
  });

  useEffect(() => {
    const unsubs = [
      subscribeCollection('vehicles', setVehicles),
      subscribeCollection('vehicle_groups', setGroups),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  useEffect(() => {
    if (!historyVehicle) return undefined;
    return subscribeCollection(
      `vehicles/${historyVehicle.id}/maintenance_history`,
      setHistoryLogs
    );
  }, [historyVehicle]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await saveVehicle(form);
      showSuccess(`Registered vehicle ${form.regNumber.toUpperCase()}`);
      setModalOpen(false);
      setForm({
        regNumber: '',
        vehicleType: 'Lorry',
        makeModel: '',
        fuelType: 'Diesel',
        driverName: '',
      });
    } catch (err) {
      showError(mapFirestoreError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#12231B] dark:text-white">
            Fleet &amp; Delivery Logistics
          </h2>
          <p className="text-sm text-[#525856] dark:text-white/65">
            Vehicles registry ({vehicles.length}), {groups.length} fleet groups, compliance expiries
            &amp; service logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold px-4 py-2.5 text-xs shadow-lg cursor-pointer transition"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          Register Vehicle
        </button>
      </div>

      {vehicles.length === 0 ? (
        <EmptyState icon={Truck} title="No Vehicles Registered" />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((v) => {
            const expired = hasExpiredDocs(v);
            const effStatus = expired ? 'Inactive (Doc Expired)' : v.status || 'Active';
            return (
              <div
                key={v.id}
                className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-extrabold text-[#111827] dark:text-white">
                      {v.regNumber}
                    </h3>
                    <p className="text-xs text-[#525856] dark:text-white/60">
                      {v.vehicleType} &bull; {v.makeModel || v.fuelType}
                    </p>
                  </div>
                  <StatusBadge status={effStatus} />
                </div>

                {expired && (
                  <div className="flex items-center gap-1.5 text-[11px] text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-400/25 rounded-lg px-2.5 py-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                    Compliance document expired
                  </div>
                )}

                <div className="text-xs text-[#525856] dark:text-white/65 space-y-1">
                  <div>
                    Driver:{' '}
                    <strong className="text-[#111827] dark:text-white">
                      {v.assignedDriverNames?.[0] || v.driverName || 'Unassigned'}
                    </strong>
                  </div>
                  <div>Insurance Expiry: {formatDate(v.insuranceExpiryDate)}</div>
                  <div>Revenue License: {formatDate(v.revenueLicenseExpiryDate)}</div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-[#E3E7E1] dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => toggleVehicleStatus(v)}
                    className="flex-1 rounded-xl border border-[#E3E7E1] dark:border-white/15 bg-[#F8F8F5] dark:bg-white/[0.06] py-2 text-xs font-semibold text-[#111827] dark:text-white hover:bg-[#F3F4F2] dark:hover:bg-white/12 cursor-pointer transition"
                  >
                    Toggle Maintenance
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryVehicle(v)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#1B3B2B]/10 dark:bg-emerald-500/15 border border-[#1B3B2B]/20 dark:border-emerald-400/25 px-3 py-2 text-xs font-bold text-[#1B3B2B] dark:text-emerald-300 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Logs
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register Fleet Vehicle">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label htmlFor="fleet-reg-no" className="sr-only">
              Registration Number
            </label>
            <input
              id="fleet-reg-no"
              name="regNumber"
              type="text"
              required
              placeholder="Registration Number (e.g. WP LB-4829) *"
              value={form.regNumber}
              onChange={(e) => setForm({ ...form, regNumber: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fleet-vehicle-type" className="sr-only">
                Vehicle Type
              </label>
              <select
                id="fleet-vehicle-type"
                name="vehicleType"
                value={form.vehicleType}
                onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                className={fieldCls}
              >
                {['Lorry', 'Tractor', 'Van', 'Bike', 'Three-Wheeler', 'Cab'].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fleet-fuel-type" className="sr-only">
                Fuel Type
              </label>
              <select
                id="fleet-fuel-type"
                name="fuelType"
                value={form.fuelType}
                onChange={(e) => setForm({ ...form, fuelType: e.target.value })}
                className={fieldCls}
              >
                {['Diesel', 'Petrol', 'Electric', 'Hybrid'].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="fleet-make-model" className="sr-only">
              Make and Model
            </label>
            <input
              id="fleet-make-model"
              name="makeModel"
              type="text"
              placeholder="Make & Model"
              value={form.makeModel}
              onChange={(e) => setForm({ ...form, makeModel: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label htmlFor="fleet-driver-name" className="sr-only">
              Assigned Driver Name
            </label>
            <input
              id="fleet-driver-name"
              name="driverName"
              type="text"
              placeholder="Assigned Driver Name"
              value={form.driverName}
              onChange={(e) => setForm({ ...form, driverName: e.target.value })}
              className={fieldCls}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold py-2.5 text-sm shadow-lg cursor-pointer transition"
          >
            Save Vehicle
          </button>
        </form>
      </Modal>

      <Modal
        open={Boolean(historyVehicle)}
        onClose={() => setHistoryVehicle(null)}
        title={`Maintenance History — ${historyVehicle?.regNumber || ''}`}
      >
        {historyLogs.length === 0 ? (
          <p className="text-xs text-[#525856] dark:text-white/55">
            No service history logged for this vehicle.
          </p>
        ) : (
          <div className="space-y-2.5">
            {historyLogs.map((h) => (
              <div
                key={h.id}
                className="rounded-xl bg-[#F8F8F5] dark:bg-white/[0.04] border border-[#E3E7E1] dark:border-white/10 p-3 text-xs flex justify-between"
              >
                <div>
                  <div className="font-bold text-[#111827] dark:text-white">
                    {h.maintenanceType}
                  </div>
                  <div className="text-[#525856] dark:text-white/60">{h.description}</div>
                </div>
                <span className="font-bold text-[#1B3B2B] dark:text-emerald-400 tabular-nums">
                  {formatLkr(h.cost)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
