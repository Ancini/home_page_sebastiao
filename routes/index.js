// Rotas: ligam cada URL ao método do controller correspondente
const express = require('express');
const home = require('../controllers/homeController');
const noticias = require('../controllers/noticiaController');
const auth = require('../controllers/authController');
const admin = require('../controllers/adminNoticiaController');
const { exigirAdmin } = require('../middlewares/auth');
const { verificarCsrf } = require('../middlewares/csrf');
const { uploadImagem } = require('../middlewares/upload');

const router = express.Router();
const urlencoded = express.urlencoded({ extended: false });

// Público
router.get('/', home.index);
router.get('/noticias', noticias.index);
router.get('/noticias/:id', noticias.show);

// Login do administrador
router.get('/admin/login', auth.formLogin);
router.post('/admin/login', urlencoded, verificarCsrf, auth.login);
router.post('/admin/logout', urlencoded, verificarCsrf, auth.logout);

// Painel (exige login)
router.get('/admin', exigirAdmin, admin.index);
router.get('/admin/noticias/nova', exigirAdmin, admin.novo);
router.post('/admin/noticias', exigirAdmin, uploadImagem, verificarCsrf, admin.criar);
router.get('/admin/noticias/:id/editar', exigirAdmin, admin.editar);
router.post('/admin/noticias/:id', exigirAdmin, uploadImagem, verificarCsrf, admin.atualizar);
router.post('/admin/noticias/:id/excluir', exigirAdmin, urlencoded, verificarCsrf, admin.excluir);

module.exports = router;
