const Joi      = require('joi');
const path     = require('path');
const fs       = require('fs');
const PDFDocument = require('pdfkit');
const Patent   = require('../models/Patent');
const AuditLog = require('../models/AuditLog');
const pool     = require('../config/db');

// ── Validation schemas ─────────────────────────────────────────────────────────

const authorEntry = Joi.object({
  author_id:          Joi.number().integer().positive().required(),
  contribution_order: Joi.number().integer().min(1).default(1),
});

const createSchema = Joi.object({
  patent_code:  Joi.string().trim().max(100).required(),
  title:        Joi.string().trim().max(500).required(),
  year:         Joi.number().integer().min(1900).max(new Date().getFullYear() + 1).required(),
  category_id:  Joi.number().integer().positive().required(),
  description:  Joi.string().allow('', null).optional(),
  filing_date:  Joi.date().iso().allow(null).optional(),
  grant_date:   Joi.date().iso().allow(null).optional(),
  status:       Joi.string().valid('pending', 'granted', 'rejected', 'expired').default('pending'),
  authors:      Joi.array().items(authorEntry).optional(),
});

const updateSchema = createSchema.fork(
  ['patent_code', 'title', 'year', 'category_id'],
  f => f.optional()
);

const searchSchema = Joi.object({
  q:           Joi.string().allow('').optional(),
  author:      Joi.string().allow('').optional(),
  category_id: Joi.number().integer().positive().optional(),
  year_from:   Joi.number().integer().min(1900).optional(),
  year_to:     Joi.number().integer().max(new Date().getFullYear() + 1).optional(),
  status:      Joi.string().valid('pending', 'granted', 'rejected', 'expired').optional(),
  sort:        Joi.string().valid('year_desc', 'year_asc', 'title_asc', 'title_desc', 'created_desc', 'created_asc').optional(),
  page:        Joi.number().integer().min(1).default(1),
  limit:       Joi.number().integer().min(1).max(100).default(20),
});

// ── UC08/UC09: Search ──────────────────────────────────────────────────────────

async function searchPatents(req, res) {
  const { error, value } = searchSchema.validate(req.query, { convert: true });
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const { patents, total } = await Patent.search(value);
  const totalPages = Math.ceil(total / value.limit);

  return res.json({
    success: true,
    data: { patents, pagination: { page: value.page, limit: value.limit, total, totalPages } },
  });
}

// ── UC04: Create patent ────────────────────────────────────────────────────────

async function createPatent(req, res) {
  const { error, value } = createSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  // Check unique patent code
  const existing = await Patent.findByCode(value.patent_code);
  if (existing) return res.status(409).json({ success: false, message: 'Patent code already exists' });

  const id = await Patent.create({ ...value, created_by: req.user.id });

  if (value.authors && value.authors.length) {
    await Patent.syncAuthors(id, value.authors);
  }

  const patent = await Patent.findByIdWithDetails(id);

  await AuditLog.log({
    userId: req.user.id, action: 'CREATE', resourceType: 'patent', resourceId: id,
    newData: patent, ipAddress: req.ip, userAgent: req.headers['user-agent'],
  });

  return res.status(201).json({ success: true, data: patent });
}

// ── UC05: Get patent detail ────────────────────────────────────────────────────

async function getPatent(req, res) {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ success: false, message: 'Invalid id' });

  const patent = await Patent.findByIdWithDetails(id);
  if (!patent) return res.status(404).json({ success: false, message: 'Patent not found' });

  return res.json({ success: true, data: patent });
}

// ── List patents (no search, simple pagination) ────────────────────────────────

async function listPatents(req, res) {
  const { error, value } = searchSchema.validate(req.query, { convert: true });
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const { patents, total } = await Patent.search(value);
  const totalPages = Math.ceil(total / value.limit);
  return res.json({
    success: true,
    data: { patents, pagination: { page: value.page, limit: value.limit, total, totalPages } },
  });
}

// ── UC06: Update patent ────────────────────────────────────────────────────────

async function updatePatent(req, res) {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ success: false, message: 'Invalid id' });

  const { error, value } = updateSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const existing = await Patent.findByIdWithDetails(id);
  if (!existing) return res.status(404).json({ success: false, message: 'Patent not found' });

  // Check code uniqueness if changing code
  if (value.patent_code && value.patent_code !== existing.patent_code) {
    const dup = await Patent.findByCode(value.patent_code);
    if (dup) return res.status(409).json({ success: false, message: 'Patent code already exists' });
  }

  await Patent.update(id, value, req.user.id);

  if (value.authors !== undefined) {
    await Patent.syncAuthors(id, value.authors);
  }

  const updated = await Patent.findByIdWithDetails(id);

  await AuditLog.log({
    userId: req.user.id, action: 'UPDATE', resourceType: 'patent', resourceId: id,
    oldData: existing, newData: updated,
    ipAddress: req.ip, userAgent: req.headers['user-agent'],
  });

  return res.json({ success: true, data: updated });
}

// ── UC07: Soft delete patent (admin only) ─────────────────────────────────────

async function deletePatent(req, res) {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ success: false, message: 'Invalid id' });

  const patent = await Patent.findById(id);
  if (!patent) return res.status(404).json({ success: false, message: 'Patent not found' });

  await Patent.softDelete(id, req.user.id);

  await AuditLog.log({
    userId: req.user.id, action: 'DELETE', resourceType: 'patent', resourceId: id,
    oldData: patent, ipAddress: req.ip, userAgent: req.headers['user-agent'],
  });

  return res.json({ success: true, message: 'Patent deleted' });
}

// ── UC12: Upload image ─────────────────────────────────────────────────────────

