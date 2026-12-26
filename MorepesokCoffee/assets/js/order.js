// MorepesokCoffee — Müşteri QR Masa Sipariş Ekranı Mantığı
(function () {
  'use strict';

  const App = window.MorepesokApp;
  const CART_KEY = 'morepesok_cart_v1';

  const state = {
    supabase: null,
    configured: false,
    tables: [1, 2, 3, 4, 5, 6],
    selectedTable: null,
    qrLocked: false,
    guestCount: 2,
    categories: [],
    items: [],
    activeCategory: 'all',
    search: '',
    cart: {}, // { itemId: quantity }
    note: '',
    submitting: false
  };

  // DOM
  const setupBanner = document.getElementById('setupBanner');
  const qrLockedBar = document.getElementById('qrLockedBar');
  const tableSelectorWrap = document.getElementById('tableSelectorWrap');
  const tablesGrid = document.getElementById('tablesGrid');
  const qrTableNumEl = document.getElementById('qrTableNum');
  const qrTableTitleEl = document.getElementById('qrTableTitle');
  const switchTableBtn = document.getElementById('switchTableBtn');
  const guestValEl = document.getElementById('guestVal');
  const guestDecBtn = document.getElementById('guestDec');
  const guestIncBtn = document.getElementById('guestInc');
  const catTabsEl = document.getElementById('catTabs');
  const searchInput = document.getElementById('orderSearch');
  const menuListEl = document.getElementById('orderMenuList');
  const cartItemsEl = document.getElementById('cartItems');
  const cartCountBadge = document.getElementById('cartCountBadge');
  const cartTableChip = document.getElementById('cartTableChip');
  const cartGuestChip = document.getElementById('cartGuestChip');
  const orderNoteEl = document.getElementById('orderNote');
  const subtotalEl = document.getElementById('subtotalVal');
  const totalEl = document.getElementById('totalVal');
  const submitBtn = document.getElementById('submitOrderBtn');
  const cartErrorEl = document.getElementById('cartError');
  const mobileCartBar = document.getElementById('mobileCartBar');
  const mobileCartSummary = document.getElementById('mobileCartSummary');
  const mobileCartTotal = document.getElementById('mobileCartTotal');
  const cartCardEl = document.getElementById('cartCard');
  const activeOrderBar = document.getElementById('activeOrderBar');

  function loadSavedCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        if (saved.cart && typeof saved.cart === 'object') state.cart = saved.cart;
        if (!state.selectedTable && saved.selectedTable >= 1 && saved.selectedTable <= 6) {
          state.selectedTable = Number(saved.selectedTable);
        }
        if (saved.guestCount >= 1 && saved.guestCount <= 20) state.guestCount = Number(saved.guestCount);
        if (typeof saved.note === 'string') {
          state.note = saved.note.slice(0, 500);
          orderNoteEl.value = state.note;
        }
      }
    } catch (_) {}
  }

  function persistCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify({
        cart: state.cart,
        selectedTable: state.selectedTable,
        guestCount: state.guestCount,
        note: state.note
      }));
    } catch (_) {}
  }

  function parseTableFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('masa') || params.get('table');
    if (!raw) return null;
    const num = parseInt(raw, 10);
    if (num >= 1 && num <= 6) return num;
    return null;
  }

  function checkActiveOrderBanner() {
    const active = App.getActiveOrder();
    if (!active || !activeOrderBar) return;
    activeOrderBar.innerHTML = `
      <a href="takip.html?kod=${encodeURIComponent(active.order_number)}&t=${encodeURIComponent(active.tracking_token)}" class="header-link">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
        <span class="hide-sm">Siparişim: </span>${App.escapeHtml(active.order_number)}
      </a>
    `;
  }

  function renderTables() {
    if (state.qrLocked && state.selectedTable) {
      qrLockedBar.style.display = 'flex';
      tableSelectorWrap.style.display = 'none';
      qrTableNumEl.textContent = String(state.selectedTable);
      qrTableTitleEl.textContent = 'Masa ' + state.selectedTable + ' Seçili (QR Kod)';
    } else {
      qrLockedBar.style.display = 'none';
      tableSelectorWrap.style.display = 'block';
      tablesGrid.innerHTML = state.tables.map(num => `
        <button type="button" class="table-btn ${state.selectedTable === num ? 'selected' : ''}" data-table="${num}" aria-pressed="${state.selectedTable === num}">
          <span class="t-num">${num}</span>
          <span class="t-label">Masa ${num}</span>
        </button>
      `).join('');
    }
    cartTableChip.textContent = state.selectedTable ? ('Masa ' + state.selectedTable) : 'Masa seçilmedi';
  }

  function renderGuests() {
    guestValEl.textContent = String(state.guestCount);
    cartGuestChip.textContent = state.guestCount + ' Kişi';
  }

  function renderTabs() {
    const tabs = [{ id: 'all', title: 'Tümü' }].concat(state.categories);
    catTabsEl.innerHTML = tabs.map(t => `
      <button type="button" class="cat-tab ${state.activeCategory === t.id ? 'active' : ''}" data-cat="${App.escapeHtml(t.id)}">
        ${App.escapeHtml(t.title)}
      </button>
    `).join('');
  }

  function renderMenu() {
    const q = App.normalizeTr(state.search.trim());
    const available = state.items.filter(i => i.is_available !== false);

    // Sepette olup satıştan kaldırılmış ürünleri temizle
    let cartChanged = false;
    Object.keys(state.cart).forEach(id => {
      if (!available.some(item => String(item.id) === String(id))) {
        delete state.cart[id];
        cartChanged = true;
      }
    });
    if (cartChanged) {
      persistCart();
      renderCart();
      App.showToast('Satıştan kaldırılan bir ürün sepetinizden çıkarıldı.');
    }

    const blocks = state.categories
      .filter(cat => state.activeCategory === 'all' || cat.id === state.activeCategory)
      .map(cat => {
        const list = available.filter(item => {
          if (item.category_id !== cat.id) return false;
          if (!q) return true;
          return App.normalizeTr(item.name).includes(q) ||
            App.normalizeTr(item.description || '').includes(q) ||
            App.normalizeTr(cat.title).includes(q);
        });
        return { cat, list };
      })
      .filter(b => b.list.length > 0);

    if (blocks.length === 0) {
      menuListEl.innerHTML = `<div class="cart-empty">Aradığınız kriterlere uygun ürün bulunamadı.</div>`;
      return;
    }

    menuListEl.innerHTML = blocks.map(({ cat, list }) => `
      <div class="cat-block">
        <h3 class="cat-heading">${App.escapeHtml(cat.title)} <span>${list.length} ürün</span></h3>
        <div class="products-grid">
          ${list.map(item => {
            const qty = state.cart[item.id] || 0;
            const initial = (item.name || 'M').trim().charAt(0).toUpperCase();
            return `
              <article class="prod-card ${qty > 0 ? 'in-cart' : ''}" data-item-id="${App.escapeHtml(item.id)}">
                <div class="prod-top">
                  <div class="prod-thumb">
                    ${item.image_url
                      ? `<img src="${App.escapeHtml(item.image_url)}" alt="${App.escapeHtml(item.name)}" loading="lazy" />`
                      : `<span>${App.escapeHtml(initial)}</span>`}
                  </div>
                  <div class="prod-info">
                    <div class="prod-name">
                      <span>${App.escapeHtml(item.name)}</span>
                      ${item.tag ? `<span class="prod-tag">${App.escapeHtml(item.tag)}</span>` : ''}
                    </div>
                    <p class="prod-desc">${App.escapeHtml(item.description || '')}</p>
                  </div>
                </div>
                <div class="prod-foot">
                  <span class="prod-price">${App.formatTRY(item.price)}</span>
                  ${qty > 0
                    ? `<div class="mini-qty">
                         <button type="button" data-dec="${App.escapeHtml(item.id)}" aria-label="Adet azalt">−</button>
                         <span>${qty}</span>
                         <button type="button" data-inc="${App.escapeHtml(item.id)}" aria-label="Adet artır">+</button>
                       </div>`
                    : `<button type="button" class="add-btn" data-inc="${App.escapeHtml(item.id)}">+ Ekle</button>`}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  function getCartEntries() {
    const map = new Map(state.items.map(i => [String(i.id), i]));
    const entries = [];
    Object.keys(state.cart).forEach(id => {
      const qty = Number(state.cart[id]) || 0;
      const item = map.get(String(id));
      if (qty > 0 && item && item.is_available !== false) {
        entries.push({ item, qty, lineTotal: Number(item.price) * qty });
      }
    });
    return entries;
  }

  function renderCart() {
    const entries = getCartEntries();
    const totalQty = entries.reduce((sum, e) => sum + e.qty, 0);
    const totalAmount = entries.reduce((sum, e) => sum + e.lineTotal, 0);

    cartCountBadge.textContent = totalQty + ' Ürün';
    subtotalEl.textContent = App.formatTRY(totalAmount);
    totalEl.textContent = App.formatTRY(totalAmount);

    if (entries.length === 0) {
      cartItemsEl.innerHTML = `<div class="cart-empty">Sepetiniz henüz boş.<br/>Menüden ürün ekleyerek siparişinizi oluşturabilirsiniz.</div>`;
    } else {
      cartItemsEl.innerHTML = entries.map(({ item, qty, lineTotal }) => `
        <div class="cart-line">
          <div class="cart-line-info">
            <strong>${App.escapeHtml(item.name)}</strong>
            <span>${App.formatTRY(item.price)} × ${qty} = <strong>${App.formatTRY(lineTotal)}</strong></span>
          </div>
          <div class="mini-qty">
            <button type="button" data-dec="${App.escapeHtml(item.id)}" aria-label="Adet azalt">−</button>
            <span>${qty}</span>
            <button type="button" data-inc="${App.escapeHtml(item.id)}" aria-label="Adet artır">+</button>
          </div>
        </div>
      `).join('');
    }

    mobileCartBar.classList.toggle('has-items', totalQty > 0);
    mobileCartSummary.textContent = totalQty + ' ürün' + (state.selectedTable ? ' • Masa ' + state.selectedTable : '');
    mobileCartTotal.textContent = App.formatTRY(totalAmount);

    submitBtn.disabled = state.submitting || totalQty === 0 || !state.selectedTable || !state.configured;
    if (!state.configured) {
      submitBtn.textContent = 'Supabase Bağlantısı Bekleniyor';
    } else if (state.submitting) {
      submitBtn.textContent = 'Siparişiniz Gönderiliyor...';
    } else {
      submitBtn.innerHTML = '<span>Siparişi Onayla</span><span>• ' + App.formatTRY(totalAmount) + '</span>';
    }
  }

  function changeQty(itemId, delta) {
    const current = state.cart[itemId] || 0;
    const next = Math.max(0, Math.min(50, current + delta));
    if (next === 0) {
      delete state.cart[itemId];
    } else {
      state.cart[itemId] = next;
    }
    cartErrorEl.classList.remove('visible');
    persistCart();
    renderMenu();
    renderCart();
  }

  async function loadMenuFromSupabase() {
    if (!state.supabase) return;
    const [catRes, itemRes] = await Promise.all([
      state.supabase.from('menu_categories').select('id, title, sort_order').eq('is_active', true).order('sort_order', { ascending: true }),
      state.supabase.from('menu_items').select('id, category_id, name, description, price, tag, image_url, is_available, sort_order').eq('is_available', true).order('sort_order', { ascending: true })
    ]);

    if (catRes.error || itemRes.error) {
      console.error('Menü yüklenemedi:', catRes.error || itemRes.error);
      App.showToast('Menü Supabase’den alınırken bir sorun oluştu.');
      return;
    }

    if (Array.isArray(catRes.data) && catRes.data.length > 0) {
      state.categories = catRes.data;
    }
    if (Array.isArray(itemRes.data)) {
      state.items = itemRes.data;
    }
    renderTabs();
    renderMenu();
    renderCart();
  }

  function subscribeMenuRealtime() {
    if (!state.supabase) return;
    state.supabase
      .channel('customer-order-menu-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, () => {
        loadMenuFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_categories' }, () => {
        loadMenuFromSupabase();
      })
      .subscribe();
  }

  async function submitOrder() {
    cartErrorEl.classList.remove('visible');

    if (!state.configured || !state.supabase) {
      cartErrorEl.textContent = 'Gerçek sipariş kaydı için Supabase URL ve anon anahtarınızı yapılandırın (KURULUM_VE_VERCEL_REHBERI.md).';
      cartErrorEl.classList.add('visible');
      return;
    }
    if (!state.selectedTable) {
      cartErrorEl.textContent = 'Lütfen önce bir masa seçin (Masa 1 – Masa 6).';
      cartErrorEl.classList.add('visible');
      tableSelectorWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const entries = getCartEntries();
    if (entries.length === 0) {
      cartErrorEl.textContent = 'Sepetiniz boş. Lütfen en az bir ürün ekleyin.';
      cartErrorEl.classList.add('visible');
      return;
    }

    // Ses iznini kullanıcı tıklamasında aç (takip ekranında bildirim sesi çalışsın)
    App.unlockAudio();

    state.submitting = true;
    renderCart();

    try {
      // GÜVENLİK: Yalnızca menu_item_id ve quantity gönderilir; fiyat ve toplam sunucuda hesaplanır!
      const payloadItems = entries.map(e => ({
        menu_item_id: e.item.id,
        quantity: e.qty
      }));

      const { data, error } = await state.supabase.rpc('create_cafe_order', {
        p_table_number: state.selectedTable,
        p_guest_count: state.guestCount,
        p_note: state.note.trim(),
        p_items: payloadItems
      });

      if (error) {
        throw new Error(error.message || 'Sipariş kaydedilemedi.');
      }
      if (!data || !data.order_number || !data.tracking_token) {
        throw new Error('Sipariş yanıtı eksik döndü.');
      }

      App.saveActiveOrder(data);
      // Sepeti temizle
      state.cart = {};
      state.note = '';
      try { localStorage.removeItem(CART_KEY); } catch (_) {}

      const nextUrl = 'takip.html?kod=' + encodeURIComponent(data.order_number) +
        '&t=' + encodeURIComponent(data.tracking_token);
      window.location.href = nextUrl;
    } catch (err) {
      console.error('Sipariş hatası:', err);
      cartErrorEl.textContent = err.message || 'Siparişiniz gönderilemedi. Lütfen tekrar deneyin.';
      cartErrorEl.classList.add('visible');
      App.showToast('Sipariş gönderilemedi.');
    } finally {
      state.submitting = false;
      renderCart();
    }
  }

  // Olay dinleyicileri
  tablesGrid.addEventListener('click', e => {
    const btn = e.target.closest('.table-btn');
    if (!btn) return;
    state.selectedTable = Number(btn.dataset.table);
    persistCart();
    renderTables();
    renderCart();
  });

  switchTableBtn.addEventListener('click', () => {
    state.qrLocked = false;
    renderTables();
  });

  guestDecBtn.addEventListener('click', () => {
    state.guestCount = Math.max(1, state.guestCount - 1);
    persistCart();
    renderGuests();
  });
  guestIncBtn.addEventListener('click', () => {
    state.guestCount = Math.min(20, state.guestCount + 1);
    persistCart();
    renderGuests();
  });

  catTabsEl.addEventListener('click', e => {
    const btn = e.target.closest('.cat-tab');
    if (!btn) return;
    state.activeCategory = btn.dataset.cat;
    renderTabs();
    renderMenu();
  });

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value;
    renderMenu();
  });

  menuListEl.addEventListener('click', e => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    if (inc) changeQty(inc.dataset.inc, 1);
    if (dec) changeQty(dec.dataset.dec, -1);
  });

  cartItemsEl.addEventListener('click', e => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    if (inc) changeQty(inc.dataset.inc, 1);
    if (dec) changeQty(dec.dataset.dec, -1);
  });

  orderNoteEl.addEventListener('input', () => {
    state.note = orderNoteEl.value.slice(0, 500);
    persistCart();
  });

  submitBtn.addEventListener('click', submitOrder);

  mobileCartBar.addEventListener('click', () => {
    cartCardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Başlatma
  async function init() {
    const qrTable = parseTableFromUrl();
    if (qrTable) {
      state.selectedTable = qrTable;
      state.qrLocked = true;
    }
    loadSavedCart();
    if (qrTable) {
      state.selectedTable = qrTable;
      state.qrLocked = true;
    }

    // Fallback menüyü hemen yükle (ekran boş kalmasın)
    state.categories = window.MOREPESOK_FALLBACK_CATEGORIES || [];
    state.items = window.MOREPESOK_FALLBACK_ITEMS || [];

    checkActiveOrderBanner();
    renderTables();
    renderGuests();
    renderTabs();
    renderMenu();
    renderCart();

    const sb = await App.getSupabase();
    state.supabase = sb.client;
    state.configured = sb.configured;

    if (!sb.configured) {
      setupBanner.classList.add('visible');
      renderCart();
      return;
    }

    // Aktif masaları Supabase'den güncelle
    const { data: tableRows } = await state.supabase
      .from('cafe_tables')
      .select('table_number')
      .eq('is_active', true)
      .order('table_number', { ascending: true });
    if (Array.isArray(tableRows) && tableRows.length > 0) {
      state.tables = tableRows.map(r => r.table_number);
      renderTables();
    }

    await loadMenuFromSupabase();
    subscribeMenuRealtime();
    renderCart();
  }

  init();
})();
