// MorepesokCoffee — Supabase İstemci, Yapılandırma Yükleyici ve Bildirim Sesi Motoru
(function (global) {
  'use strict';

  const SOUND_KEY = 'morepesok_customer_sound_enabled';
  const ACTIVE_ORDER_KEY = 'morepesok_active_order';

  let clientPromise = null;
  let audioCtx = null;

  function formatTRY(value) {
    const num = Number(value) || 0;
    const formatted = num % 1 === 0
      ? num.toLocaleString('tr-TR', { maximumFractionDigits: 0 })
      : num.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return formatted + ' ₺';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeTr(text) {
    return String(text || '')
      .toLocaleLowerCase('tr-TR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ı/g, 'i');
  }

  function showToast(msg, duration = 3000) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), duration);
  }

  // Yapılandırmayı yükle: önce Vercel /api/config, yoksa window.MOREPESOK_CONFIG
  async function loadConfig() {
    const local = global.MOREPESOK_CONFIG || {};
    let url = (local.SUPABASE_URL || '').trim();
    let anonKey = (local.SUPABASE_ANON_KEY || '').trim();

    if ((!url || !anonKey) && /^https?:$/.test(global.location.protocol)) {
      try {
        const res = await fetch('/api/config', { cache: 'no-store' });
        if (res.ok) {
          const remote = await res.json();
          if (remote.supabaseUrl && remote.supabaseAnonKey) {
            url = String(remote.supabaseUrl).trim();
            anonKey = String(remote.supabaseAnonKey).trim();
          }
        }
      } catch (_) {
        // Yerel dosya veya /api/config olmayan statik sunucuda sessizce geç
      }
    }

    return { url, anonKey, configured: Boolean(url && anonKey && !url.includes('YOUR_')) };
  }

  function getSupabase() {
    if (clientPromise) return clientPromise;
    clientPromise = (async () => {
      const cfg = await loadConfig();
      if (!cfg.configured) return { client: null, configured: false, config: cfg };
      if (!global.supabase || typeof global.supabase.createClient !== 'function') {
        return { client: null, configured: false, error: 'Supabase SDK yüklenemedi.', config: cfg };
      }
      const client = global.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
        realtime: { params: { eventsPerSecond: 10 } }
      });
      return { client, configured: true, config: cfg };
    })();
    return clientPromise;
  }

  // Aktif sipariş kaydı (sayfa yenilendiğinde takip korunur)
  function saveActiveOrder(order) {
    try {
      if (!order || !order.order_number || !order.tracking_token) return;
      localStorage.setItem(ACTIVE_ORDER_KEY, JSON.stringify({
        order_number: order.order_number,
        tracking_token: order.tracking_token,
        table_number: order.table_number,
        saved_at: Date.now()
      }));
    } catch (_) {}
  }

  function getActiveOrder() {
    try {
      const raw = localStorage.getItem(ACTIVE_ORDER_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed.order_number || !parsed.tracking_token) return null;
      // 24 saatten eski kayıtları yok say
      if (parsed.saved_at && Date.now() - parsed.saved_at > 24 * 60 * 60 * 1000) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearActiveOrder() {
    try { localStorage.removeItem(ACTIVE_ORDER_KEY); } catch (_) {}
  }

  // Web Audio API Bildirim Sesi Motoru (tarayıcı autoplay kısıtlamalarına uyumlu)
  function isSoundEnabled() {
    try {
      const v = localStorage.getItem(SOUND_KEY);
      return v === null ? true : v === 'true';
    } catch (_) {
      return true;
    }
  }

  function setSoundEnabled(enabled) {
    try { localStorage.setItem(SOUND_KEY, String(Boolean(enabled))); } catch (_) {}
  }

  function unlockAudio() {
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return false;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function playStatusChime(status) {
    if (!isSoundEnabled()) return false;
    try {
      if (!unlockAudio() || !audioCtx) return false;
      if (audioCtx.state === 'suspended') return false;

      const now = audioCtx.currentTime;
      const patterns = {
        alindi: [523.25, 659.25],             // C5 -> E5 (yumuşak onay)
        hazirlaniyor: [587.33, 739.99],       // D5 -> F#5
        hazirlandi: [523.25, 659.25, 783.99, 1046.5], // C5 -> E5 -> G5 -> C6 (mutlu zil!)
        tamamlandi: [659.25, 523.25],
        iptal: [392.0, 311.13]
      };
      const notes = patterns[status] || [523.25, 659.25];

      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = status === 'hazirlandi' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.14 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.36);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.38);
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  // İlk kullanıcı etkileşiminde ses bağlamını otomatik hazırla
  ['click', 'touchstart', 'keydown'].forEach(ev => {
    global.addEventListener(ev, unlockAudio, { once: true, passive: true });
  });

  global.MorepesokApp = {
    formatTRY,
    escapeHtml,
    normalizeTr,
    showToast,
    getSupabase,
    saveActiveOrder,
    getActiveOrder,
    clearActiveOrder,
    isSoundEnabled,
    setSoundEnabled,
    unlockAudio,
    playStatusChime
  };
})(window);
