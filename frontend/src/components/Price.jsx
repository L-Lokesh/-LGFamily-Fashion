export default function Price({ price, mrp, discount, size = 'base', className = '' }) {
  const sizes = {
    sm: 'text-sm',
    base: 'text-[15px]',
    lg: 'text-xl',
    xl: 'text-2xl',
  };
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-2 ${className}`}>
      <span className={`font-semibold ${sizes[size] || sizes.base}`}>₹{Number(price || 0).toLocaleString('en-IN')}</span>
      {mrp > price && (
        <span className="text-xs font-normal text-muted line-through">₹{Number(mrp).toLocaleString('en-IN')}</span>
      )}
      {discount > 0 && (
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#8A3B36]">{discount}% off</span>
      )}
    </span>
  );
}
