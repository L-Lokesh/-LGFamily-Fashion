import { Link } from 'react-router-dom';
import { AlertTriangle, PackageOpen, Search } from 'lucide-react';

export function EmptyState({ icon: Icon = PackageOpen, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-ink/15 bg-cream/50 px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-paper text-gold">
        <Icon size={24} strokeWidth={1.4} />
      </span>
      <h3 className="mt-5 font-serif text-2xl">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-6">
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn-primary mt-6">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this page. Please check your connection and try again.',
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-ink/10 bg-cream px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-paper text-[#8A3B36]">
        <AlertTriangle size={24} strokeWidth={1.5} />
      </span>
      <h3 className="mt-5 font-serif text-2xl">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline mt-6">
          Try again
        </button>
      )}
    </div>
  );
}

export function NoResults({ query, onClear }) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-ink/15 bg-cream/50 px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-paper text-gold">
        <Search size={24} strokeWidth={1.4} />
      </span>
      <h3 className="mt-5 font-serif text-2xl">No pieces found</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {query ? `Nothing matched “${query}”.` : 'Nothing matched these filters.'} Try removing a filter or exploring another
        collection.
      </p>
      {onClear && (
        <button type="button" onClick={onClear} className="btn-outline mt-6">
          Clear filters
        </button>
      )}
    </div>
  );
}
