// Model de notícias: usa o Supabase quando configurado, senão o SQLite local.
// Os dois têm os mesmos métodos; os controllers sempre usam "await".
const { supabase } = require('../config/supabase');

module.exports = supabase ? require('./supabase/Noticia') : require('./sqlite/Noticia');
