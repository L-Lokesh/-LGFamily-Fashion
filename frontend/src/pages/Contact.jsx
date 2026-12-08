import { useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import api, { apiErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const topics = [
  'Order & delivery',
  'Size & fit advice',
  'Returns & exchange',
  'Product question',
  'Wholesale & bulk',
  'Something else',
];

export default function Contact() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact/messages', form);
      toast.success(data.message || 'Thank you for writing to us');
      setSent(true);
      setForm((current) => ({ ...current, subject: '', message: '' }));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="bg-cream">
        <div className="container-luxe grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-20">
          <div>
            <p className="eyebrow">We are here to help</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
              One message away,
              <br />
              <em className="font-normal text-gold">always.</em>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-muted">
              Sizing questions, delivery updates, returns or a fitting for a family occasion — write to us or call. A
              real person replies, usually within one business day.
            </p>
            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              <ContactCard icon={Mail} label="Email" value="hello@generationswear.in" href="mailto:hello@generationswear.in" />
              <ContactCard icon={Phone} label="Phone" value="+91 98765 43210" href="tel:+919876543210" />
              <ContactCard icon={Clock} label="Studio hours" value="Mon–Sat · 10am to 7pm IST" />
              <ContactCard icon={MapPin} label="Studio" value="14 Design Street, Indiranagar, Bengaluru 560038" />
            </div>
          </div>

          <div className="border border-ink/10 bg-paper p-6 shadow-soft sm:p-8">
            <div className="flex items-center gap-2">
              <MessageCircle size={18} className="text-gold" />
              <h2 className="font-serif text-2xl">Write to us</h2>
            </div>
            {sent ? (
              <div className="mt-6 border border-[#3F6440]/30 bg-[#E7EEE4] p-5 text-[13px] leading-6 text-[#2F5B3A]">
                <p className="font-semibold">Your message is on its way.</p>
                <p className="mt-1">
                  We have received it and will reply to {form.email || 'your email'} within one business day.
                </p>
                <button type="button" onClick={() => setSent(false)} className="btn-outline mt-4 py-2.5 text-[10px]">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="label">Your name</label>
                    <input
                      id="contact-name"
                      required
                      minLength={2}
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="label">Mobile (optional)</label>
                    <input
                      id="contact-phone"
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      title="10-digit Indian mobile number"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                      className="field"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-email" className="label">Email address</label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="label">Topic</label>
                  <select
                    id="contact-subject"
                    required
                    value={form.subject}
                    onChange={(event) => setForm({ ...form, subject: event.target.value })}
                    className="field"
                  >
                    <option value="">Choose a topic</option>
                    {topics.map((topic) => (
                      <option key={topic} value={topic}>{topic}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-message" className="label">Message</label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    className="field resize-none"
                    placeholder="Include your order number if this is about a delivery."
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  <Send size={13} /> {submitting ? 'Sending…' : 'Send message'}
                </button>
                <p className="text-center text-[10px] leading-5 text-muted">
                  We only use your details to answer this message.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="container-luxe py-16">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { title: 'Delivery across India', text: 'Dispatched in 1–2 working days, delivered in 3–6 working days. Free over ₹999.' },
            { title: 'Easy 7-day returns', text: 'Unworn pieces with tags can be returned or exchanged within 7 days of delivery.' },
            { title: 'Real size guidance', text: 'Tell us the wearer’s usual size and we will recommend the closest fit from 0–3M to 5XL.' },
          ].map((item) => (
            <div key={item.title} className="border-t border-ink/15 pt-5">
              <h3 className="font-serif text-xl">{item.title}</h3>
              <p className="mt-2 text-[12px] leading-6 text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContactCard({ icon: Icon, label, value, href }) {
  const content = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper text-gold">
        <Icon size={16} />
      </span>
      <span>
        <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</span>
        <span className="mt-0.5 block text-[12px] leading-5">{value}</span>
      </span>
    </>
  );
  return href ? (
    <a href={href} className="flex items-start gap-3 transition hover:text-gold">
      {content}
    </a>
  ) : (
    <div className="flex items-start gap-3">{content}</div>
  );
}
