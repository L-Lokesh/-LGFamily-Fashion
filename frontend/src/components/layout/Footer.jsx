import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, MapPin, Phone } from 'lucide-react';
import NewsletterForm from '../NewsletterForm';

const columns = [
  {
    title: 'Shop',
    links: [
      ['New arrivals', '/shop?sort=newest'],
      ['Best sellers', '/shop?sort=popular'],
      ['Women', '/shop?gender=women'],
      ['Men', '/shop?gender=men'],
      ['Kids', '/shop?ageGroup=kids'],
      ['Sale', '/shop?sort=discount'],
    ],
  },
  {
    title: 'Collections',
    links: [
      ['Everyday essentials', '/shop?collection=everyday-essentials'],
      ['Office & formal', '/shop?collection=office-formal'],
      ['Traditional & ethnic', '/shop?collection=traditional-ethnic'],
      ['Wedding & celebration', '/shop?collection=wedding-celebration'],
      ['Family matching', '/shop?collection=family-matching'],
      ['Comfort collection', '/shop?collection=comfort'],
    ],
  },
  {
    title: 'Help',
    links: [
      ['Contact us', '/contact'],
      ['Shipping & returns', '/contact'],
      ['Size guide', '/contact'],
      ['Track your order', '/orders'],
      ['My account', '/account'],
      ['Our story', '/about'],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="container-luxe grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr_1.2fr] lg:gap-16">
        <div>
          <p className="font-serif text-3xl font-semibold">Generations Wear</p>
          <p className="mt-2 text-[9px] font-medium uppercase tracking-[0.32em] text-gold">Family Fashion</p>
          <p className="mt-5 max-w-xs text-sm leading-7 text-white/65">
            Considered clothing for every generation — from a newborn&apos;s first outfit to the pieces our grandparents
            reach for every day.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Generations Wear on Instagram"
              className="grid h-9 w-9 place-items-center border border-white/20 transition hover:border-gold hover:text-gold"
            >
              <Instagram size={15} />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Generations Wear on Facebook"
              className="grid h-9 w-9 place-items-center border border-white/20 transition hover:border-gold hover:text-gold"
            >
              <Facebook size={15} />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className="text-[13px] text-white/65 transition hover:text-white">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">The family letter</p>
          <p className="mt-4 text-sm leading-6 text-white/65">
            New collections, sizing guidance and quiet offers. No noise, just the good stuff.
          </p>
          <NewsletterForm compact />
          <ul className="mt-7 space-y-3 text-[12px] text-white/60">
            <li className="flex items-center gap-3">
              <Mail size={14} className="text-gold" /> hello@generationswear.in
            </li>
            <li className="flex items-center gap-3">
              <Phone size={14} className="text-gold" /> +91 98765 43210
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={14} className="mt-0.5 shrink-0 text-gold" /> 14 Design Street, Indiranagar, Bengaluru 560038
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-luxe flex flex-col gap-4 py-6 text-[11px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Generations Wear. A demo storefront. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span>Cash on Delivery</span>
            <span>Secure checkout</span>
            <span>Easy 7-day returns</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
