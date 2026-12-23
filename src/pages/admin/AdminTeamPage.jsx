import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  CreditCard,
  DollarSign,
  Plus,
  Printer,
  Users,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { EmptyState, Modal, StatusBadge } from '../../components/CommonUI';
import { useToast } from '../../context/ToastContext';
import {
  payWorkerSalary,
  saveWorker,
  subscribeCollection,
  subscribeDoc,
} from '../../services/farmService';
import { formatLkr, mapFirestoreError } from '../../utils/farmHelpers';

const fieldCls =
  'w-full rounded-xl bg-[#F8F8F5] dark:bg-white/[0.05] border border-[#E3E7E1] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#111827] dark:text-white outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60 dark:[&>option]:bg-[#121C16] dark:[&>option]:text-white';

export default function AdminTeamPage() {
  const { showSuccess, showError } = useToast();
  const [workers, setWorkers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [settings, setSettings] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [idCardWorker, setIdCardWorker] = useState(null);

  const [form, setForm] = useState({
    name: '',
    nic: '',
    phone: '',
    role: 'Collector',
    monthlySalary: 45000,
  });

  useEffect(() => {
    const unsubs = [
      subscribeCollection('workers', setWorkers),
      subscribeCollection('labor_groups', setGroups),
      subscribeDoc(['farm_settings', 'main_settings'], setSettings),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const currentMonthYear = new Date().toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const handleAddWorker = async (e) => {
    e.preventDefault();
    try {
      await saveWorker(form, workers.length);
      showSuccess(`Registered worker ${form.name}`);
      setAddOpen(false);
      setForm({ name: '', nic: '', phone: '', role: 'Collector', monthlySalary: 45000 });
    } catch (err) {
      showError(mapFirestoreError(err));
    }
  };

  const handlePay = async (worker) => {
    try {
      await payWorkerSalary(worker, currentMonthYear);
      showSuccess(`Paid ${formatLkr(worker.monthlySalary, 0)} to ${worker.name}`);
    } catch (err) {
      showError(mapFirestoreError(err));
    }
  };

  const companyName = settings?.companyName || 'Wimalasooriya Farms (Pvt) Ltd';
  const address = settings?.address || 'Matale, Wilgamuwa, Sri Lanka';
  const hotline = settings?.contactNumber || '+94 77 123 4567';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#12231B] dark:text-white">
            Team, Labor &amp; Digital Worker ID Cards
          </h2>
          <p className="text-sm text-[#525856] dark:text-white/65">
            {workers.length} staff members &bull; {groups.length} labor groups &bull; One-click
            payroll &amp; CR80 QR ID cards.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold px-4 py-2.5 text-xs shadow-lg cursor-pointer transition"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          Add Worker
        </button>
      </div>

      {workers.length === 0 ? (
        <EmptyState icon={Users} title="No Workers Registered" />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workers.map((w) => {
            const paidThisMonth = w.lastPaidMonth === currentMonthYear;
            return (
              <div
                key={w.id}
                className="rounded-2xl bg-white dark:bg-[#121C16]/80 dark:backdrop-blur-xl border border-[#E3E7E1] dark:border-white/12 shadow-sm dark:shadow-2xl p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                      {w.name}
                    </h3>
                    <p className="text-xs text-[#1B3B2B] dark:text-emerald-400 font-semibold">
                      {w.role} &bull; {w.workerId || w.id}
                    </p>
                  </div>
                  <StatusBadge status={paidThisMonth ? 'Paid' : 'Due'} />
                </div>

                <div className="text-xs text-[#525856] dark:text-white/65 space-y-1">
                  <div>Phone: {w.phone || '—'}</div>
                  <div>NIC: {w.nic || '—'}</div>
                  <div>Team: {w.groupName || 'Main'}</div>
                  <div className="font-bold text-[#111827] dark:text-white tabular-nums">
                    Salary: {formatLkr(w.monthlySalary, 0)} / month
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-[#E3E7E1] dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => handlePay(w)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold py-2 text-xs shadow-lg cursor-pointer transition"
                  >
                    <DollarSign className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Pay {currentMonthYear.split(' ')[0]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIdCardWorker(w)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E3E7E1] dark:border-white/15 bg-[#F8F8F5] dark:bg-white/[0.06] text-[#111827] dark:text-white px-3 py-2 text-xs font-semibold hover:bg-[#F3F4F2] dark:hover:bg-white/12 cursor-pointer transition"
                  >
                    <CreditCard className="w-3.5 h-3.5" strokeWidth={1.75} />
                    ID Card
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Register Farm Worker">
        <form onSubmit={handleAddWorker} className="space-y-3.5">
          <div>
            <label htmlFor="team-worker-name" className="sr-only">
              Full Name
            </label>
            <input
              id="team-worker-name"
              name="workerName"
              type="text"
              required
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="team-worker-role" className="sr-only">
                Role
              </label>
              <select
                id="team-worker-role"
                name="workerRole"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={fieldCls}
              >
                {['Collector', 'Driver', 'Supervisor', 'Manager'].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="team-worker-salary" className="sr-only">
                Monthly Salary LKR
              </label>
              <input
                id="team-worker-salary"
                name="monthlySalary"
                type="number"
                min={0}
                required
                placeholder="Monthly Salary (LKR)"
                value={form.monthlySalary}
                onChange={(e) => setForm({ ...form, monthlySalary: Number(e.target.value) })}
                className={`${fieldCls} tabular-nums`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="team-worker-nic" className="sr-only">
              NIC Number
            </label>
            <input
              id="team-worker-nic"
              name="workerNic"
              type="text"
              placeholder="NIC Number"
              value={form.nic}
              onChange={(e) => setForm({ ...form, nic: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label htmlFor="team-worker-phone" className="sr-only">
              Phone Number
            </label>
            <input
              id="team-worker-phone"
              name="workerPhone"
              type="tel"
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={fieldCls}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold py-2.5 text-sm shadow-lg cursor-pointer transition"
          >
            Save Worker
          </button>
        </form>
      </Modal>

      {/* Printable Digital Worker ID Card Preview */}
      <Modal
        open={Boolean(idCardWorker)}
        onClose={() => setIdCardWorker(null)}
        title="Digital Worker ID Card Preview"
        maxWidth="max-w-md"
      >
        {idCardWorker && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-[300px] rounded-2xl overflow-hidden border border-[#E5E7E2] bg-white text-[#111827] shadow-md">
              <div className="bg-[#1B3B2B] px-4 py-3 flex items-center gap-3 text-white">
                <img
                  src="/logo.png"
                  alt="Logo"
                  className="w-10 h-10 rounded-full border border-white/30 object-cover"
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider truncate">
                    {companyName}
                  </div>
                  <div className="text-[10px] font-semibold tracking-widest text-emerald-200">
                    EMPLOYEE IDENTITY CARD
                  </div>
                </div>
              </div>

              <div className="p-5 text-center space-y-2">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#F3F4F2] border border-[#E5E7E2] flex items-center justify-center text-2xl font-extrabold text-[#1B3B2B]">
                  {idCardWorker.name?.[0]?.toUpperCase() || 'W'}
                </div>
                <div className="font-heading text-base font-extrabold tracking-wide uppercase text-[#111827]">
                  {idCardWorker.name}
                </div>
                <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-[#1B3B2B] text-white text-[10px] font-bold uppercase">
                  <BadgeCheck className="w-3 h-3" strokeWidth={1.75} />
                  {idCardWorker.role}
                </div>
                <div className="text-xs text-[#525856] space-y-0.5 pt-1">
                  <div>
                    <strong className="text-[#111827]">EMP ID:</strong>{' '}
                    {idCardWorker.workerId || idCardWorker.id}
                  </div>
                  {idCardWorker.nic && (
                    <div>
                      <strong className="text-[#111827]">NIC:</strong> {idCardWorker.nic}
                    </div>
                  )}
                  <div>
                    <strong className="text-[#111827]">Team:</strong>{' '}
                    {idCardWorker.groupName || 'Main'}
                  </div>
                </div>

                <div className="pt-3 flex flex-col items-center">
                  <div className="bg-white p-2 rounded-xl border border-[#E5E7E2]">
                    <QRCodeSVG
                      size={110}
                      value={
                        idCardWorker.qrPayload ||
                        JSON.stringify({
                          empId: idCardWorker.workerId || idCardWorker.id,
                          name: idCardWorker.name,
                          nic: idCardWorker.nic || '',
                          role: idCardWorker.role,
                          group: idCardWorker.groupName || 'Unassigned',
                          phone: idCardWorker.phone || '',
                        })
                      }
                    />
                  </div>
                  <span className="text-[10px] text-[#525856] mt-1.5">
                    Scan to Verify Official Credentials
                  </span>
                </div>
              </div>

              <div className="bg-[#F8F8F5] border-t border-[#E5E7E2] px-4 py-2.5 text-center text-[9px] text-[#525856]">
                <div className="font-semibold text-[#111827]">Authorized by {companyName}</div>
                <div className="text-[#1B3B2B] font-medium">
                  {address} &bull; Hotline: {hotline}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold px-5 py-2.5 text-xs shadow-lg cursor-pointer transition"
            >
              <Printer className="w-4 h-4" strokeWidth={1.75} />
              Print Worker ID Card
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
