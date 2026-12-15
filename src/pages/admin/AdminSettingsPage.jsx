import { useEffect, useState } from 'react';
import { Save, Settings, Smartphone } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { saveMainFarmSettings, subscribeDoc } from '../../services/farmService';
import { mapFirestoreError } from '../../utils/farmHelpers';

const fieldCls =
  'w-full rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-white outline-none focus:border-[#1B3B2B] dark:focus:border-[#2E6F40]';

export default function AdminSettingsPage() {
  const { showSuccess, showError } = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    companyName: 'Wimalasooriya Farms (Pvt) Ltd',
    address: 'Matale, Wilgamuwa, Sri Lanka',
    contactNumber: '+94 77 123 4567',
    unitEggPrice: 40,
    maxHenCapacity: 10000,
    latestAdminVersion: '1.0.2',
    adminUpdateUrl: '',
    latestCustomerVersion: '',
    customerUpdateUrl: '',
    latestShareholderVersion: '',
    shareholderUpdateUrl: '',
    releaseNotes: '',
    forceAdminUpdate: false,
  });

  useEffect(() => {
    return subscribeDoc(['farm_settings', 'main_settings'], (data) => {
      if (!data) return;
      setForm((prev) => ({
        ...prev,
        companyName: data.companyName ?? prev.companyName,
        address: data.address ?? prev.address,
        contactNumber: data.contactNumber ?? prev.contactNumber,
        unitEggPrice: Number(data.unitEggPrice ?? prev.unitEggPrice),
        maxHenCapacity: Number(data.maxHenCapacity ?? prev.maxHenCapacity),
        latestAdminVersion: data.latestAdminVersion ?? prev.latestAdminVersion,
        adminUpdateUrl: data.adminUpdateUrl ?? data.updateUrl ?? '',
        latestCustomerVersion: data.latestCustomerVersion ?? '',
        customerUpdateUrl: data.customerUpdateUrl ?? '',
        latestShareholderVersion: data.latestShareholderVersion ?? '',
        shareholderUpdateUrl: data.shareholderUpdateUrl ?? '',
        releaseNotes: data.releaseNotes ?? data.adminUpdateNotes ?? '',
        forceAdminUpdate: Boolean(data.forceAdminUpdate ?? data.forceUpdate),
      }));
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveMainFarmSettings(form);
      showSuccess('Saved farm_settings/main_settings and synced live unit egg rate!');
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-heading text-2xl font-extrabold text-[#12231B] dark:text-[#F9FAFB]">
          Farm Settings &amp; Release Manager
        </h2>
        <p className="text-sm text-[#525856] dark:text-[#9CA3AF]">
          Updates{' '}
          <code className="px-1.5 py-0.5 rounded bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-xs font-semibold text-[#1B3B2B] dark:text-[#86EFAC]">
            farm_settings/main_settings
          </code>{' '}
          across Admin, Customer, Shareholder, and Web platforms.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-4">
          <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#1B3B2B] dark:text-[#86EFAC]" strokeWidth={1.75} />
            Company Profile &amp; Egg Pricing
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-company-name"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Company Name
              </label>
              <input
                id="settings-company-name"
                name="companyName"
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label
                htmlFor="settings-contact-number"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Contact Hotline
              </label>
              <input
                id="settings-contact-number"
                name="contactNumber"
                type="text"
                required
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                className={`${fieldCls} tabular-nums`}
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="settings-address"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Farm Address
              </label>
              <input
                id="settings-address"
                name="address"
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label
                htmlFor="settings-unit-egg-price"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Default Unit Egg Price (LKR)
              </label>
              <input
                id="settings-unit-egg-price"
                name="unitEggPrice"
                type="number"
                step="0.01"
                min={1}
                required
                value={form.unitEggPrice}
                onChange={(e) => setForm({ ...form, unitEggPrice: Number(e.target.value) })}
                className={`${fieldCls} tabular-nums`}
              />
            </div>
            <div>
              <label
                htmlFor="settings-max-hen-capacity"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Max Hen Capacity
              </label>
              <input
                id="settings-max-hen-capacity"
                name="maxHenCapacity"
                type="number"
                min={100}
                required
                value={form.maxHenCapacity}
                onChange={(e) => setForm({ ...form, maxHenCapacity: Number(e.target.value) })}
                className={`${fieldCls} tabular-nums`}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-4">
          <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#16A34A]" strokeWidth={1.75} />
            Android APK Releases &amp; OTA Updater Links
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-admin-version"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Admin App Version
              </label>
              <input
                id="settings-admin-version"
                name="latestAdminVersion"
                type="text"
                placeholder="1.0.2"
                value={form.latestAdminVersion}
                onChange={(e) => setForm({ ...form, latestAdminVersion: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label
                htmlFor="settings-admin-url"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Admin APK Release URL
              </label>
              <input
                id="settings-admin-url"
                name="adminUpdateUrl"
                type="url"
                placeholder="https://github.com/.../releases/latest"
                value={form.adminUpdateUrl}
                onChange={(e) => setForm({ ...form, adminUpdateUrl: e.target.value })}
                className={fieldCls}
              />
            </div>

            <div>
              <label
                htmlFor="settings-customer-version"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Customer App Version
              </label>
              <input
                id="settings-customer-version"
                name="latestCustomerVersion"
                type="text"
                placeholder="1.0.0"
                value={form.latestCustomerVersion}
                onChange={(e) => setForm({ ...form, latestCustomerVersion: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label
                htmlFor="settings-customer-url"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Customer APK Download URL
              </label>
              <input
                id="settings-customer-url"
                name="customerUpdateUrl"
                type="url"
                placeholder="https://github.com/.../releases/latest"
                value={form.customerUpdateUrl}
                onChange={(e) => setForm({ ...form, customerUpdateUrl: e.target.value })}
                className={fieldCls}
              />
            </div>

            <div>
              <label
                htmlFor="settings-shareholder-version"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Shareholder App Version
              </label>
              <input
                id="settings-shareholder-version"
                name="latestShareholderVersion"
                type="text"
                placeholder="1.0.0"
                value={form.latestShareholderVersion}
                onChange={(e) => setForm({ ...form, latestShareholderVersion: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label
                htmlFor="settings-shareholder-url"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Shareholder APK Download URL
              </label>
              <input
                id="settings-shareholder-url"
                name="shareholderUpdateUrl"
                type="url"
                placeholder="https://github.com/.../releases/latest"
                value={form.shareholderUpdateUrl}
                onChange={(e) => setForm({ ...form, shareholderUpdateUrl: e.target.value })}
                className={fieldCls}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-release-notes"
              className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
            >
              Release Notes
            </label>
            <textarea
              id="settings-release-notes"
              name="releaseNotes"
              rows={2}
              value={form.releaseNotes}
              onChange={(e) => setForm({ ...form, releaseNotes: e.target.value })}
              className={fieldCls}
            />
          </div>

          <label
            htmlFor="settings-force-update"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#111827] dark:text-[#E5E7EB] cursor-pointer"
          >
            <input
              id="settings-force-update"
              name="forceAdminUpdate"
              type="checkbox"
              checked={form.forceAdminUpdate}
              onChange={(e) => setForm({ ...form, forceAdminUpdate: e.target.checked })}
              className="accent-[#1B3B2B]"
            />
            Require mandatory Admin App update
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold px-6 py-3 text-sm cursor-pointer"
        >
          <Save className="w-4 h-4" strokeWidth={1.75} />
          {saving ? 'Saving Settings...' : 'Save All Settings'}
        </button>
      </form>
    </div>
  );
}