async function uploadImage(req, res) {
  const patentId = parseInt(req.params.id, 10);
  const patent   = await Patent.findById(patentId);
  if (!patent) return res.status(404).json({ success: false, message: 'Patent not found' });

  const files = req.processedFiles || (req.processedFile ? [req.processedFile] : []);
  if (!files.length) return res.status(400).json({ success: false, message: 'No image uploaded' });

  const isPrimary = req.body.is_primary === 'true' || req.body.is_primary === true;

  // Unset existing primary if setting new one
  if (isPrimary) {
    await pool.execute('UPDATE patent_images SET is_primary = 0 WHERE patent_id = ?', [patentId]);
  }

  const inserted = [];
  for (const [i, f] of files.entries()) {
    const primary = isPrimary && i === 0 ? 1 : 0;
    const [result] = await pool.execute(
      `INSERT INTO patent_images (patent_id, filename, original_filename, file_path, file_size, mime_type, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [patentId, f.filename, f.originalFilename, f.filePath, f.fileSize, f.mimeType, primary]
    );
    inserted.push({ id: result.insertId, ...f, is_primary: primary });
  }

  return res.status(201).json({ success: true, data: inserted });
}

// ── UC12: Delete image ─────────────────────────────────────────────────────────

async function deleteImage(req, res) {
  const patentId = parseInt(req.params.id, 10);
  const imageId  = parseInt(req.params.imageId, 10);

  const [rows] = await pool.execute(
    'SELECT * FROM patent_images WHERE id = ? AND patent_id = ? AND deleted_at IS NULL LIMIT 1',
    [imageId, patentId]
  );
  if (!rows.length) return res.status(404).json({ success: false, message: 'Image not found' });

  const img     = rows[0];
  const absPath = path.join(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads', img.file_path);

  // Soft-delete record
  await pool.execute('UPDATE patent_images SET deleted_at = NOW() WHERE id = ?', [imageId]);

  // Delete physical file (best-effort)
  try { if (fs.existsSync(absPath)) fs.unlinkSync(absPath); } catch { /* ignore */ }

  return res.json({ success: true, message: 'Image deleted' });
}

// ── UC10: Export PDF ───────────────────────────────────────────────────────────

async function exportSinglePDF(req, res) {
  const id      = parseInt(req.params.id, 10);
  const patent  = await Patent.findByIdWithDetails(id);
  if (!patent) return res.status(404).json({ success: false, message: 'Patent not found' });

  const doc = buildPDFDoc();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="patent_${patent.patent_code}.pdf"`);
  doc.pipe(res);

  writeSinglePatentPDF(doc, patent);
  doc.end();
}

async function exportListPDF(req, res) {
  const { error, value } = searchSchema.validate(req.query, { convert: true });
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  value.limit = 200; // cap at 200 for PDF
  const { patents } = await Patent.search(value);

  const doc = buildPDFDoc();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="patents_list.pdf"');
  doc.pipe(res);

  // Title
  doc.fontSize(16).text('DANH SÁCH BẰNG SÁNG CHẾ', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).text(`Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}   |   Tổng số: ${patents.length}`, { align: 'center' });
  doc.moveDown(1);

  if (!patents.length) {
    doc.fontSize(11).text('Không có kết quả.', { align: 'center' });
  } else {
    patents.forEach((p, i) => {
      doc.fontSize(11).fillColor('#000')
        .text(`${i + 1}. [${p.patent_code}] ${p.title}`, { continued: false });
      doc.fontSize(9).fillColor('#444')
        .text(`   Năm: ${p.year}  |  Lĩnh vực: ${p.category_name || '-'}  |  Trạng thái: ${p.status}  |  Tác giả: ${p.primary_author || '-'}`);
      doc.moveDown(0.4);
    });
  }

  doc.end();
}

// ── PDF helpers ────────────────────────────────────────────────────────────────

function buildPDFDoc() {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Try to load Vietnamese-capable font from fonts/ directory
  const fontPath = path.join(__dirname, '../../fonts', 'Roboto-Regular.ttf');
  if (fs.existsSync(fontPath)) {
    doc.registerFont('VN', fontPath).font('VN');
  }
  // Falls back to built-in Helvetica — Vietnamese chars may appear as '?'
  // Drop a Roboto-Regular.ttf into backend/fonts/ for proper Vietnamese support.

  return doc;
}

function writeSinglePatentPDF(doc, p) {
  doc.fontSize(16).text('THÔNG TIN BẰNG SÁNG CHẾ', { align: 'center' });
  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.5);

  const row = (label, value) => {
    doc.fontSize(10).fillColor('#555').text(`${label}:`, { continued: true, width: 150 });
    doc.fillColor('#000').text(` ${value || '-'}`);
    doc.moveDown(0.3);
  };

  row('Mã số bằng', p.patent_code);
  row('Tiêu đề', p.title);
  row('Năm', p.year);
  row('Lĩnh vực', p.category_name);
  row('Trạng thái', p.status);
  row('Ngày nộp đơn', p.filing_date ? new Date(p.filing_date).toLocaleDateString('vi-VN') : null);
  row('Ngày cấp bằng', p.grant_date ? new Date(p.grant_date).toLocaleDateString('vi-VN') : null);

  if (p.authors && p.authors.length) {
    row('Tác giả', p.authors.map(a => `${a.full_name}${a.organization ? ` (${a.organization})` : ''}`).join('; '));
  }

  if (p.description) {
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor('#555').text('Mô tả:');
    doc.fontSize(10).fillColor('#000').text(p.description, { align: 'justify' });
  }
}

module.exports = {
  searchPatents, listPatents, createPatent, getPatent, updatePatent, deletePatent,
  uploadImage, deleteImage, exportSinglePDF, exportListPDF,
};
