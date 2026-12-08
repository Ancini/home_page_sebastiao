// Guarda e apaga as imagens das notícias.
// Com Supabase: bucket "noticias" do Storage. Sem Supabase: pasta de uploads local.
const path = require('node:path');
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const { supabase, BUCKET, ok } = require('../config/supabase');
const { uploadsDir } = require('../config/paths');

const EXTENSOES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const MARCA_SUPABASE = `/storage/v1/object/public/${BUCKET}/`;

function nomeArquivo(mimetype) {
  return `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXTENSOES[mimetype]}`;
}

// Recebe o arquivo do multer (em memória) e devolve a URL pública
async function salvar(arquivo) {
  const nome = nomeArquivo(arquivo.mimetype);
  if (supabase) {
    ok(await supabase.storage.from(BUCKET).upload(nome, arquivo.buffer, { contentType: arquivo.mimetype }));
    return supabase.storage.from(BUCKET).getPublicUrl(nome).data.publicUrl;
  }
  await fs.writeFile(path.join(uploadsDir, nome), arquivo.buffer);
  return `/uploads/${nome}`;
}

// Apaga só imagens enviadas pelo painel (nunca as fixas de /img). Erros não interrompem.
async function apagar(url) {
  try {
    if (!url) return;
    if (supabase && url.includes(MARCA_SUPABASE)) {
      const nome = decodeURIComponent(url.split(MARCA_SUPABASE)[1]);
      await supabase.storage.from(BUCKET).remove([nome]);
    } else if (url.startsWith('/uploads/')) {
      await fs.rm(path.join(uploadsDir, path.basename(url)), { force: true });
    }
  } catch (e) {
    console.warn('Não foi possível apagar a imagem:', e.message);
  }
}

module.exports = { salvar, apagar, EXTENSOES };
