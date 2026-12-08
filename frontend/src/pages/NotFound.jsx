import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-luxe flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-serif text-8xl leading-none text-gold sm:text-9xl">404</p>
      <p className="eyebrow mt-6">This page has moved on</p>
      <h1 className="mt-3 max-w-xl font-serif text-4xl leading-tight sm:text-5xl">
        We could not find the page you were looking for.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-muted">
        The link may be old or mistyped. Explore the collection instead — there is something for every generation.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          Back to home <ArrowRight size={14} />
        </Link>
        <Link to="/shop" className="btn-outline">
          Shop the collection
        </Link>
      </div>
    </div>
  );
}
