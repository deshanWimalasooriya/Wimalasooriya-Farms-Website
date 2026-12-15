import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { submitWebInquiry, subscribeDoc } from '../services/farmService';
import ShopMap from '../components/ShopMap';

const fieldCls =
  'w-full rounded-xl bg-white dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#525856]/65 dark:placeholder:text-[#9CA3AF]/65 focus:border-[#1B3B2B] dark:focus:border-[#2E6F40] focus:ring-2 focus:ring-[#1B3B2B]/15 outline-none transition';

export default function ContactPage() {
  const { showSuccess, showError } = useToast();
  const [farmSettings, setFarmSettings] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [inquiry, setInquiry] = useState({
    inquiryType: 'Wholesale Supply',
    name: '',
    phone: '',
    email: '',
    city: '',
    message: '',
  });

  useEffect(() => {
    const unsub = subscribeDoc(['farm_settings', 'main_settings'], setFarmSettings, () => {});
    return () => unsub();
  }, []);

  const farmAddress = farmSettings?.address || 'Matale, Wilgamuwa, Sri Lanka';
  const contactPhone = farmSettings?.contactNumber || '+94 77 123 4567';
  const sanitizedWaPhone = contactPhone.replace(/[^0-9]/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitWebInquiry(inquiry);
      showSuccess('Inquiry sent! Our Matale, Wilgamuwa operations team will contact you shortly.');
      setInquiry({
        inquiryType: 'Wholesale Supply',
        name: '',
        phone: '',
        email: '',
        city: '',
        message: '',
      });
    } catch (err) {
      showError(err?.message || 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#525856] dark:text-[#9CA3AF]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
          CONTACT &amp; INQUIRY DESK
        </div>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#12231B] dark:text-[#F9FAFB] leading-[1.08]">
          Connect with Wimalasooriya Farms
        </h1>
        <p className="text-base text-[#525856] dark:text-[#9CA3AF]">
          Send your wholesale supply requirements, retail shop partnership inquiry, or shareholder
          questions directly to our Admin Command Center.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left: Farm Hub Info & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-4">
            <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
              Headquarters &amp; Dispatch Details
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3 text-[#111827] dark:text-[#E5E7EB]">
                <MapPin className="w-4 h-4 text-[#1B3B2B] dark:text-[#86EFAC] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <div className="font-semibold">{farmAddress}</div>
                  <div className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                    Central Province &bull; Wilgamuwa / Hettipola Corridor
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-[#111827] dark:text-[#E5E7EB]">
                <Phone className="w-4 h-4 text-[#16A34A] shrink-0" strokeWidth={1.75} />
                <span className="font-semibold tabular-nums">{contactPhone}</span>
              </div>

              <div className="flex items-center gap-3 text-[#111827] dark:text-[#E5E7EB]">
                <Clock className="w-4 h-4 text-[#525856] dark:text-[#9CA3AF] shrink-0" strokeWidth={1.75} />
                <span className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                  Monday – Saturday &bull; 6:00 AM – 6:00 PM (Morning Dispatch from 6:30 AM)
                </span>
              </div>

              <div className="flex items-center gap-3 text-[#111827] dark:text-[#E5E7EB]">
                <Mail className="w-4 h-4 text-[#525856] dark:text-[#9CA3AF] shrink-0" strokeWidth={1.75} />
                <span className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                  Direct Firestore Inquiry Sync to Admin Inbox
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`tel:${contactPhone}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold px-4 py-2.5 text-xs transition"
              >
                <Phone className="w-3.5 h-3.5" strokeWidth={1.75} />
                Call Farm Desk
              </a>
              {sanitizedWaPhone && (
                <a
                  href={`https://wa.me/${sanitizedWaPhone}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F3F4F2] hover:bg-[#E5E7E2] dark:bg-[#1D2421] dark:hover:bg-[#262E2B] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-white font-semibold px-4 py-2.5 text-xs transition"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#16A34A]" strokeWidth={1.75} />
                  WhatsApp Direct
                </a>
              )}
            </div>
          </div>

          <ShopMap shops={[]} heightClass="h-[240px]" />
        </div>

        {/* Right: Clean Inquiry Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-heading text-lg font-bold text-[#111827] dark:text-white">
              Submit an Inquiry
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inquiry-type"
                  className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
                >
                  Inquiry Type *
                </label>
                <select
                  id="inquiry-type"
                  name="inquiryType"
                  value={inquiry.inquiryType}
                  onChange={(e) => setInquiry({ ...inquiry, inquiryType: e.target.value })}
                  className={fieldCls}
                >
                  <option value="Wholesale Supply">Wholesale Supply</option>
                  <option value="Retail Shop Partnership">Retail Shop Partnership</option>
                  <option value="Shareholder Interest">Shareholder Interest</option>
                  <option value="General Support">General Support</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
                >
                  Name / Shop Name *
                </label>
                <input
                  id="inquiry-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={inquiry.name}
                  onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                  placeholder="e.g. Perera Supermart"
                  className={fieldCls}
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-phone"
                  className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
                >
                  Phone Number *
                </label>
                <input
                  id="inquiry-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={inquiry.phone}
                  onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                  placeholder="+94 77 ..."
                  className={fieldCls}
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-email"
                  className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="inquiry-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={inquiry.email}
                  onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                  placeholder="shop@example.com"
                  className={fieldCls}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-city"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                City / Delivery Town
              </label>
              <input
                id="inquiry-city"
                name="city"
                type="text"
                autoComplete="address-level2"
                value={inquiry.city}
                onChange={(e) => setInquiry({ ...inquiry, city: e.target.value })}
                placeholder="Kurunegala / Kandy / Colombo"
                className={fieldCls}
              />
            </div>

            <div>
              <label
                htmlFor="inquiry-message"
                className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
              >
                Message *
              </label>
              <textarea
                id="inquiry-message"
                name="message"
                rows={4}
                required
                value={inquiry.message}
                onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                placeholder="Weekly tray estimate, delivery schedule, or partnership inquiry..."
                className={fieldCls}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold py-3 text-sm transition disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} />
              {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
