// Upload da imagem da notícia (salva em public/uploads)
const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');

const TIPOS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', 'public', 'uploads'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${TIPOS[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (TIPOS[file.mimetype]) return cb(null, true);
    cb(new Error('Envie uma imagem JPG, PNG, WEBP ou GIF.'));
  },
});

// Envolve o multer para transformar erros em mensagem no formulário
function uploadImagem(req, res, next) {
  upload.single('imagem')(req, res, (err) => {
    if (err) {
      req.erroUpload = err.code === 'LIMIT_FILE_SIZE' ? 'A imagem deve ter no máximo 5 MB.' : err.message;
    }
    next();
  });
}

module.exports = { uploadImagem };
