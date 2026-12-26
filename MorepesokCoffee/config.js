// Yerel geliştirme/önizleme yapılandırması.
// Boş bırakıldığında site mevcut yerleşik menü ile çalışır; Vercel'de /api/config üzerinden
// Environment Variables (SUPABASE_URL, SUPABASE_ANON_KEY) otomatik okunur.
// Yalnızca herkese açık ANON key girin; service_role anahtarını ASLA eklemeyin!
window.MOREPESOK_CONFIG = window.MOREPESOK_CONFIG || {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: ''
};
