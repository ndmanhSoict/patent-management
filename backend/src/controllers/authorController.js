const Joi    = require('joi');
const Author = require('../models/Author');

const schema = Joi.object({
  full_name:    Joi.string().trim().max(255).required(),
  email:        Joi.string().email().max(255).allow('', null).optional(),
  organization: Joi.string().trim().max(500).allow('', null).optional(),
});

const listSchema = Joi.object({
  page:   Joi.number().integer().min(1).default(1),
  limit:  Joi.number().integer().min(1).max(200).default(50),
  search: Joi.string().allow('').optional(),
});

// ── UC13: List ─────────────────────────────────────────────────────────────────

async function listAuthors(req, res) {
  const { error, value } = listSchema.validate(req.query, { convert: true });
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const { authors, total } = await Author.findAll(value);
  const totalPages = Math.ceil(total / value.limit);
  return res.json({
    success: true,
    data: { authors, pagination: { page: value.page, limit: value.limit, total, totalPages } },
  });
}

// ── UC13: Get by id ────────────────────────────────────────────────────────────

async function getAuthor(req, res) {
  const author = await Author.findById(parseInt(req.params.id, 10));
  if (!author) return res.status(404).json({ success: false, message: 'Author not found' });
  return res.json({ success: true, data: author });
}

// ── UC13: Create ───────────────────────────────────────────────────────────────

async function createAuthor(req, res) {
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const id     = await Author.create(value);
  const author = await Author.findById(id);
  return res.status(201).json({ success: true, data: author });
}

// ── UC13: Update ───────────────────────────────────────────────────────────────

async function updateAuthor(req, res) {
  const id = parseInt(req.params.id, 10);
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const existing = await Author.findById(id);
  if (!existing) return res.status(404).json({ success: false, message: 'Author not found' });

  await Author.update(id, value);
  return res.json({ success: true, data: await Author.findById(id) });
}

// ── UC13: Soft-delete ─────────────────────────────────────────────────────────

async function deleteAuthor(req, res) {
  const id = parseInt(req.params.id, 10);
  const author = await Author.findById(id);
  if (!author) return res.status(404).json({ success: false, message: 'Author not found' });

  const linked = await Author.isLinkedToPatents(id);
  if (linked) {
    return res.status(409).json({
      success: false,
      message: 'Author is linked to existing patents. Remove those links first.',
    });
  }

  await Author.softDelete(id);
  return res.json({ success: true, message: 'Author deleted' });
}

// ── UC13: Get patents by author ───────────────────────────────────────────────

async function getAuthorPatents(req, res) {
  const id = parseInt(req.params.id, 10);
  const author = await Author.findById(id);
  if (!author) return res.status(404).json({ success: false, message: 'Author not found' });

  const Patent = require('../models/Patent');
  const { patents } = await Patent.search({ author: author.full_name, limit: 100, page: 1 });
  return res.json({ success: true, data: { author, patents } });
}

module.exports = { listAuthors, getAuthor, createAuthor, updateAuthor, deleteAuthor, getAuthorPatents };
