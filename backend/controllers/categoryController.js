const Category = require('../models/Category');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const listCategories = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.group) filter.group = req.query.group;
  const categories = await Category.find(filter).sort({ group: 1, sortOrder: 1, name: 1 });
  res.json({ success: true, categories });
});

const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw new ApiError(404, 'Category not found');
  res.json({ success: true, category });
});

const listAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ group: 1, sortOrder: 1, name: 1 });
  res.json({ success: true, categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  payload.slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
  const exists = await Category.findOne({ slug: payload.slug });
  if (exists) throw new ApiError(409, 'A category with this name already exists');
  const category = await Category.create(payload);
  res.status(201).json({ success: true, message: 'Category created', category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const oldSlug = category.slug;
  const payload = { ...req.body };
  const nextSlug = payload.slug ? slugify(payload.slug) : payload.name ? slugify(payload.name) : category.slug;

  if (nextSlug !== category.slug) {
    const exists = await Category.findOne({ slug: nextSlug, _id: { $ne: category._id } });
    if (exists) throw new ApiError(409, 'Another category already uses this name');
    payload.slug = nextSlug;
  }

  Object.assign(category, payload);
  await category.save();

  if (nextSlug !== oldSlug) {
    await Product.updateMany({ category: category._id }, { categorySlug: category.slug });
  }

  res.json({ success: true, message: 'Category updated', category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const productCount = await Product.countDocuments({ category: category._id, isActive: true });
  if (productCount > 0) {
    category.isActive = false;
    await category.save();
    return res.json({
      success: true,
      message: `Category hidden because ${productCount} product(s) still use it. Reassign them to delete it permanently.`,
    });
  }

  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});

module.exports = {
  listCategories,
  getCategory,
  listAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
