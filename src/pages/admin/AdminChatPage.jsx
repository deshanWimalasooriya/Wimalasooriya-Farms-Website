import { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { StatusBadge } from '../../components/CommonUI';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  markSupportChatReadByAdmin,
  orderBy,
  sendSupportMessage,
  subscribeCollection,
  toggleSupportChatStatus,
} from '../../services/farmService';
import { formatDateTime, mapFirestoreError, parseDate } from '../../utils/farmHelpers';

export default function AdminChatPage() {
  const { firebaseUser, userProfile } = useAuth();
  const { showError } = useToast();
  const [chats, setChats] = useState([]);
  const [filter, setFilter] = useState('All');
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    return subscribeCollection('support_chats', (list) => {
      list.sort(
        (a, b) =>
          (parseDate(b.lastMessageAt || b.createdAt)?.getTime() || 0) -
          (parseDate(a.lastMessageAt || a.createdAt)?.getTime() || 0)
      );
      setChats(list);
    });
  }, []);

  useEffect(() => {
    if (!selectedChatId) {
      setMessages([]);
      return undefined;
    }
    markSupportChatReadByAdmin(selectedChatId).catch(() => {});
    return subscribeCollection(
      `support_chats/${selectedChatId}/messages`,
      setMessages,
      () => {},
      [orderBy('createdAt', 'asc')]
    );
  }, [selectedChatId]);

  const filteredChats = chats.filter((c) => {
    const cat = String(c.category || '').toLowerCase();
    if (filter === 'Customers') return cat === 'customer';
    if (filter === 'Shareholders') return cat === 'shareholder';
    if (filter === 'Internal') return cat === 'internal';
    return true;
  });

  const activeChat = chats.find((c) => c.id === selectedChatId) || null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedChatId) return;
    setSending(true);
    try {
      await sendSupportMessage({
        chatId: selectedChatId,
        senderId: firebaseUser?.uid || 'admin',
        senderName: userProfile?.name || 'Admin',
        senderRole: 'admin',
        text,
        incrementAdminUnread: false,
      });
      setText('');
    } catch (err) {
      showError(mapFirestoreError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#0D2117] dark:text-white">
            Live Support Chat Hub
          </h2>
          <p className="text-sm text-[#4B5E54] dark:text-white/65">
            Real-time customer, shareholder, and internal operations threads.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Customers', 'Shareholders', 'Internal'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                filter === f
                  ? 'bg-[#0F764A] text-white border-[#0F764A] dark:bg-[#10B981] dark:text-[#04140B] dark:border-[#10B981]'
                  : 'bg-white dark:bg-white/[0.06] text-[#4B5E54] dark:text-white/70 border-[#DCE6E0] dark:border-[#1E3529]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4 h-[620px]">
        {/* Threads List */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#111E17] border border-[#DCE6E0] dark:border-[#1E3529] shadow-sm dark:shadow-xl p-3 overflow-y-auto space-y-2">
          {filteredChats.length === 0 ? (
            <p className="text-xs text-[#4B5E54] dark:text-white/55 text-center py-10">
              No conversations found.
            </p>
          ) : (
            filteredChats.map((c) => {
              const selected = c.id === selectedChatId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedChatId(c.id)}
                  className={`w-full text-left rounded-xl p-3 border transition cursor-pointer ${
                    selected
                      ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#0F764A] dark:border-[#10B981]/40'
                      : 'bg-[#F7FAF8] dark:bg-white/[0.04] border-[#DCE6E0] dark:border-[#1E3529] hover:bg-[#EEF5F1] dark:hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0D2117] dark:text-white truncate">
                      {c.title}
                    </span>
                    {Number(c.unreadByAdmin || 0) > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tabular-nums">
                        {c.unreadByAdmin}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="text-xs text-[#4B5E54] dark:text-white/60 truncate">
                      {c.lastMessage || 'No messages yet'}
                    </span>
                    <StatusBadge status={c.category} />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Active Thread */}
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#111E17] border border-[#DCE6E0] dark:border-[#1E3529] shadow-sm dark:shadow-xl p-5 flex flex-col">
          {!activeChat ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[#4B5E54] dark:text-white/55">
              <MessageSquare
                className="w-10 h-10 text-[#0F764A] dark:text-[#10B981] mb-2"
                strokeWidth={1.75}
              />
              <p className="text-sm font-semibold">Select a conversation to reply</p>
            </div>
          ) : (
            <>
              <div className="pb-3 border-b border-[#DCE6E0] dark:border-[#1E3529] flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                    {activeChat.title}
                  </h3>
                  <p className="text-[11px] text-[#4B5E54] dark:text-white/55">
                    {activeChat.category} &bull; Last active{' '}
                    {formatDateTime(activeChat.lastMessageAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSupportChatStatus(activeChat.id, activeChat.status)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE6E0] dark:border-[#1E3529] bg-[#F7FAF8] dark:bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-[#0F764A] dark:text-[#10B981] cursor-pointer transition"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  {activeChat.status === 'resolved' ? 'Reopen Thread' : 'Mark Resolved'}
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
                {messages.map((m) => {
                  const isAdminMsg = String(m.senderRole || '').toLowerCase() === 'admin';
                  return (
                    <div
                      key={m.id}
                      className={`flex ${isAdminMsg ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs ${
                          isAdminMsg
                            ? 'bg-[#0F764A] text-white dark:bg-[#10B981] dark:text-[#04140B]'
                            : 'bg-[#F7FAF8] dark:bg-white/[0.06] border border-[#DCE6E0] dark:border-[#1E3529] text-[#0D2117] dark:text-white'
                        }`}
                      >
                        <div className="font-bold text-[10px] opacity-75 mb-0.5">
                          {m.senderName} ({m.senderRole})
                        </div>
                        <div>{m.text}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="pt-3 border-t border-[#DCE6E0] dark:border-[#1E3529] flex gap-2"
              >
                <label htmlFor="admin-chat-reply" className="sr-only">
                  Admin Chat Reply
                </label>
                <input
                  id="admin-chat-reply"
                  name="adminReply"
                  type="text"
                  placeholder="Write your reply..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="flex-1 rounded-xl bg-[#F7FAF8] dark:bg-[#0B140F] border border-[#DCE6E0] dark:border-[#1E3529] px-4 py-2.5 text-sm text-[#0D2117] dark:text-white placeholder:text-[#4B5E54] dark:placeholder:text-white/40 outline-none focus:border-[#0F764A] dark:focus:border-[#10B981]"
                />
                <button
                  type="submit"
                  disabled={sending}
                  aria-label="Send reply"
                  className="rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] px-5 py-2.5 font-semibold shadow-lg cursor-pointer transition"
                >
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
