// Cliente do Supabase usado só no servidor.
// Se SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não estiverem definidos, exporta null
// e o app usa o banco SQLite local.
const { createClient } = require('@supabase/supabase-js');

// Aceita a URL copiada com "/rest/v1/" no final ou com espaços sobrando
const url = (process.env.SUPABASE_URL || '').trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const chave = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

const supabase = url && chave
  ? createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

const BUCKET = 'noticias';

// Lança o erro do Supabase, se houver, e devolve a resposta ({ data, count })
function ok(resposta) {
  if (resposta.error) throw new Error(`Supabase: ${resposta.error.message}`);
  return resposta;
}

module.exports = { supabase, BUCKET, ok };
