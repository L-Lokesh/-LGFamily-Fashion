const Product = require('../models/Product');

/** Returns a unique product slug, adding -2, -3 ... when needed. */
async function uniqueProductSlug(base, excludeId = null) {
  const slugify = require('./slugify');
  const root = slugify(base) || 'product';
  let candidate = root;
  let counter = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Product.exists(query);
    if (!exists) return candidate;
    counter += 1;
    candidate = `${root}-${counter}`;
  }
}

module.exports = uniqueProductSlug;
