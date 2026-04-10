const Joi      = require('joi');
const Category = require('../models/Category');

const schema = Joi.object({
  name:        Joi.string().trim().max(255).required(),
  description: Joi.string().allow('', null).optional(),
});

// ── UC14: List ─────────────────────────────────────────────────────────────────

async function listCategories(req, res) {
  const categories = await Category.findAll();
  return res.json({ success: true, data: categories });
}

// ── UC14: Get by id ────────────────────────────────────────────────────────────

async function getCategory(req, res) {
  const cat = await Category.findById(parseInt(req.params.id, 10));
  if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });
  return res.json({ success: true, data: cat });
}

// ── UC14: Create (admin) ───────────────────────────────────────────────────────

async function createCategory(req, res) {
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const existing = await Category.findByName(value.name);
  if (existing) return res.status(409).json({ success: false, message: 'Category name already exists' });

  const id  = await Category.create(value);
  const cat = await Category.findById(id);
  return res.status(201).json({ success: true, data: cat });
}

// ── UC14: Update (admin) ───────────────────────────────────────────────────────

async function updateCategory(req, res) {
  const id = parseInt(req.params.id, 10);
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const existing = await Category.findById(id);
  if (!existing) return res.status(404).json({ success: false, message: 'Category not found' });

  const dup = await Category.findByName(value.name);
  if (dup && dup.id !== id) return res.status(409).json({ success: false, message: 'Category name already exists' });

  await Category.update(id, value);
  return res.json({ success: true, data: await Category.findById(id) });
}

// ── UC14: Delete (admin) ───────────────────────────────────────────────────────

async function deleteCategory(req, res) {
  const id = parseInt(req.params.id, 10);
  const cat = await Category.findById(id);
  if (!cat) return res.status(404).json({ success: false, message: 'Category not found' });

  const used = await Category.isUsedByPatents(id);
  if (used) return res.status(409).json({ success: false, message: 'Category is in use by existing patents' });

  await Category.delete(id);
  return res.json({ success: true, message: 'Category deleted' });
}

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
