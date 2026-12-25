import { useEffect, useState } from 'react';
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import PageHeroHeader from '../components/PageHeroHeader';
import { handleMediaError, pageMedia } from '../config/pageMedia';
import { useToast } from '../context/ToastContext';
import useCompanyLocation from '../hooks/useCompanyLocation';
import { submitWebInquiry, subscribeDoc } from '../services/farmService';

const fieldCls =
  'w-full rounded-xl bg-white border border-[#DCE6E0] text-[#0D2117] placeholder:text-[#4B5E54]/65 focus:border-[#0F764A] focus:ring-2 focus:ring-[#0F764A]/15 dark:bg-[#0B140F] dark:border-[#1E3529] dark:text-white dark:placeholder:text-white/40 dark:focus:border-[#10B981] dark:focus:ring-[#10B981]/20 px-3.5 py-2.5 text-sm outline-none transition';

export default function ContactPage() {
  const { showSuccess, showError } = useToast();
  const { location, directionsUrl, embedUrl, formattedCoords } = useCompanyLocation();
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

  const farmAddress = location.address || farmSettings?.address;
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
    <div className="pb-20">
      <PageHeroHeader
        category="CONTACT & INQUIRY DESK"
        title="Connect with Wimalasooriya Farms"
        subtitle="Send your wholesale supply requirements, retail shop partnership inquiry, or shareholder questions directly to our Admin Command Center."
        media={pageMedia.contactBanner}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
        {/* Dedicated Fleet Dispatch Banner */}
        <div className="rounded-3xl overflow-hidden border border-[#DCE6E0] dark:border-[#1E3529] shadow-lg bg-white dark:bg-[#111E17]">
          <img
            src={pageMedia.contactBanner.src}
            onError={handleMediaError(pageMedia.contactBanner)}
            loading="eager"
            decoding="async"
            alt={pageMedia.contactBanner.alt}
            className="w-full h-[210px] sm:h-[260px] object-cover object-center block"
          />
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left: Info Stack & Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 space-y-4">
              <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                Headquarters &amp; Dispatch Details
              </h2>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3 text-[#0D2117] dark:text-white/90">
                  <MapPin
                    className="w-4 h-4 text-[#0F764A] dark:text-[#10B981] shrink-0 mt-0.5"
                    strokeWidth={1.75}
                  />
                  <div>
                    <div className="font-semibold">{location.hubName}</div>
                    <div className="text-xs text-[#4B5E54] dark:text-white/75 mt-0.5">
                      {farmAddress}
                    </div>
                    <div className="text-[11px] text-[#4B5E54] dark:text-white/55 tabular-nums mt-0.5">
                      {formattedCoords}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-[#0D2117] dark:text-white/90">
                  <Phone
                    className="w-4 h-4 text-[#10B981] shrink-0"
                    strokeWidth={1.75}
                  />
                  <span className="font-semibold tabular-nums">{contactPhone}</span>
                </div>

                <div className="flex items-center gap-3">
                  <Clock
                    className="w-4 h-4 text-[#4B5E54] dark:text-white/60 shrink-0"
                    strokeWidth={1.75}
                  />
                  <span className="text-xs text-[#4B5E54] dark:text-white/65">
                    Monday – Saturday &bull; 6:00 AM – 6:00 PM (Dispatch from 6:30 AM)
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Mail
                    className="w-4 h-4 text-[#4B5E54] dark:text-white/60 shrink-0"
                    strokeWidth={1.75}
                  />
                  <span className="text-xs text-[#4B5E54] dark:text-white/65">
                    Direct Firestore Inquiry Sync to Admin Inbox
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`tel:${contactPhone}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold px-4 py-2.5 text-xs transition-all"
                >
                  <Phone className="w-3.5 h-3.5" strokeWidth={1.75} />
                  Call Farm Desk
                </a>
                {sanitizedWaPhone && (
                  <a
                    href={`https://wa.me/${sanitizedWaPhone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#EEF5F1] hover:bg-[#DCE6E0] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/10 dark:hover:bg-white/15 dark:border-[#1E3529] dark:text-white font-semibold px-4 py-2.5 text-xs transition"
                  >
                    <MessageCircle
                      className="w-3.5 h-3.5 text-[#10B981]"
                      strokeWidth={1.75}
                    />
                    WhatsApp Direct
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl overflow-hidden">
              <div className="aspect-[16/10] w-full bg-[#EEF5F1] dark:bg-[#080E0B]">
                <iframe
                  title={location.hubName}
                  src={embedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0"
                />
              </div>
              <div className="p-4 border-t border-[#DCE6E0] dark:border-[#1E3529] flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0D2117] dark:text-white truncate">
                    {location.hubName}
                  </div>
                  <div className="text-[11px] text-[#4B5E54] dark:text-white/60 tabular-nums">
                    {formattedCoords}
                  </div>
                </div>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold px-4 py-2 text-xs transition-all shrink-0"
                >
                  Get Directions
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-heading text-lg font-bold text-[#0D2117] dark:text-white">
                Submit an Inquiry
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-type"
                    className="block text-xs font-semibold text-[#0D2117] dark:text-white/80 mb-1.5"
                  >
                    Inquiry Type *
                  </label>
                  <select
                    id="inquiry-type"
                    name="inquiryType"
                    value={inquiry.inquiryType}
                    onChange={(e) => setInquiry({ ...inquiry, inquiryType: e.target.value })}
                    className={`${fieldCls} dark:[&>option]:bg-[#111E17] dark:[&>option]:text-white`}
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
                    className="block text-xs font-semibold text-[#0D2117] dark:text-white/80 mb-1.5"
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
                    className="block text-xs font-semibold text-[#0D2117] dark:text-white/80 mb-1.5"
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
                    className="block text-xs font-semibold text-[#0D2117] dark:text-white/80 mb-1.5"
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
                  className="block text-xs font-semibold text-[#0D2117] dark:text-white/80 mb-1.5"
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
                  className="block text-xs font-semibold text-[#0D2117] dark:text-white/80 mb-1.5"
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold py-3 text-sm transition-all disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" strokeWidth={1.75} />
                {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
