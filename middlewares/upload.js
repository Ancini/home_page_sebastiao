// Recebe a imagem da notícia em memória; quem grava é services/imagens.js
const multer = require('multer');
const { EXTENSOES } = require('../services/imagens');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (EXTENSOES[file.mimetype]) return cb(null, true);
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
