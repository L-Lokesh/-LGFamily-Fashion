const slugify = require('../utils/slugify');

const FALLBACK = '/seed/fallback-product.svg';

const AGE_CATEGORIES = [
  {
    name: 'Newborn & Infants',
    slug: 'newborn',
    group: 'age',
    description: 'Soft, safe and gentle clothing for 0–2 years.',
    imageGroup: 'baby',
  },
  {
    name: 'Kids',
    slug: 'kids',
    group: 'age',
    description: 'Play-ready styles for ages 2–12.',
    imageGroup: 'kids',
  },
  {
    name: 'Teenagers',
    slug: 'teens',
    group: 'age',
    description: 'Streetwear, party looks and everyday favourites for 13–19.',
    imageGroup: 'teens',
  },
  {
    name: 'Young Adults',
    slug: 'young-adults',
    group: 'age',
    description: 'Modern workwear and occasion dressing for 20–35.',
    imageGroup: 'women',
  },
  {
    name: 'Adults',
    slug: 'adults',
    group: 'age',
    description: 'Refined, comfortable clothing for 36–59.',
    imageGroup: 'men',
  },
  {
    name: 'Senior Citizens',
    slug: 'seniors',
    group: 'age',
    description: 'Easy-to-wear comfort clothing for 60+.',
    imageGroup: 'seniors',
  },
];

const MAIN_CATEGORIES = [
  ['Baby Collection', 'baby-collection', 'baby'],
  ["Kids Collection", 'kids-collection', 'kids'],
  ['Teen Fashion', 'teen-fashion', 'teens'],
  ["Men's Fashion", 'mens-fashion', 'men'],
  ["Women's Fashion", 'womens-fashion', 'women'],
  ['Senior Collection', 'senior-collection', 'seniors'],
  ['Family Matching Outfits', 'family-matching-outfits', 'family'],
  ['Traditional Wear', 'traditional-wear', 'traditional'],
  ['Casual Wear', 'casual-wear', 'unisex'],
  ['Formal Wear', 'formal-wear', 'men'],
  ['Party Wear', 'party-wear', 'women'],
  ['Winter Collection', 'winter-collection', 'winter'],
  ['Accessories', 'accessories', 'accessories'],
  ['New Arrivals', 'new-arrivals', 'store'],
  ['Best Sellers', 'best-sellers', 'store'],
  ['Sale', 'sale', 'store'],
].map(([name, slug, imageGroup]) => ({ name, slug, group: 'main', imageGroup, description: `${name} from LGFamily Fashion.` }));

const COLLECTION_CATEGORIES = [
  ['Everyday Essentials', 'everyday-essentials', 'Soft, useful pieces for every day.', 'unisex'],
  ['Office & Formal', 'office-formal', 'Polished tailoring for work and occasions.', 'men'],
  ['Traditional & Ethnic', 'traditional-ethnic', 'Handcrafted Indian occasion wear.', 'traditional'],
  ['Wedding & Celebration', 'wedding-celebration', 'Festive outfits for the whole family.', 'traditional'],
  ['Family Matching', 'family-matching', 'Coordinated looks for every generation.', 'family'],
  ['Comfort Collection', 'comfort', 'Breathable fabrics and relaxed fits.', 'seniors'],
].map(([name, slug, description, imageGroup]) => ({ name, slug, group: 'collection', description, imageGroup }));

const PALETTE = {
  ivory: { name: 'Ivory', hex: '#F2EBDD' },
  black: { name: 'Black', hex: '#1C1C1C' },
  sand: { name: 'Sand', hex: '#D8C3A5' },
  olive: { name: 'Olive', hex: '#6B7152' },
  navy: { name: 'Navy', hex: '#1F2A44' },
  terracotta: { name: 'Terracotta', hex: '#A85E42' },
  rose: { name: 'Dusty Rose', hex: '#C48B92' },
  indigo: { name: 'Indigo', hex: '#314A6E' },
  sage: { name: 'Sage', hex: '#9CAF88' },
  maroon: { name: 'Maroon', hex: '#6D1F2C' },
};

