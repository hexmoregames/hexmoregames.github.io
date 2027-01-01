// Oyun listesi: ad, tek satır tanıtım, paket, App Store numarası. Sıra, durum ve sayılar sunucudan gelir; sunucuya ulaşılamazsa sayfa bu listeyle çalışır.
window.GRUP = 'https://groups.google.com/g/kadersahasi-android-test';
window.OYUNLAR = [
  { id: 'kader-sahasi', ad: 'Kader Sahası', alt: 'Seçimlerinle ilerleyen futbol kariyeri. Kritik anı sen oynarsın.', tur: 'Futbol kariyeri', paket: 'com.destinyfield.game', ios: '6838108369' },
  { id: 'ucle', ad: 'Üçle!', alt: 'Türkiye\'den simgelerle taş eşleştirme. Üçünü bul, patlat.', tur: 'Eşleştirme', paket: 'com.ucle.app', ios: '6830563471' },
  { id: 'fisilti', ad: 'Fısıltıköy', alt: 'Söylentiyi köyde kulaktan kulağa taşı, doğru kişiye ulaştır.', tur: 'Bulmaca', paket: 'com.ozgurertop.fisilti', ios: '6852140644' },
  { id: 'emanet', ad: 'Kırık Hatıralar', alt: 'Kırılan eşyayı onar, sahibinin hikâyesini öğren.', tur: 'Onarım ve hikâye', paket: 'com.ozgurertop.emanet', ios: '6852140135' },
  { id: 'ninegate', ad: 'Ninegate', alt: 'Kuleleri çift bağla, dokuz kapıyı geri al.', tur: 'Kule savunma', paket: 'com.ozgurertop.ninegate', ios: '6852149294' },
  { id: 'kadraj', ad: 'Kadrajda Kal', alt: 'Karakteri değil kamerayı yönettiğin sakin bulmaca.', tur: 'Bulmaca', paket: 'com.ozgurertop.kadraj', ios: '6852140365' },
  { id: 'miras', ad: 'Yirmi Saniye', alt: 'Senden öncekinin hızını devral, 20 saniye koş.', tur: 'Koşu', paket: 'com.ozgurertop.miras', ios: '6852303234' },
  { id: 'kayip-muhur', ad: 'Kayıp Mühür', alt: 'İstanbul\'da geçen üç boyutlu bir gizem.', tur: 'Gizem', paket: 'com.kayipmuhur.app', ios: '6852139956' },
  { id: 'mossivelle', ad: 'Mossivelle', alt: 'Tohumları birleştir, minik adaları canlandır.', tur: 'Birleştirme', paket: 'com.ozgurertop.littleworlds', ios: '6850232455', durum: 'yakinda' },
];
// Küçük ortak yardımcılar: e() öğe kurar (metin her zaman düz metin olarak yazılır), rpc() sunucuya gider
window.e = (etiket, oz = {}, ...cocuk) => { const n = document.createElement(etiket); for (const [k, v] of Object.entries(oz)) { if (v == null || v === false) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'sinif') n.className = v; else n.setAttribute(k, v === true ? '' : v); } n.append(...cocuk.flat().filter((c) => c != null && c !== false)); return n; };
window.rpc = async (ad, govde = {}) => { const r = await fetch(`${AYAR.adres}/rest/v1/rpc/${ad}`, { method: 'POST', headers: { apikey: AYAR.anahtar, Authorization: `Bearer ${AYAR.anahtar}`, 'Content-Type': 'application/json' }, body: JSON.stringify(govde) }); const t = await r.text(), j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error(j?.message || `hata ${r.status}`); return j; };
window.koltuklar = (dolu, hedef, benim) => { const k = Math.min(dolu, hedef); return e('div', { sinif: 'koltuklar', role: 'img', 'aria-label': `${hedef} yerin ${k} tanesi dolu` }, Array.from({ length: hedef }, (_, i) => e('i', { sinif: i < k ? (benim && i === k - 1 ? 'dolu ben' : 'dolu') : '' }))); };
