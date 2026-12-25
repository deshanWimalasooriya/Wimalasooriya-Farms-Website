import { useEffect, useState } from 'react';
import { Inbox, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EmptyState, StatusBadge } from '../../components/CommonUI';
import { useToast } from '../../context/ToastContext';
import { subscribeCollection, updateWebInquiryStatus } from '../../services/farmService';
import { formatDateTime, mapFirestoreError, parseDate } from '../../utils/farmHelpers';

export default function AdminInquiriesPage() {
  const { showSuccess, showError } = useToast();
  const [inquiries, setInquiries] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    return subscribeCollection('web_inquiries', (list) => {
      list.sort(
        (a, b) =>
          (parseDate(b.createdAt)?.getTime() || 0) -
          (parseDate(a.createdAt)?.getTime() || 0)
      );
      setInquiries(list);
    });
  }, []);

  const filtered = inquiries.filter(
    (i) => filter === 'all' || (i.status || 'new') === filter
  );

  const handleStatus = async (id, nextStatus) => {
    try {
      await updateWebInquiryStatus(id, nextStatus);
      showSuccess(`Inquiry marked as ${nextStatus}`);
    } catch (err) {
      showError(mapFirestoreError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0D2117] dark:text-white">
            Website Inquiries Inbox
          </h2>
          <p className="text-sm text-[#4B5E54] dark:text-white/65">
            Wholesale supply, retail shop, and shareholder leads submitted via the public contact
            page.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'new', 'contacted', 'resolved'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase border transition cursor-pointer ${
                filter === st
                  ? 'bg-[#0F764A] text-white border-[#0F764A] dark:bg-[#10B981] dark:text-[#04140B] dark:border-[#10B981]'
                  : 'bg-white dark:bg-white/[0.06] text-[#4B5E54] dark:text-white/70 border-[#DCE6E0] dark:border-[#1E3529]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No Website Inquiries"
          subtitle="Submissions from the public inquiry form appear here automatically."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => {
            const waDigits = String(inq.phone || '').replace(/[^0-9]/g, '');
            return (
              <div
                key={inq.id}
                className="rounded-2xl bg-white dark:bg-[#111E17] border border-[#DCE6E0] dark:border-[#1E3529] shadow-sm dark:shadow-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                        {inq.name}
                      </span>
                      <StatusBadge status={inq.status || 'new'} />
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#10B981]/15 border border-[#DCE6E0] dark:border-[#1E3529] text-[11px] font-semibold text-[#0F764A] dark:text-[#10B981]">
                        {inq.inquiryType}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-[#4B5E54] dark:text-white/60 mt-1.5">
                      <span className="flex items-center gap-1 tabular-nums">
                        <Phone className="w-3.5 h-3.5 text-[#0F764A] dark:text-[#10B981]" strokeWidth={1.75} />
                        {inq.phone}
                      </span>
                      {inq.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                          {inq.email}
                        </span>
                      )}
                      {inq.city && (
                        <span className="flex items-center gap-1">
                          <MapPin
                            className="w-3.5 h-3.5 text-[#0F764A] dark:text-[#10B981]"
                            strokeWidth={1.75}
                          />
                          {inq.city}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-[#4B5E54] dark:text-white/55 tabular-nums">
                    {formatDateTime(inq.createdAt)}
                  </span>
                </div>

                <p className="text-sm text-[#0D2117] dark:text-white/85 bg-[#F7FAF8] dark:bg-white/[0.04] p-3.5 rounded-xl border border-[#DCE6E0] dark:border-[#1E3529]">
                  {inq.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex gap-2">
                    <a
                      href={`tel:${inq.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#04140B] font-semibold px-3.5 py-2 text-xs shadow-lg transition"
                    >
                      <Phone className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Call
                    </a>
                    {waDigits && (
                      <a
                        href={`https://wa.me/${waDigits}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6E0] dark:border-[#1E3529] bg-[#F7FAF8] dark:bg-white/[0.06] text-[#0D2117] dark:text-white font-semibold px-3.5 py-2 text-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#0F764A] dark:text-[#10B981]" strokeWidth={1.75} />
                        WhatsApp
                      </a>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {['new', 'contacted', 'resolved'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatus(inq.id, st)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase border transition cursor-pointer ${
                          (inq.status || 'new') === st
                            ? 'bg-[#0F764A] text-white border-[#0F764A] dark:bg-[#10B981] dark:text-[#04140B] dark:border-[#10B981]'
                            : 'bg-white dark:bg-white/[0.06] border-[#DCE6E0] dark:border-[#1E3529] text-[#4B5E54] dark:text-white/70'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
