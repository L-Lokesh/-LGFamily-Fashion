import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { apiErrorMessage } from '../lib/api';

export default function NewsletterForm({ compact = false }) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/contact/newsletter', { email });
      toast.success('You are on the list. Welcome to the family.');
      setEmail('');
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className={compact ? 'flex gap-2' : 'mt-5'}>
      <label htmlFor={compact ? 'newsletter-footer' : 'newsletter'} className="sr-only">
        Email address
      </label>
      <input
        id={compact ? 'newsletter-footer' : 'newsletter'}
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Your email address"
        className={compact ? 'field flex-1 border-white/20 bg-transparent text-white placeholder:text-white/50' : 'field'}
      />
      <button
        type="submit"
        disabled={submitting}
        className={compact ? 'btn border-white bg-white text-ink hover:bg-gold hover:text-white' : 'btn-primary mt-3 w-full'}
      >
        {submitting ? 'Joining…' : 'Join the family'}
      </button>
    </form>
  );
}