const COLOR_POOLS = {
  baby: ['ivory', 'rose', 'sage', 'sand'],
  kids: ['navy', 'terracotta', 'olive', 'rose'],
  teens: ['black', 'sand', 'olive', 'navy'],
  men: ['navy', 'black', 'ivory', 'olive', 'sand'],
  women: ['rose', 'ivory', 'terracotta', 'maroon', 'indigo'],
  seniors: ['sand', 'sage', 'ivory', 'navy'],
  traditional: ['maroon', 'indigo', 'terracotta', 'ivory', 'rose'],
  family: ['ivory', 'navy', 'olive'],
  winter: ['black', 'sand', 'maroon', 'olive'],
  unisex: ['black', 'sand', 'terracotta', 'olive'],
  accessories: ['black', 'sand', 'terracotta'],
};

const SIZE_SETS = {
  newborn: ['0-3M', '3-6M', '6-9M', '9-12M', '12-18M', '18-24M'],
  kids: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12Y'],
  teens: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  adults: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
  seniors: ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'],
  free: ['Free Size'],
};

// n=name, p=price, d=discount, c=category, a=age group, g=gender, f=fabric,
// fit=fit, o=occasion, s=season, col=collections, img=image pool, sz=sizes
const BLUEPRINTS = [
  // Newborn & infants
  { n: 'Organic Cotton Everyday Romper', p: 899, d: 25, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Organic cotton', fit: 'Snug', o: 'Everyday', s: 'All Season', col: ['everyday-essentials', 'comfort'], img: 'baby' },
  { n: 'Muslin Bodysuit Two-Pack', p: 1099, d: 20, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Double muslin cotton', fit: 'Snug', o: 'Everyday', s: 'Summer', col: ['everyday-essentials', 'comfort'], img: 'baby' },
  { n: 'Meadow Floral Baby Frock', p: 1249, d: 30, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Cotton voile', fit: 'Relaxed', o: 'Party', s: 'Summer', col: ['party', 'wedding-celebration'], img: 'baby' },
  { n: 'Sleep-Easy Cotton Sleepsuit', p: 949, d: 15, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Brushed cotton', fit: 'Relaxed', o: 'Nightwear', s: 'All Season', col: ['comfort', 'everyday-essentials'], img: 'baby' },
  { n: 'Little Sprout Graphic T-Shirt', p: 599, d: 20, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Soft cotton jersey', fit: 'Relaxed', o: 'Casual', s: 'All Season', col: ['casual', 'everyday-essentials'], img: 'baby' },
  { n: 'Soft Cotton Baby Shorts', p: 499, d: 10, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Cotton poplin', fit: 'Relaxed', o: 'Casual', s: 'Summer', col: ['casual', 'everyday-essentials'], img: 'baby' },
  { n: 'Festive Silk-Blend Baby Kurta Set', p: 1699, d: 25, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Silk-cotton blend', fit: 'Comfort', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional' },
  { n: 'Cloud Knit Baby Winter Set', p: 1499, d: 30, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Knitted acrylic-cotton', fit: 'Relaxed', o: 'Winter', s: 'Winter', col: ['winter', 'comfort'], img: 'winter' },
  { n: 'Gentle Touch Cap & Mittens Set', p: 449, d: 15, c: 'accessories', a: 'newborn', g: 'baby', f: 'Cotton knit', fit: 'Free', o: 'Everyday', s: 'Winter', col: ['winter', 'comfort'], img: 'accessories', sz: 'free' },
  { n: 'Everyday Cotton Bodysuit Three-Pack', p: 1299, d: 22, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Combed cotton', fit: 'Snug', o: 'Everyday', s: 'All Season', col: ['everyday-essentials', 'comfort'], img: 'baby' },
  { n: 'Heirloom Baby Ethnic Frock', p: 1899, d: 28, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Chanderi cotton', fit: 'Relaxed', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional' },
  { n: 'Cozy Fleece Baby Pram Suit', p: 1599, d: 35, c: 'baby-collection', a: 'newborn', g: 'baby', f: 'Fleece', fit: 'Relaxed', o: 'Winter', s: 'Winter', col: ['winter', 'comfort'], img: 'winter' },

  // Kids
  { n: 'Boys Adventure Graphic Tee', p: 699, d: 20, c: 'kids-collection', a: 'kids', g: 'boys', f: 'Cotton jersey', fit: 'Regular', o: 'Casual', s: 'Summer', col: ['casual', 'everyday-essentials'], img: 'kids' },
  { n: 'Girls Meadow Cotton Top', p: 799, d: 25, c: 'kids-collection', a: 'kids', g: 'girls', f: 'Cotton slub', fit: 'Relaxed', o: 'Casual', s: 'Summer', col: ['casual'], img: 'kids' },
  { n: 'Boys Classic Oxford Shirt', p: 1199, d: 30, c: 'kids-collection', a: 'kids', g: 'boys', f: 'Cotton oxford', fit: 'Regular', o: 'Formal', s: 'All Season', col: ['office-formal'], img: 'kids' },
  { n: 'Girls Slim-Fit Denim Jeans', p: 1399, d: 25, c: 'kids-collection', a: 'kids', g: 'girls', f: 'Stretch denim', fit: 'Slim', o: 'Casual', s: 'All Season', col: ['casual'], img: 'kids' },
  { n: 'Boys Everyday Cotton Shorts', p: 649, d: 15, c: 'kids-collection', a: 'kids', g: 'boys', f: 'Cotton twill', fit: 'Relaxed', o: 'Casual', s: 'Summer', col: ['casual', 'everyday-essentials'], img: 'kids' },
  { n: 'Girls Twirl Party Frock', p: 1599, d: 30, c: 'kids-collection', a: 'kids', g: 'girls', f: 'Tulle with cotton lining', fit: 'Fit-and-flare', o: 'Party', s: 'All Season', col: ['party', 'wedding-celebration'], img: 'kids' },
  { n: 'Boys Festive Kurta & Churidar Set', p: 1799, d: 25, c: 'kids-collection', a: 'kids', g: 'boys', f: 'Cotton silk', fit: 'Regular', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional' },
  { n: 'Girls Embroidered Anarkali Set', p: 1999, d: 30, c: 'kids-collection', a: 'kids', g: 'girls', f: 'Georgette with cotton lining', fit: 'Flared', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional' },
  { n: 'Kids School Uniform Shirt Two-Pack', p: 899, d: 10, c: 'kids-collection', a: 'kids', g: 'unisex', f: 'Cotton blend', fit: 'Regular', o: 'School', s: 'All Season', col: ['office-formal', 'everyday-essentials'], img: 'kids' },
  { n: 'Girls Ruffle Party Dress', p: 1499, d: 25, c: 'kids-collection', a: 'kids', g: 'girls', f: 'Cotton poplin', fit: 'A-line', o: 'Party', s: 'All Season', col: ['party'], img: 'kids' },
  { n: 'Boys Winter Puffer Jacket', p: 1899, d: 35, c: 'kids-collection', a: 'kids', g: 'boys', f: 'Recycled polyester shell', fit: 'Relaxed', o: 'Winter', s: 'Winter', col: ['winter'], img: 'winter' },
  { n: 'Kids Family Holiday Knit Sweater', p: 1299, d: 20, c: 'kids-collection', a: 'kids', g: 'unisex', f: 'Cotton-acrylic knit', fit: 'Regular', o: 'Festive', s: 'Winter', col: ['family-matching', 'winter'], img: 'family' },

  // Teenagers
  { n: 'Oversized Washed Cotton Tee', p: 899, d: 20, c: 'teen-fashion', a: 'teens', g: 'unisex', f: 'Heavyweight cotton', fit: 'Oversized', o: 'Casual', s: 'All Season', col: ['casual', 'everyday-essentials'], img: 'teens' },
  { n: 'Relaxed Fleece Hoodie', p: 1799, d: 30, c: 'teen-fashion', a: 'teens', g: 'unisex', f: 'Cotton-poly fleece', fit: 'Relaxed', o: 'Casual', s: 'Winter', col: ['casual', 'winter'], img: 'teens' },
  { n: 'Straight-Leg Baggy Jeans', p: 2199, d: 25, c: 'teen-fashion', a: 'teens', g: 'unisex', f: 'Rigid denim', fit: 'Baggy', o: 'Casual', s: 'All Season', col: ['casual'], img: 'teens' },
  { n: 'Utility Cargo Pants', p: 1999, d: 20, c: 'teen-fashion', a: 'teens', g: 'unisex', f: 'Cotton ripstop', fit: 'Relaxed', o: 'Casual', s: 'All Season', col: ['casual'], img: 'teens' },
  { n: 'Cuban-Collar Casual Shirt', p: 1499, d: 25, c: 'teen-fashion', a: 'teens', g: 'boys', f: 'Rayon', fit: 'Relaxed', o: 'Casual', s: 'Summer', col: ['casual'], img: 'teens' },
  { n: 'Ribbed Everyday Top', p: 799, d: 15, c: 'teen-fashion', a: 'teens', g: 'girls', f: 'Ribbed cotton', fit: 'Fitted', o: 'Casual', s: 'Summer', col: ['casual', 'everyday-essentials'], img: 'teens' },
  { n: 'Satin Slip Party Dress', p: 1899, d: 30, c: 'teen-fashion', a: 'teens', g: 'girls', f: 'Satin with lining', fit: 'Fitted', o: 'Party', s: 'All Season', col: ['party'], img: 'women' },
  { n: 'Pleated Denim Mini Skirt', p: 1299, d: 20, c: 'teen-fashion', a: 'teens', g: 'girls', f: 'Cotton denim', fit: 'A-line', o: 'Casual', s: 'Summer', col: ['casual'], img: 'teens' },
  { n: 'Street Utility Bomber Jacket', p: 2499, d: 30, c: 'teen-fashion', a: 'teens', g: 'unisex', f: 'Nylon shell', fit: 'Relaxed', o: 'Casual', s: 'Winter', col: ['casual', 'winter'], img: 'winter' },
  { n: 'Printed Cotton Graphic Tee', p: 749, d: 15, c: 'teen-fashion', a: 'teens', g: 'unisex', f: 'Cotton jersey', fit: 'Regular', o: 'Casual', s: 'Summer', col: ['casual', 'everyday-essentials'], img: 'teens' },
  { n: 'Embroidered Festive Kurta', p: 1799, d: 25, c: 'teen-fashion', a: 'teens', g: 'unisex', f: 'Cotton silk', fit: 'Straight', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional' },
  { n: 'Sequin Party Dress', p: 2299, d: 35, c: 'teen-fashion', a: 'teens', g: 'girls', f: 'Sequin mesh', fit: 'Body-skimming', o: 'Party', s: 'All Season', col: ['party', 'wedding-celebration'], img: 'women' },

  // Young-adult men
  { n: 'Essential Crew Neck T-Shirt', p: 999, d: 20, c: 'mens-fashion', a: 'young-adults', g: 'men', f: 'Combed cotton', fit: 'Regular', o: 'Casual', s: 'All Season', col: ['casual', 'everyday-essentials', 'comfort'], img: 'men' },
  { n: 'Oxford Formal Shirt', p: 1899, d: 25, c: 'mens-fashion', a: 'young-adults', g: 'men', f: 'Cotton oxford', fit: 'Slim', o: 'Formal', s: 'All Season', col: ['office-formal'], img: 'men' },
  { n: 'Slim-Fit Stretch Jeans', p: 2299, d: 20, c: 'mens-fashion', a: 'young-adults', g: 'men', f: 'Stretch denim', fit: 'Slim', o: 'Casual', s: 'All Season', col: ['casual'], img: 'men' },
  { n: 'Tailored Chino Trousers', p: 1799, d: 25, c: 'mens-fashion', a: 'young-adults', g: 'men', f: 'Cotton twill', fit: 'Tailored', o: 'Formal', s: 'All Season', col: ['office-formal'], img: 'men' },
  { n: 'Linen-Blend Casual Shirt', p: 1699, d: 30, c: 'mens-fashion', a: 'young-adults', g: 'men', f: 'Linen-cotton', fit: 'Relaxed', o: 'Casual', s: 'Summer', col: ['casual', 'comfort'], img: 'men' },
  { n: 'Single-Breasted Blazer', p: 3999, d: 25, c: 'mens-fashion', a: 'young-adults', g: 'men', f: 'Poly-viscose suiting', fit: 'Tailored', o: 'Formal', s: 'All Season', col: ['office-formal', 'wedding-celebration'], img: 'men' },

  // Young-adult women
  { n: 'Everyday Cotton Top', p: 899, d: 20, c: 'womens-fashion', a: 'young-adults', g: 'women', f: 'Cotton poplin', fit: 'Relaxed', o: 'Casual', s: 'All Season', col: ['casual', 'everyday-essentials'], img: 'women' },
  { n: 'Flowy Midi Dress', p: 1999, d: 30, c: 'womens-fashion', a: 'young-adults', g: 'women', f: 'Viscose crepe', fit: 'Relaxed', o: 'Casual', s: 'Summer', col: ['casual', 'party'], img: 'women' },
  { n: 'High-Rise Wide-Leg Trousers', p: 1699, d: 25, c: 'womens-fashion', a: 'young-adults', g: 'women', f: 'Rayon blend', fit: 'Wide-leg', o: 'Formal', s: 'All Season', col: ['office-formal', 'comfort'], img: 'women' },
  { n: 'Handloom Cotton Saree', p: 2499, d: 20, c: 'womens-fashion', a: 'young-adults', g: 'women', f: 'Handloom cotton', fit: 'Free', o: 'Festive', s: 'All Season', col: ['traditional-ethnic'], img: 'traditional', sz: 'free' },
  { n: 'Embroidered Kurta Set', p: 2799, d: 25, c: 'womens-fashion', a: 'young-adults', g: 'women', f: 'Cotton silk', fit: 'Straight', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional' },
  { n: 'Office Tailored Blazer', p: 3499, d: 30, c: 'womens-fashion', a: 'young-adults', g: 'women', f: 'Poly-viscose suiting', fit: 'Tailored', o: 'Formal', s: 'All Season', col: ['office-formal'], img: 'women' },

  // Adults (36–59)
  { n: 'Comfort Cotton Casual Shirt', p: 1499, d: 20, c: 'mens-fashion', a: 'adults', g: 'men', f: 'Cotton linen', fit: 'Relaxed', o: 'Casual', s: 'All Season', col: ['casual', 'comfort', 'everyday-essentials'], img: 'men' },
  { n: 'Formal Striped Shirt', p: 1799, d: 25, c: 'mens-fashion', a: 'adults', g: 'men', f: 'Cotton poplin', fit: 'Regular', o: 'Formal', s: 'All Season', col: ['office-formal'], img: 'men' },
  { n: 'Relaxed Pleated Trousers', p: 1699, d: 20, c: 'mens-fashion', a: 'adults', g: 'men', f: 'Poly-cotton', fit: 'Relaxed', o: 'Formal', s: 'All Season', col: ['office-formal', 'comfort'], img: 'men' },
  { n: 'Classic Kurta Set', p: 2299, d: 25, c: 'mens-fashion', a: 'adults', g: 'men', f: 'Cotton linen', fit: 'Straight', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'comfort'], img: 'traditional' },
  { n: 'Lightweight Nehru Jacket Set', p: 2999, d: 30, c: 'mens-fashion', a: 'adults', g: 'men', f: 'Cotton silk', fit: 'Straight', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional' },
  { n: 'Everyday Polo T-Shirt', p: 1199, d: 15, c: 'mens-fashion', a: 'adults', g: 'men', f: 'Pique cotton', fit: 'Regular', o: 'Casual', s: 'All Season', col: ['casual', 'everyday-essentials'], img: 'men' },
  { n: 'Soft Cotton Saree', p: 2199, d: 20, c: 'womens-fashion', a: 'adults', g: 'women', f: 'Soft cotton', fit: 'Free', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'comfort'], img: 'traditional', sz: 'free' },
  { n: 'Printed Salwar Suit Set', p: 2499, d: 25, c: 'womens-fashion', a: 'adults', g: 'women', f: 'Cotton mul', fit: 'Relaxed', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'comfort'], img: 'traditional' },
  { n: 'Churidar & Kurta Set', p: 1999, d: 20, c: 'womens-fashion', a: 'adults', g: 'women', f: 'Cotton blend', fit: 'Straight', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'everyday-essentials'], img: 'traditional' },
  { n: 'Comfort-Fit Daily Dress', p: 1599, d: 25, c: 'womens-fashion', a: 'adults', g: 'women', f: 'Cotton jersey', fit: 'Relaxed', o: 'Casual', s: 'All Season', col: ['casual', 'comfort', 'everyday-essentials'], img: 'women' },
  { n: 'Silk-Blend Occasion Saree', p: 3999, d: 30, c: 'womens-fashion', a: 'adults', g: 'women', f: 'Silk-cotton blend', fit: 'Free', o: 'Occasion', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional', sz: 'free' },
  { n: 'Formal Straight Kurta', p: 1499, d: 20, c: 'womens-fashion', a: 'adults', g: 'women', f: 'Cotton slub', fit: 'Straight', o: 'Formal', s: 'All Season', col: ['office-formal', 'traditional-ethnic'], img: 'traditional' },

  // Senior citizens (60+)
  { n: 'Easy-Fit Cotton Shirt', p: 1399, d: 20, c: 'senior-collection', a: 'seniors', g: 'men', f: 'Soft cotton', fit: 'Comfort', o: 'Casual', s: 'All Season', col: ['comfort', 'everyday-essentials'], img: 'seniors' },
  { n: 'Loose-Fit Pull-On Trousers', p: 1499, d: 25, c: 'senior-collection', a: 'seniors', g: 'men', f: 'Cotton-elastane', fit: 'Relaxed', o: 'Casual', s: 'All Season', col: ['comfort', 'everyday-essentials'], img: 'seniors' },
  { n: 'Breathable Nightwear Set', p: 1299, d: 20, c: 'senior-collection', a: 'seniors', g: 'men', f: 'Cotton voile', fit: 'Relaxed', o: 'Nightwear', s: 'All Season', col: ['comfort'], img: 'seniors' },
  { n: 'Comfort Kurta & Pyjama Set', p: 1799, d: 25, c: 'senior-collection', a: 'seniors', g: 'men', f: 'Cotton cambric', fit: 'Relaxed', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'comfort'], img: 'traditional' },
  { n: 'Lightweight Everyday Cardigan', p: 1599, d: 30, c: 'senior-collection', a: 'seniors', g: 'men', f: 'Cotton knit', fit: 'Relaxed', o: 'Casual', s: 'Winter', col: ['winter', 'comfort'], img: 'winter' },
  { n: 'Classic Cotton Dhoti Set', p: 1699, d: 20, c: 'senior-collection', a: 'seniors', g: 'men', f: 'Cotton', fit: 'Relaxed', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'comfort'], img: 'traditional', sz: 'free' },
  { n: 'Soft Cotton Easy-Pleat Saree', p: 2299, d: 20, c: 'senior-collection', a: 'seniors', g: 'women', f: 'Soft cotton', fit: 'Free', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'comfort'], img: 'traditional', sz: 'free' },
  { n: 'Comfort-Fit Night Gown', p: 1199, d: 25, c: 'senior-collection', a: 'seniors', g: 'women', f: 'Cotton jersey', fit: 'Relaxed', o: 'Nightwear', s: 'All Season', col: ['comfort'], img: 'seniors' },
  { n: 'Lightweight Cotton Kurta', p: 1399, d: 20, c: 'senior-collection', a: 'seniors', g: 'women', f: 'Cotton slub', fit: 'Relaxed', o: 'Everyday', s: 'All Season', col: ['traditional-ethnic', 'comfort', 'everyday-essentials'], img: 'traditional' },
  { n: 'Relaxed Palazzo & Top Set', p: 1699, d: 25, c: 'senior-collection', a: 'seniors', g: 'women', f: 'Cotton blend', fit: 'Relaxed', o: 'Casual', s: 'All Season', col: ['comfort', 'everyday-essentials'], img: 'seniors' },
  { n: 'Easy-Wear Printed Saree', p: 1999, d: 30, c: 'senior-collection', a: 'seniors', g: 'women', f: 'Georgette', fit: 'Free', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'comfort'], img: 'traditional', sz: 'free' },
  { n: 'Cozy Fleece Jacket', p: 1899, d: 35, c: 'senior-collection', a: 'seniors', g: 'women', f: 'Fleece', fit: 'Relaxed', o: 'Casual', s: 'Winter', col: ['winter', 'comfort'], img: 'winter' },

  // Accessories
  { n: 'Everyday Canvas Tote', p: 899, d: 20, c: 'accessories', a: 'adults', g: 'unisex', f: 'Cotton canvas', fit: 'Free', o: 'Everyday', s: 'All Season', col: ['everyday-essentials', 'casual'], img: 'accessories', sz: 'free' },
  { n: 'Woven Leather-Trim Belt', p: 699, d: 15, c: 'accessories', a: 'adults', g: 'unisex', f: 'Leather-trim canvas', fit: 'Regular', o: 'Casual', s: 'All Season', col: ['casual'], img: 'accessories', sz: ['S', 'M', 'L', 'XL'] },
  { n: 'Minimal Steel Watch', p: 1499, d: 25, c: 'accessories', a: 'young-adults', g: 'unisex', f: 'Stainless steel', fit: 'Free', o: 'Everyday', s: 'All Season', col: ['everyday-essentials'], img: 'accessories', sz: 'free' },
  { n: 'Classic Baseball Cap', p: 599, d: 10, c: 'accessories', a: 'teens', g: 'unisex', f: 'Cotton twill', fit: 'Free', o: 'Casual', s: 'All Season', col: ['casual'], img: 'accessories', sz: 'free' },
  { n: 'Silk-Blend Stole', p: 1199, d: 30, c: 'accessories', a: 'adults', g: 'women', f: 'Silk-cotton', fit: 'Free', o: 'Festive', s: 'All Season', col: ['traditional-ethnic', 'wedding-celebration'], img: 'traditional', sz: 'free' },
  { n: 'Everyday Crew Socks Three-Pack', p: 499, d: 15, c: 'accessories', a: 'kids', g: 'unisex', f: 'Combed cotton', fit: 'Free', o: 'Everyday', s: 'All Season', col: ['everyday-essentials'], img: 'kids', sz: 'free' },

  // Family matching
  { n: 'Family Matching Cotton Tee - Men', p: 999, d: 20, c: 'mens-fashion', a: 'adults', g: 'men', f: 'Combed cotton', fit: 'Regular', o: 'Everyday', s: 'All Season', col: ['family-matching', 'everyday-essentials'], img: 'family' },
  { n: 'Family Matching Cotton Tee - Women', p: 999, d: 20, c: 'womens-fashion', a: 'adults', g: 'women', f: 'Combed cotton', fit: 'Relaxed', o: 'Everyday', s: 'All Season', col: ['family-matching', 'everyday-essentials'], img: 'family' },
  { n: 'Family Matching Cotton Tee - Kids', p: 799, d: 20, c: 'kids-collection', a: 'kids', g: 'unisex', f: 'Combed cotton', fit: 'Regular', o: 'Everyday', s: 'All Season', col: ['family-matching', 'everyday-essentials'], img: 'family' },
];

const BRAND_BY_AGE = {
  newborn: 'Little Generations',
  kids: 'Little Generations',
  teens: 'Gen Street',
  'young-adults': 'GW Studio',
  adults: 'LGFamily Fashion',
  seniors: 'Comfort Generations',
};

function imageFor(manifest, group, offset = 0) {
  const pool = manifest?.groups?.[group]?.length ? manifest.groups[group] : null;
  if (pool) {
    const entry = pool[offset % pool.length];
    return `/seed/${entry.file}`;
  }
  const fallbackPool =
    manifest?.groups?.unisex?.length || manifest?.groups?.store?.length
      ? manifest.groups.unisex?.length
        ? manifest.groups.unisex
        : manifest.groups.store
      : null;
  if (fallbackPool) return `/seed/${fallbackPool[offset % fallbackPool.length].file}`;
  return FALLBACK;
}

function productImages(manifest, group, index) {
  const pool = manifest?.groups?.[group]?.length
    ? manifest.groups[group]
    : manifest?.groups?.unisex?.length
      ? manifest.groups.unisex
      : manifest?.groups?.store || [];
  if (!pool.length) return [FALLBACK];
  const count = Math.min(3, pool.length);
  const images = [];
  for (let i = 0; i < count; i += 1) {
    const entry = pool[(index * 2 + i) % pool.length];
    const url = `/seed/${entry.file}`;
    if (!images.includes(url)) images.push(url);
  }
  return images.length ? images : [FALLBACK];
}

function colorKeysFor(img, index) {
  const pool = COLOR_POOLS[img] || COLOR_POOLS.unisex;
  const keys = [];
  for (let i = 0; i < Math.min(3, pool.length); i += 1) {
    keys.push(pool[(index + i) % pool.length]);
  }
  return [...new Set(keys)];
}

function skuPart(value) {
  return String(value).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function buildProducts(manifest) {
  return BLUEPRINTS.map((item, index) => {
    const sizeSet =
      item.sz === 'free' ? SIZE_SETS.free : Array.isArray(item.sz) ? item.sz : SIZE_SETS[item.a] || SIZE_SETS.adults;
    const colorKeys = colorKeysFor(item.img, index);
    const variants = [];

    sizeSet.forEach((size, sizeIndex) => {
      colorKeys.forEach((colorKey, colorIndex) => {
        const color = PALETTE[colorKey];
        const base = (index * 17 + sizeIndex * 5 + colorIndex * 7) % 19;
        let stock = base < 2 ? 0 : base + 1;
        if (colorIndex === 0) stock += 4;
        if (index % 9 === 0 && sizeIndex === sizeSet.length - 1) stock = 2;
        variants.push({
          size,
          color: color.name,
          colorHex: color.hex,
          sku: `GW-${String(index + 1).padStart(3, '0')}-${skuPart(size)}-${skuPart(color.name)}`,
          stock,
          priceOverride: null,
          isActive: true,
        });
      });
    });

    if (!variants.some((v) => v.stock > 0)) variants[0].stock = 8;

    const brand =
      item.brand ||
      (item.col.includes('traditional-ethnic')
        ? 'Heritage Weave'
        : item.col.includes('office-formal')
          ? 'GenFormal'
          : BRAND_BY_AGE[item.a] || 'LGFamily Fashion');

    const mrp = Math.max(item.p + 100, Math.ceil(item.p / (1 - item.d / 100) / 50) * 50 - 1);
    const discountPercent = Math.round(((mrp - item.p) / mrp) * 100);
    const tags = [];
    if (index % 3 === 0) tags.push('new-arrival');
    if (index % 4 === 0) tags.push('bestseller');
    if (index % 5 === 0) tags.push('trending');
    if (item.col.includes('family-matching')) tags.push('family-matching');

    const description = `${item.n} by ${brand}. Cut from ${item.f.toLowerCase()} in a ${item.fit.toLowerCase()} silhouette for ${item.o.toLowerCase()} wear, with an easy fit that keeps its shape wash after wash. Part of our ${item.a === 'newborn' ? 'newborn' : item.a.replace('-', ' ')} collection, designed to make every generation feel considered.`;

    return {
      name: item.n,
      slug: slugify(item.n),
      description,
      brand,
      categorySlug: item.c,
      ageGroup: item.a,
      gender: item.g,
      fabric: item.f,
      fit: item.fit,
      careInstructions:
        item.f.toLowerCase().includes('silk') || item.col.includes('traditional-ethnic')
          ? 'Gentle dry clean or hand wash separately in cold water. Do not bleach.'
          : 'Gentle machine wash cold with similar colours. Do not bleach. Warm iron if needed.',
      occasion: item.o,
      season: item.s,
      images: productImages(manifest, item.img, index),
      mrp,
      price: item.p,
      discountPercent,
      variants,
      collections: item.col,
      tags,
      soldCount: 40 + ((index * 73) % 420),
      isTrending: index % 5 === 0,
      isBestSeller: index % 4 === 0,
      isNewArrival: index % 3 === 0,
      ratingAvg: 0,
      ratingCount: 0,
      isActive: true,
      deletedAt: null,
    };
  });
}

function buildCategories(manifest) {
  const all = [...AGE_CATEGORIES, ...MAIN_CATEGORIES, ...COLLECTION_CATEGORIES];
  return all.map((category, index) => ({
    name: category.name,
    slug: category.slug,
    group: category.group,
    description: category.description,
    image: imageFor(manifest, category.imageGroup || 'store', index),
    sortOrder: index,
    isActive: true,
  }));
}

module.exports = { buildProducts, buildCategories, BLUEPRINTS, FALLBACK };
