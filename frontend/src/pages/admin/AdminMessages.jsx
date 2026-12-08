import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Mail, MailOpen, Trash2 } from 'lucide-react';
import api, { apiErrorMessage } from '../../lib/api';
import { AdminHeader, EmptyRow, Panel } from '../../components/admin/AdminUI';
import { formatDateTime } from '../../lib/format';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/messages');
      setMessages(data.messages);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleRead(message) {
    try {
      const { data } = await api.patch(`/admin/messages/${message._id}`, { isRead: !message.isRead });
      setMessages((current) =>
        current.map((entry) => (entry._id === message._id ? { ...entry, isRead: data.message.isRead } : entry))
      );
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  async function remove(message) {
    if (!window.confirm('Delete this message permanently?')) return;
    try {
      await api.delete(`/admin/messages/${message._id}`);
      toast.success('Message deleted');
      setMessages((current) => current.filter((entry) => entry._id !== message._id));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  }

  const visible = messages.filter((message) => {
    if (filter === 'unread') return !message.isRead;
    if (filter === 'read') return message.isRead;
    return true;
  });
  const unread = messages.filter((message) => !message.isRead).length;

  return (
    <div>
      <AdminHeader
        eyebrow="Inbox"
        title="Messages"
        description="Enquiries and requests submitted through the contact form."
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {[
          ['all', `All (${messages.length})`],
          ['unread', `Unread (${unread})`],
          ['read', 'Read'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${
              filter === value ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-paper hover:border-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <Panel>
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 4 }).map((_, index) => <div key={index} className="skeleton h-28 w-full" />)}
            </div>
          ) : visible.length === 0 ? (
            <div className="p-10 text-center text-[12px] text-muted">
              {filter === 'unread' ? 'No unread messages.' : 'No messages yet.'}
            </div>
          ) : (
            <div className="divide-y divide-ink/10">
              {visible.map((message) => (
                <article key={message._id} className={`p-4 sm:p-5 ${message.isRead ? '' : 'bg-cream/50'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${message.isRead ? 'bg-cream text-muted' : 'bg-gold/15 text-gold'}`}>
                        {message.isRead ? <MailOpen size={15} /> : <Mail size={15} />}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[12px] font-semibold">{message.name}</p>
                          {!message.isRead && <span className="bg-gold px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white">New</span>}
                        </div>
                        <p className="text-[10px] text-muted">
                          {message.email}
                          {message.phone ? ` · ${message.phone}` : ''} · {formatDateTime(message.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleRead(message)}
                        className="px-2 py-1 text-[9px] uppercase tracking-wide text-muted hover:text-ink"
                      >
                        Mark {message.isRead ? 'unread' : 'read'}
                      </button>
                      <button type="button" onClick={() => remove(message)} aria-label="Delete message" className="p-1.5 text-muted hover:text-[#8A3B36]">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-gold">{message.subject}</p>
                  <p className="mt-1.5 whitespace-pre-line text-[12px] leading-6 text-ink/80">{message.message}</p>
                  <a href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject || '')}`} className="btn-outline mt-4 py-2 text-[9px]">
                    Reply by email
                  </a>
                </article>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
