// MorepesokCoffee — Yerleşik Menü Verileri (Supabase henüz yapılandırılmadıysa yedek olarak kullanılır)
window.MOREPESOK_FALLBACK_CATEGORIES = [
  { id: 'sicak-kahveler', title: 'Sıcak Kahveler', sort_order: 1 },
  { id: 'soguk-kahveler', title: 'Soğuk Kahveler', sort_order: 2 },
  { id: 'diger-icecekler', title: 'Diğer İçecekler', sort_order: 3 },
  { id: 'tatlilar', title: 'Tatlılar', sort_order: 4 },
  { id: 'pastalar-atistirmaliklar', title: 'Pastalar ve Atıştırmalıklar', sort_order: 5 }
];

window.MOREPESOK_FALLBACK_ITEMS = [
  // Sıcak Kahveler
  { id: 'fb-1', category_id: 'sicak-kahveler', name: 'Espresso', description: 'Yoğun gövdeli, fındık ve bitter çikolata notalı tek shot espresso.', price: 85, tag: null, image_url: null, is_available: true, sort_order: 1 },
  { id: 'fb-2', category_id: 'sicak-kahveler', name: 'Double Espresso', description: 'Daha güçlü bir kahve deneyimi için çift shot taze çekim espresso.', price: 105, tag: null, image_url: null, is_available: true, sort_order: 2 },
  { id: 'fb-3', category_id: 'sicak-kahveler', name: 'Americano', description: 'Sıcak su ile dengelenmiş yumuşak içimli klasik espresso.', price: 110, tag: null, image_url: null, is_available: true, sort_order: 3 },
  { id: 'fb-4', category_id: 'sicak-kahveler', name: 'Cappuccino', description: 'Zengin espresso üzerine kadifemsi ve yoğun süt köpüğü.', price: 125, tag: 'Popüler', image_url: null, is_available: true, sort_order: 4 },
  { id: 'fb-5', category_id: 'sicak-kahveler', name: 'Cafe Latte', description: 'Bol buharlanmış süt ve dengeli espresso uyumu.', price: 130, tag: null, image_url: null, is_available: true, sort_order: 5 },
  { id: 'fb-6', category_id: 'sicak-kahveler', name: 'Flat White', description: 'Çift ristretto üzerine ince mikro köpüklü ipeksi süt.', price: 135, tag: null, image_url: null, is_available: true, sort_order: 6 },
  { id: 'fb-7', category_id: 'sicak-kahveler', name: 'Cortado', description: 'Eşit oranda espresso ve ılık sütün zarif dengesi.', price: 120, tag: null, image_url: null, is_available: true, sort_order: 7 },
  { id: 'fb-8', category_id: 'sicak-kahveler', name: 'Türk Kahvesi', description: 'Ağır ateşte köz tadında pişirilmiş, lokum ve su eşliğinde.', price: 95, tag: 'Klasik', image_url: null, is_available: true, sort_order: 8 },
  { id: 'fb-9', category_id: 'sicak-kahveler', name: 'Mocha', description: 'Gerçek çikolata sosu, espresso ve sıcak sütün buluşması.', price: 145, tag: null, image_url: null, is_available: true, sort_order: 9 },
  { id: 'fb-10', category_id: 'sicak-kahveler', name: 'Caramel Macchiato', description: 'Vanilya aromalı sıcak süt, espresso ve ev yapımı karamel gezdirmesi.', price: 150, tag: null, image_url: null, is_available: true, sort_order: 10 },
  { id: 'fb-11', category_id: 'sicak-kahveler', name: 'V60 Pour Over', description: 'Tek kökenli çekirdeklerle sipariş üzerine demlenen berrak filtre.', price: 145, tag: 'İmza', image_url: null, is_available: true, sort_order: 11 },
  { id: 'fb-12', category_id: 'sicak-kahveler', name: 'Filtre Kahve', description: 'Günlük taze demlenmiş dengeli ve aromatik filtre kahve.', price: 105, tag: null, image_url: null, is_available: true, sort_order: 12 },

  // Soğuk Kahveler
  { id: 'fb-13', category_id: 'soguk-kahveler', name: 'Iced Latte', description: 'Kristal buz, soğuk süt ve taze espresso katmanları.', price: 135, tag: 'Popüler', image_url: null, is_available: true, sort_order: 1 },
  { id: 'fb-14', category_id: 'soguk-kahveler', name: 'Iced Americano', description: 'Soğuk su ve buz üzerinde ferahlatıcı espresso lezzeti.', price: 115, tag: null, image_url: null, is_available: true, sort_order: 2 },
  { id: 'fb-15', category_id: 'soguk-kahveler', name: 'Cold Brew', description: '18 saat soğuk demlenmiş, düşük asiditeli yumuşak kahve.', price: 145, tag: 'İmza', image_url: null, is_available: true, sort_order: 3 },
  { id: 'fb-16', category_id: 'soguk-kahveler', name: 'Iced Spanish Latte', description: 'Karamelize süt reçeli, soğuk süt ve yoğun espresso.', price: 155, tag: null, image_url: null, is_available: true, sort_order: 4 },
  { id: 'fb-17', category_id: 'soguk-kahveler', name: 'Iced Caramel Latte', description: 'Ev yapımı karamel şurubuyla tatlandırılmış serinletici latte.', price: 150, tag: null, image_url: null, is_available: true, sort_order: 5 },
  { id: 'fb-18', category_id: 'soguk-kahveler', name: 'Iced Mocha', description: 'Bitter çikolata, soğuk süt ve buzlu espresso buluşması.', price: 150, tag: null, image_url: null, is_available: true, sort_order: 6 },
  { id: 'fb-19', category_id: 'soguk-kahveler', name: 'Espresso Tonic', description: 'Buzlu tonik suyu, taze portakal kabuğu ve espresso uyumu.', price: 145, tag: null, image_url: null, is_available: true, sort_order: 7 },
  { id: 'fb-20', category_id: 'soguk-kahveler', name: 'Affogato', description: 'Bir top vanilyalı dondurma üzerine dökülen sıcak espresso.', price: 155, tag: null, image_url: null, is_available: true, sort_order: 8 },

  // Diğer İçecekler
  { id: 'fb-21', category_id: 'diger-icecekler', name: 'Chai Tea Latte', description: 'Tarçın, kakule ve karanfil notalı baharatlı sütlü çay.', price: 140, tag: 'Popüler', image_url: null, is_available: true, sort_order: 1 },
  { id: 'fb-22', category_id: 'diger-icecekler', name: 'Matcha Latte', description: 'Seremonik kalite Japon matcha çayı ve ipeksi sıcak/soğuk süt.', price: 160, tag: 'Yeni', image_url: null, is_available: true, sort_order: 2 },
  { id: 'fb-23', category_id: 'diger-icecekler', name: 'Sıcak Çikolata', description: 'Yoğun Belçika çikolatası ve kadifemsi sıcak süt.', price: 140, tag: null, image_url: null, is_available: true, sort_order: 3 },
  { id: 'fb-24', category_id: 'diger-icecekler', name: 'Beyaz Çikolata', description: 'Kremamsı beyaz çikolata ve ipeksi sıcak süt keyfi.', price: 135, tag: null, image_url: null, is_available: true, sort_order: 4 },
  { id: 'fb-25', category_id: 'diger-icecekler', name: 'Bitki Çayı Seçkisi', description: 'Papatya, adaçayı, ıhlamur veya yeşil çay — cam demlikte.', price: 95, tag: null, image_url: null, is_available: true, sort_order: 5 },
  { id: 'fb-26', category_id: 'diger-icecekler', name: 'Taze Nane Limonata', description: 'Günlük sıkılmış limon ve taze nane yapraklarıyla ev yapımı.', price: 115, tag: null, image_url: null, is_available: true, sort_order: 6 },
  { id: 'fb-27', category_id: 'diger-icecekler', name: 'Ev Yapımı Soğuk Çay', description: 'Şeftali ve bergamot notalarıyla katkısız serinletici çay.', price: 110, tag: null, image_url: null, is_available: true, sort_order: 7 },
  { id: 'fb-28', category_id: 'diger-icecekler', name: 'Zencefil & Bal İnfüzyon', description: 'Taze zencefil, limon dilimi ve doğal çiçek balı.', price: 115, tag: null, image_url: null, is_available: true, sort_order: 8 },

  // Tatlılar
  { id: 'fb-29', category_id: 'tatlilar', name: 'San Sebastian Cheesecake', description: 'Karamelize üst kabuğu ve akışkan iç dokusuyla imza tatlımız.', price: 195, tag: 'İmza', image_url: null, is_available: true, sort_order: 1 },
  { id: 'fb-30', category_id: 'tatlilar', name: 'Limonlu Cheesecake', description: 'Taze limon kabuğu sosu ve çıtır bisküvi tabanlı hafif lezzet.', price: 185, tag: null, image_url: null, is_available: true, sort_order: 2 },
  { id: 'fb-31', category_id: 'tatlilar', name: 'Fındıklı Brownie', description: 'Yoğun bitter çikolatalı, dışı hafif çıtır içi ıslak brownie.', price: 175, tag: null, image_url: null, is_available: true, sort_order: 3 },
  { id: 'fb-32', category_id: 'tatlilar', name: 'Çilekli Magnolia', description: 'İpeksi muhallebi, taze çilek dilimleri ve kavrulmuş bisküvi.', price: 165, tag: null, image_url: null, is_available: true, sort_order: 4 },
  { id: 'fb-33', category_id: 'tatlilar', name: 'Muzlu Magnolia', description: 'Vanilyalı pastacı kreması ve taze muz ile günlük hazırlanır.', price: 160, tag: null, image_url: null, is_available: true, sort_order: 5 },
  { id: 'fb-34', category_id: 'tatlilar', name: 'Fırınlanmış Sütlaç', description: 'Hafif karamelize yüzeyiyle klasik sütlü tatlı yorumumuz.', price: 150, tag: null, image_url: null, is_available: true, sort_order: 6 },
  { id: 'fb-35', category_id: 'tatlilar', name: 'Profiterol', description: 'Pastacı kreması dolgulu şu hamurları ve ılık çikolata sos.', price: 175, tag: null, image_url: null, is_available: true, sort_order: 7 },

  // Pastalar ve Atıştırmalıklar
  { id: 'fb-36', category_id: 'pastalar-atistirmaliklar', name: 'Klasik Tiramisu', description: 'Espresso ile ıslatılmış kedidili ve mascarpone kreması.', price: 195, tag: 'Popüler', image_url: null, is_available: true, sort_order: 1 },
  { id: 'fb-37', category_id: 'pastalar-atistirmaliklar', name: 'Çikolatalı Yaş Pasta', description: 'Yumuşak kakao pandispanya ve ipeksi ganaj katmanları.', price: 190, tag: null, image_url: null, is_available: true, sort_order: 2 },
  { id: 'fb-38', category_id: 'pastalar-atistirmaliklar', name: 'Frambuazlı Pasta', description: 'Mayhoş frambuaz püresi ve hafif vanilya kremalı dilim pasta.', price: 195, tag: null, image_url: null, is_available: true, sort_order: 3 },
  { id: 'fb-39', category_id: 'pastalar-atistirmaliklar', name: 'Fıstıklı Pasta', description: 'Antep fıstıklı krema ve çıtır kadayıf dokunuşlu özel dilim.', price: 215, tag: 'Özel', image_url: null, is_available: true, sort_order: 4 },
  { id: 'fb-40', category_id: 'pastalar-atistirmaliklar', name: 'Havuçlu Cevizli Kek', description: 'Tarçın aromalı, bol cevizli ve krem peynir soslu ev keki.', price: 145, tag: null, image_url: null, is_available: true, sort_order: 5 },
  { id: 'fb-41', category_id: 'pastalar-atistirmaliklar', name: 'Tereyağlı Kruvasan', description: 'Her sabah taze pişirilen çıtır katmanlı klasik kruvasan.', price: 125, tag: null, image_url: null, is_available: true, sort_order: 6 },
  { id: 'fb-42', category_id: 'pastalar-atistirmaliklar', name: 'Bademli Kruvasan', description: 'Badem kreması dolgulu ve file badem kaplı sıcak lezzet.', price: 150, tag: null, image_url: null, is_available: true, sort_order: 7 },
  { id: 'fb-43', category_id: 'pastalar-atistirmaliklar', name: 'Ekşi Mayalı Tost', description: 'Eski kaşar, cheddar ve tereyağlı kızarmış ekşi maya ekmek.', price: 170, tag: null, image_url: null, is_available: true, sort_order: 8 },
  { id: 'fb-44', category_id: 'pastalar-atistirmaliklar', name: 'Mozzarella & Pesto Sandviç', description: 'Taze mozzarella, fesleğen pesto ve kurutulmuş domates.', price: 185, tag: null, image_url: null, is_available: true, sort_order: 9 },
  { id: 'fb-45', category_id: 'pastalar-atistirmaliklar', name: 'Zeytinli & Kekikli Focaccia', description: 'Zeytinyağlı, siyah zeytinli ve taze kekikli yumuşak focaccia.', price: 135, tag: null, image_url: null, is_available: true, sort_order: 10 }
];
