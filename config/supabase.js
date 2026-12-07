// Cliente do Supabase usado só no servidor.
// Se SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não estiverem definidos, exporta null
// e o app usa o banco SQLite local.
const { createClient } = require('@supabase/supabase-js');

const url = process.env.SUPABASE_URL;
const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;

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
