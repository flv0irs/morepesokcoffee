// MorepesokCoffee — Gerçek Zamanlı Müşteri Sipariş Takip Ekranı
(function () {
  'use strict';

  const App = window.MorepesokApp;

  const STATUS_META = {
    yeni: {
      step: 1,
      title: 'Siparişiniz Alındı.',
      desc: 'Siparişiniz baristamıza iletildi, en kısa sürede onaylanacak.',
      css: 's-yeni'
    },
    alindi: {
      step: 1,
      title: 'Siparişiniz Alındı.',
      desc: 'Siparişiniz onaylandı ve sıraya alındı.',
      css: 's-alindi'
    },
    hazirlaniyor: {
      step: 2,
      title: 'Siparişiniz Hazırlanıyor.',
      desc: 'Kahveniz ve seçimleriniz sizin için özenle hazırlanıyor.',
      css: 's-hazirlaniyor'
    },
    hazirlandi: {
      step: 3,
      title: 'Siparişiniz Hazırlandı.',
      desc: 'Siparişiniz hazır! Birazdan masanıza servis edilecektir.',
      css: 's-hazirlandi'
    },
    tamamlandi: {
      step: 4,
      title: 'Siparişiniz Tamamlandı.',
      desc: 'Afiyet olsun! MorepesokCoffee’yi tercih ettiğiniz için teşekkür ederiz.',
      css: 's-tamamlandi'
    },
    iptal: {
      step: 0,
      title: 'Siparişiniz İptal Edildi.',
      desc: 'Bir sorun olduğunu düşünüyorsanız lütfen personelimizle iletişime geçin.',
      css: 's-iptal'
    }
  };

  const TRACK_STEPS = [
    { num: 1, label: 'Siparişiniz Alındı' },
    { num: 2, label: 'Siparişiniz Hazırlanıyor' },
    { num: 3, label: 'Siparişiniz Hazırlandı' },
    { num: 4, label: 'Siparişiniz Tamamlandı' }
  ];

  const mainEl = document.getElementById('trackingMain');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const setupBanner = document.getElementById('setupBanner');

  let supabaseClient = null;
  let currentOrderNumber = null;
  let currentToken = null;
  let lastStatus = null;
  let lastOrder = null;
  let pollTimer = null;
  let broadcastChannel = null;

  function updateSoundButton() {
    const enabled = App.isSoundEnabled();
    soundToggleBtn.classList.toggle('active', enabled);
    soundToggleBtn.setAttribute('aria-pressed', String(enabled));
    soundToggleBtn.innerHTML = enabled
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span class="hide-xs">Ses Açık</span>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg><span class="hide-xs">Ses Kapalı</span>`;
  }

  soundToggleBtn.addEventListener('click', () => {
    const next = !App.isSoundEnabled();
    App.setSoundEnabled(next);
    updateSoundButton();
    if (next) {
      App.unlockAudio();
      App.playStatusChime('alindi');
      App.showToast('Sipariş bildirim sesleri açıldı.');
    } else {
      App.showToast('Sipariş bildirim sesleri kapatıldı.');
    }
  });

  function formatTimeTr(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function renderOrder(order) {
    const meta = STATUS_META[order.status] || STATUS_META.yeni;
    const isFinished = order.status === 'tamamlandi' || order.status === 'iptal';
    const items = Array.isArray(order.items) ? order.items : [];

    const stepsHtml = order.status === 'iptal' ? '' : `
      <div class="track-steps" aria-label="Sipariş Aşamaları">
        ${TRACK_STEPS.map(st => {
          const isDone = st.num < meta.step || (meta.step === 4 && st.num === 4);
          const isCurrent = st.num === meta.step && meta.step !== 4;
          const cls = isDone ? 'done' : (isCurrent ? 'current' : '');
          return `
            <div class="t-step ${cls}">
              <div class="t-step-icon">${isDone ? '✓' : st.num}</div>
              <strong>${App.escapeHtml(st.label)}</strong>
            </div>
          `;
        }).join('')}
      </div>
    `;

    mainEl.innerHTML = `
      <article class="track-card">
        <div class="track-top">
          <div>
            <span class="eyebrow">Sipariş Numarası</span>
            <div class="order-code">${App.escapeHtml(order.order_number)}</div>
          </div>
          <span class="live-pill" style="${isFinished ? 'background:var(--beige);color:var(--walnut);' : ''}">
            ${isFinished ? '' : '<span class="live-dot"></span>'}
            ${isFinished ? 'Sonuçlandı' : 'Canlı Takip'}
          </span>
        </div>

        <div class="status-banner ${meta.css}">
          <h2>${App.escapeHtml(meta.title)}</h2>
          <p>${App.escapeHtml(meta.desc)} ${order.updated_at ? '• Son güncelleme: ' + formatTimeTr(order.updated_at) : ''}</p>
        </div>

        ${stepsHtml}

        <div class="track-meta-grid">
          <div class="meta-box">
            <span>Masa</span>
            <strong>Masa ${App.escapeHtml(order.table_number)}</strong>
          </div>
          <div class="meta-box">
            <span>Kişi Sayısı</span>
            <strong>${App.escapeHtml(order.guest_count)} Kişi</strong>
          </div>
          <div class="meta-box">
            <span>Sipariş Saati</span>
            <strong>${formatTimeTr(order.created_at) || '—'}</strong>
          </div>
        </div>

        ${order.note ? `<div class="track-note"><strong>Sipariş Notunuz:</strong> ${App.escapeHtml(order.note)}</div>` : ''}

        <div class="track-items-list">
          ${items.map(it => `
            <div class="track-item-row">
              <div><span class="qty">${App.escapeHtml(it.quantity)}×</span> ${App.escapeHtml(it.item_name)}</div>
              <strong>${App.formatTRY(it.line_total)}</strong>
            </div>
          `).join('')}
        </div>

        <div class="track-total-bar">
          <span>Toplam Tutar</span>
          <span>${App.formatTRY(order.total_amount)}</span>
        </div>

        ${(order.status === 'yeni' || order.status === 'alindi') ? `
          <div class="cancel-section" id="cancelSection">
            <div class="cancel-row" id="cancelPromptRow">
              <span class="cancel-hint">Siparişiniz hazırlanmaya başlamadan önce iptal edebilirsiniz.</span>
              <button type="button" class="btn btn-danger-outline" id="openCancelBtn">Siparişi İptal Et</button>
            </div>
            <div class="cancel-confirm-box" id="cancelConfirmBox" role="alertdialog" aria-label="Sipariş iptal onayı">
              <p><strong>${App.escapeHtml(order.order_number)}</strong> numaralı siparişinizi iptal etmek istediğinize emin misiniz?</p>
              <div class="cancel-confirm-actions">
                <button type="button" class="btn btn-secondary" id="abortCancelBtn">Vazgeç</button>
                <button type="button" class="btn btn-danger" id="confirmCancelBtn">Evet, İptal Et</button>
              </div>
            </div>
            <div class="cart-error" id="cancelError" role="alert"></div>
          </div>
        ` : ''}

        <div class="track-actions">
          <a href="siparis.html?masa=${encodeURIComponent(order.table_number)}" class="btn btn-primary">Yeni Sipariş Ver</a>
          <a href="index.html" class="btn btn-secondary">Anasayfaya Dön</a>
        </div>

        ${order.status === 'tamamlandi' ? buildReviewSectionHtml(order) : ''}
      </article>
    `;

    bindCancelHandlers();
    bindReviewHandlers();
  }

  function buildReviewStarsStatic(rating) {
    const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    let s = '';
    for (let i = 1; i <= 5; i++) {
      s += i <= r ? '<span>★</span>' : '<span class="empty">★</span>';
    }
    return s;
  }

  function buildReviewSectionHtml(order) {
    if (order.review && order.review.rating) {
      return `
        <div class="review-done-box" aria-live="polite">
          <strong>Teşekkürler, değerlendirmeniz alındı!</strong>
          <div class="review-stars-static" aria-label="${App.escapeHtml(order.review.rating)} yıldız">${buildReviewStarsStatic(order.review.rating)}</div>
          ${order.review.comment
            ? `<p style="font-size:0.9rem;color:var(--espresso-soft);overflow-wrap:break-word;">${App.escapeHtml(order.review.comment)}</p>`
            : '<p style="font-size:0.84rem;color:var(--walnut-muted);">Puanınız için teşekkür ederiz.</p>'}
        </div>
      `;
    }
    return `
      <section class="review-section" id="reviewSection" aria-label="Sipariş Değerlendirmesi">
        <h3>Deneyiminizi Değerlendirin</h3>
        <p>MorepesokCoffee deneyiminize 1–5 yıldız arasında puan verip isteğe bağlı yorum bırakabilirsiniz.</p>
        <form id="reviewForm" novalidate style="display:flex;flex-direction:column;gap:12px;">
          <div class="star-picker" id="starPicker" role="radiogroup" aria-label="Yıldız puanı">
            ${[1, 2, 3, 4, 5].map(n => `
              <button type="button" class="star-btn" data-star="${n}" role="radio" aria-checked="false" aria-label="${n} yıldız">★</button>
            `).join('')}
            <span id="starHint" style="font-size:0.84rem;color:var(--walnut-muted);margin-left:4px;">Puan seçin</span>
          </div>
          <textarea id="reviewComment" class="review-comment-input" maxlength="500" placeholder="İsteğe bağlı yorumunuz (kahve, lezzet, servis...)"></textarea>
          <div class="cart-error" id="reviewError" role="alert"></div>
          <div>
            <button type="submit" class="btn btn-accent" id="submitReviewBtn">Değerlendirmeyi Gönder</button>
          </div>
        </form>
      </section>
    `;
  }

  let selectedRating = 0;
  let submittingReview = false;

  function bindReviewHandlers() {
    const form = document.getElementById('reviewForm');
    const picker = document.getElementById('starPicker');
    const hint = document.getElementById('starHint');
    const commentEl = document.getElementById('reviewComment');
    const errEl = document.getElementById('reviewError');
    const btn = document.getElementById('submitReviewBtn');
    if (!form || !picker || !btn) return;

    const labels = ['', 'Geliştirilmeli', 'Fena değil', 'İyiydi', 'Çok iyiydi', 'Harikaydı!'];
    selectedRating = 0;

    picker.addEventListener('click', e => {
      const star = e.target.closest('.star-btn');
      if (!star) return;
      selectedRating = Number(star.dataset.star);
      errEl.classList.remove('visible');
      picker.querySelectorAll('.star-btn').forEach(b => {
        const val = Number(b.dataset.star);
        b.classList.toggle('active', val <= selectedRating);
        b.setAttribute('aria-checked', String(val === selectedRating));
      });
      hint.textContent = selectedRating + ' / 5 — ' + (labels[selectedRating] || '');
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (submittingReview) return;
      errEl.classList.remove('visible');
      if (selectedRating < 1 || selectedRating > 5) {
        errEl.textContent = 'Lütfen önce 1 ile 5 arasında bir yıldız seçin.';
        errEl.classList.add('visible');
        return;
      }

      submittingReview = true;
      btn.disabled = true;
      btn.textContent = 'Gönderiliyor...';
      try {
        const { data, error } = await supabaseClient.rpc('submit_order_review', {
          p_order_number: currentOrderNumber,
          p_tracking_token: currentToken,
          p_rating: selectedRating,
          p_comment: (commentEl.value || '').trim().slice(0, 500)
        });
        if (error) throw new Error(error.message || 'Değerlendirme gönderilemedi.');

        if (lastOrder) {
          lastOrder = Object.assign({}, lastOrder, {
            review: data || {
              rating: selectedRating,
              comment: (commentEl.value || '').trim(),
              created_at: new Date().toISOString()
            }
          });
          renderOrder(lastOrder);
        } else {
          await fetchOrder(false, true);
        }
        App.showToast('Değerlendirmeniz için teşekkür ederiz!', 4200);
      } catch (err) {
        errEl.textContent = err.message || 'Değerlendirme gönderilemedi.';
        errEl.classList.add('visible');
        btn.disabled = false;
        btn.textContent = 'Değerlendirmeyi Gönder';
      } finally {
        submittingReview = false;
      }
    });
  }

  let cancelling = false;

  function bindCancelHandlers() {
    const openBtn = document.getElementById('openCancelBtn');
    const promptRow = document.getElementById('cancelPromptRow');
    const confirmBox = document.getElementById('cancelConfirmBox');
    const abortBtn = document.getElementById('abortCancelBtn');
    const confirmBtn = document.getElementById('confirmCancelBtn');
    const errEl = document.getElementById('cancelError');
    if (!openBtn || !confirmBox || !abortBtn || !confirmBtn) return;

    openBtn.addEventListener('click', () => {
      errEl.classList.remove('visible');
      promptRow.style.display = 'none';
      confirmBox.classList.add('open');
      confirmBtn.focus();
    });

    abortBtn.addEventListener('click', () => {
      if (cancelling) return;
      errEl.classList.remove('visible');
      confirmBox.classList.remove('open');
      promptRow.style.display = 'flex';
    });

    confirmBtn.addEventListener('click', async () => {
      if (cancelling || !supabaseClient || !currentOrderNumber || !currentToken) return;
      cancelling = true;
      confirmBtn.disabled = true;
      abortBtn.disabled = true;
      confirmBtn.textContent = 'İptal Ediliyor...';
      errEl.classList.remove('visible');

      try {
        const { data: cancelRes, error } = await supabaseClient.rpc('cancel_order_by_token', {
          p_order_number: currentOrderNumber,
          p_tracking_token: currentToken
        });
        if (error) {
          throw new Error(error.message || 'Sipariş iptal edilemedi.');
        }

        App.unlockAudio();
        lastStatus = 'iptal';
        App.playStatusChime('iptal');
        App.showToast('Siparişiniz iptal edildi.', 4000);
        stopPolling();

        // Ekranı anında "Siparişiniz İptal Edildi." olarak güncelle
        if (lastOrder) {
          lastOrder = Object.assign({}, lastOrder, {
            status: 'iptal',
            updated_at: (cancelRes && cancelRes.updated_at) || new Date().toISOString()
          });
          renderOrder(lastOrder);
        }
        await fetchOrder(false, true);
      } catch (err) {
        errEl.textContent = err.message || 'Sipariş iptal edilemedi. Lütfen tekrar deneyin.';
        errEl.classList.add('visible');
        confirmBtn.disabled = false;
        abortBtn.disabled = false;
        confirmBtn.textContent = 'Evet, İptal Et';
        // Durum bu sırada değişmiş olabilir (ör. hazırlanmaya başlamışsa) — güncel durumu çek
        setTimeout(() => fetchOrder(true), 1200);
      } finally {
        cancelling = false;
      }
    });
  }

  function renderMissing(message) {
    mainEl.innerHTML = `
      <div class="lookup-card">
        <h1>Sipariş Bulunamadı</h1>
        <p>${App.escapeHtml(message || 'Aktif bir sipariş bağlantısı bulunamadı. Lütfen QR kodu okutup yeni bir sipariş oluşturun.')}</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
          <a href="siparis.html" class="btn btn-primary">Sipariş Ver</a>
          <a href="index.html" class="btn btn-secondary">Anasayfa</a>
        </div>
      </div>
    `;
  }

  async function fetchOrder(notifyOnChange, forceRender = false) {
    if (!supabaseClient || !currentOrderNumber || !currentToken) return null;
    const { data, error } = await supabaseClient.rpc('get_order_by_token', {
      p_order_number: currentOrderNumber,
      p_tracking_token: currentToken
    });

    if (error) {
      console.error('Sipariş sorgu hatası:', error);
      return null;
    }
    if (!data) {
      renderMissing('Bu sipariş numarası ve takip anahtarı ile eşleşen bir kayıt bulunamadı.');
      stopPolling();
      return null;
    }

    const statusChanged = lastStatus !== data.status;
    if (notifyOnChange && lastStatus && statusChanged) {
      const meta = STATUS_META[data.status] || STATUS_META.yeni;
      App.showToast(meta.title, 4500);
      if (['alindi', 'hazirlaniyor', 'hazirlandi', 'tamamlandi', 'iptal'].includes(data.status)) {
        App.playStatusChime(data.status);
      }
    }

    lastStatus = data.status;
    lastOrder = data;
    const confirmOpen = Boolean(document.querySelector('#cancelConfirmBox.open'));
    if (forceRender || statusChanged || !confirmOpen) {
      renderOrder(data);
    }

    if (data.status === 'tamamlandi' || data.status === 'iptal') {
      stopPolling();
    }
    return data;
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function startRealtimeAndPolling() {
    // 1) Instant push via Supabase Realtime Broadcast channel scoped strictly to this order's tracking token
    if (broadcastChannel) {
      supabaseClient.removeChannel(broadcastChannel);
    }
    broadcastChannel = supabaseClient
      .channel('order:' + currentToken)
      .on('broadcast', { event: 'status_changed' }, () => {
        fetchOrder(true);
      })
      .subscribe();

    // 2) Güvenli adaptif fallback (5 sn'de bir token doğrulamalı RPC — eski Supabase veya uyku sonrası kopma için)
    stopPolling();
    pollTimer = setInterval(() => {
      if (!document.hidden) fetchOrder(true);
    }, 5000);
  }

  async function init() {
    updateSoundButton();

    const params = new URLSearchParams(window.location.search);
    currentOrderNumber = (params.get('kod') || '').trim();
    currentToken = (params.get('t') || '').trim();

    if (!currentOrderNumber || !currentToken) {
      const saved = App.getActiveOrder();
      if (saved) {
        currentOrderNumber = saved.order_number;
        currentToken = saved.tracking_token;
        // URL'i yenilemeye dayanıklı hale getir
        const url = 'takip.html?kod=' + encodeURIComponent(currentOrderNumber) + '&t=' + encodeURIComponent(currentToken);
        window.history.replaceState({}, '', url);
      }
    } else {
      App.saveActiveOrder({ order_number: currentOrderNumber, tracking_token: currentToken });
    }

    if (!currentOrderNumber || !currentToken) {
      renderMissing('Henüz aktif bir siparişiniz görünmüyor. Masanızdan sipariş vererek bu ekrandan anlık takip edebilirsiniz.');
      return;
    }

    const sb = await App.getSupabase();
    if (!sb.configured || !sb.client) {
      setupBanner.classList.add('visible');
      renderMissing('Canlı sipariş takibi için Supabase bağlantısı yapılandırılmalıdır.');
      return;
    }

    supabaseClient = sb.client;
    const order = await fetchOrder(false);
    if (order && order.status !== 'tamamlandi' && order.status !== 'iptal') {
      startRealtimeAndPolling();
    }
  }

  window.addEventListener('beforeunload', () => {
    stopPolling();
    if (supabaseClient && broadcastChannel) {
      supabaseClient.removeChannel(broadcastChannel);
    }
  });

  init();
})();
