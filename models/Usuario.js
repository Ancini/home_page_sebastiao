// Model de usuários: usa o Supabase quando configurado, senão o SQLite local.
const { supabase } = require('../config/supabase');

module.exports = supabase ? require('./supabase/Usuario') : require('./sqlite/Usuario');
