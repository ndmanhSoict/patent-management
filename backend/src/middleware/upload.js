const multer = require('multer');
const sharp  = require('sharp');
const path   = require('path');
const fs     = require('fs');
const crypto = require('crypto');

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE      = parseInt(process.env.MAX_FILE_SIZE || '5242880', 10); // 5 MB
const MAX_PX        = parseInt(process.env.IMAGE_MAX_PX  || '1200',    10);
const UPLOAD_ROOT   = path.join(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads');

// Memory storage — sharp processes buffer before writing to disk
const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: MAX_SIZE },
  fileFilter(req, file, cb) {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(Object.assign(new Error('Only JPEG, PNG, WebP and GIF images are allowed'), { status: 400 }));
  },
});

/**
 * Middleware that resizes the uploaded image (if needed) and writes it to disk.
 * Attaches `req.processedFile = { filename, filePath, fileSize, mimeType }`.
 */
async function processImage(req, res, next) {
  if (!req.file) return next();

  try {
    const patentId = req.params.id || 'misc';
    const dir      = path.join(UPLOAD_ROOT, 'patents', String(patentId));
    fs.mkdirSync(dir, { recursive: true });

    const ext      = req.file.mimetype === 'image/png' ? '.png'
                   : req.file.mimetype === 'image/gif' ? '.gif'
                   : req.file.mimetype === 'image/webp' ? '.webp'
                   : '.jpg';
    const filename = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
    const fullPath = path.join(dir, filename);

    let pipeline = sharp(req.file.buffer).rotate(); // auto-rotate by EXIF
    const meta   = await sharp(req.file.buffer).metadata();

    if (meta.width > MAX_PX || meta.height > MAX_PX) {
      pipeline = pipeline.resize(MAX_PX, MAX_PX, { fit: 'inside', withoutEnlargement: true });
    }

    const output = await pipeline.toBuffer({ resolveWithObject: true });
    fs.writeFileSync(fullPath, output.data);

    req.processedFile = {
      filename,
      originalFilename: req.file.originalname,
      filePath:  path.join('patents', String(patentId), filename).replace(/\\/g, '/'),
      fileSize:  output.info.size,
      mimeType:  req.file.mimetype,
    };
    next();
  } catch (err) {
    next(err);
  }
}

// Exported combinations
const uploadSingle = (fieldName = 'image') => [
  multerUpload.single(fieldName),
  processImage,
];

const uploadMultiple = (fieldName = 'images', maxCount = 10) => [
  multerUpload.array(fieldName, maxCount),
  async (req, res, next) => {
    if (!req.files || !req.files.length) return next();
    req.processedFiles = [];
    for (const file of req.files) {
      req.file = file; // processImage reads req.file
      await new Promise((resolve, reject) => {
        processImage(req, res, (err) => err ? reject(err) : resolve());
      });
      req.processedFiles.push(req.processedFile);
    }
    next();
  },
];

module.exports = { uploadSingle, uploadMultiple };
