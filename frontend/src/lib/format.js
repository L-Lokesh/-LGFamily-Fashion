export function formatINR(value) {
  const amount = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value, options = {}) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function labelize(value = '') {
  return String(value)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

export function imageUrl(src) {
  if (!src) return '/seed/fallback-product.svg';
  return src;
}

export const AGE_GROUPS = [
  { value: 'newborn', label: 'Newborn', full: 'Newborn & Infants', range: '0–2 years' },
  { value: 'kids', label: 'Kids', full: 'Kids', range: '2–12 years' },
  { value: 'teens', label: 'Teens', full: 'Teenagers', range: '13–19 years' },
  { value: 'young-adults', label: 'Young Adults', full: 'Young Adults', range: '20–35 years' },
  { value: 'adults', label: 'Adults', full: 'Adults', range: '36–59 years' },
  { value: 'seniors', label: 'Seniors', full: 'Senior Citizens', range: '60+ years' },
];

export const GENDERS = [
  { value: 'baby', label: 'Baby' },
  { value: 'boys', label: 'Boys' },
  { value: 'girls', label: 'Girls' },
  { value: 'men', label: 'Men' },
  { value: 'women', label: 'Women' },
  { value: 'unisex', label: 'Unisex' },
];

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export const STATUS_STYLES = {
  Pending: 'bg-[#F4EAD8] text-[#8A6425]',
  Confirmed: 'bg-[#E7EEE4] text-[#3F6440]',
  Processing: 'bg-[#E9E6F3] text-[#544A78]',
  Shipped: 'bg-[#E3EDF3] text-[#2F5A72]',
  Delivered: 'bg-[#E4EEE6] text-[#2F5B3A]',
  Cancelled: 'bg-[#F4E3E2] text-[#8A3B36]',
};

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest first' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'discount', label: 'Biggest discount' },
];

export const SIZE_ORDER = [
  '0-3M', '3-6M', '6-9M', '9-12M', '12-18M', '18-24M',
  '2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12Y',
  'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', 'Free Size',
];

export function sortSizes(sizes) {
  return [...sizes].sort((a, b) => {
    const ai = SIZE_ORDER.indexOf(a);
    const bi = SIZE_ORDER.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

export function orderQty(items = []) {
  return items.reduce((sum, item) => sum + (item.quantity || 0), 0);
}
