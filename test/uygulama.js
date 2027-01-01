(() => {
  const $ = (s) => document.querySelector(s), ua = navigator.userAgent, CIHAZ = /android/i.test(ua) ? 'android' : /iphone|ipad|ipod/i.test(ua) || (/mac/i.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : 'masaustu';
  const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  // ben: { id, grup, kaynak, acilan: { oyun: 'grup'|'test'|'indir' } }; numara ilk "Teste katıl"da üretilir
  let ben = oku('hx-test', {}), veri = null, hata = false;
  const kaydet = () => yaz('hx-test', ben), kimlik = () => { if (!ben.id) { ben.id = crypto.randomUUID(); kaydet(); } return ben.id; };
  const k = new URLSearchParams(location.search).get('k'); if (k && !ben.kaynak && k !== 'uygulama') { ben.kaynak = k.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 20); kaydet(); }
  const meta = () => ({ kaynak: ben.kaynak || '', cihaz: CIHAZ });
  const bul = (id) => OYUNLAR.find((o) => o.id === id), sunucu = (id) => veri?.oyunlar.find((o) => o.id === id), katilim = (id) => veri?.ben?.katilim?.[id];
  const TEST = (o) => `https://play.google.com/apps/testing/${o.paket}`, PLAY = (o) => `https://play.google.com/store/apps/details?id=${o.paket}`, IOS = (o) => `https://apps.apple.com/app/apple-store/id${o.ios}?pt=129717046&ct=hexmore-test&mt=8`;
  const ileti = (m) => { const n = $('#ileti'); n.textContent = m; n.hidden = false; clearTimeout(ileti.z); ileti.z = setTimeout(() => { n.hidden = true; }, 3800); };
  const gonder = async (ad, govde) => { try { const r = await rpc(ad, { p_kisi: kimlik(), ...govde }); if (r) veri = r; hata = false; ciz(); return true; } catch (x) { ileti(x.message === 'kapali' ? 'Bu test şu an yeni katılıma kapalı.' : x.message === 'cok_istek' ? 'Şu an çok yoğun, biraz sonra yeniden dene.' : 'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.'); return false; } };
  const adim = (id, a) => gonder('test_adim', { p_oyun: id, p_adim: a, p_meta: meta() });

  // ── Oyun kartları ──
  const durum = (o) => sunucu(o.id)?.durum ?? o.durum ?? 'acik';
  function kart(o, one) {
    const s = sunucu(o.id), d = durum(o), kt = katilim(o.id), hedef = s?.hedef ?? 12, n = s?.katilan ?? 0, bos = hedef - n;
    const yer = d === 'yakinda' ? e('span', {}, 'Şimdilik yalnız iPhone\'da.') : d === 'bitti' ? e('span', {}, 'Test tamamlandı.') : !s ? null
      : e('div', { sinif: 'yer' }, koltuklar(n, hedef, !!kt?.katildi), e('span', {}, kt?.katildi ? 'Yerin hazır, mercan renkli olan senin.' : n === 0 ? `${hedef} yerin hepsi boş. İlk testçi sen ol.` : bos > 0 ? [e('b', {}, `${bos} yer`), ` kaldı, ${n} kişi katıldı.`] : 'Yerler doldu, yedek testçi alıyoruz.'));
    const katil = e('button', { sinif: 'btn', onclick: () => ac(o.id) }, kt?.indirdi ? 'Testine git' : kt ? 'Kaldığın yerden devam et' : 'Teste katıl');
    const ios = (sinif) => e('a', { sinif, href: IOS(o), target: '_blank', rel: 'noopener', 'aria-label': `${o.ad}: App Store'dan indir` }, 'App Store\'dan indir');
    const dugme = d === 'bitti' ? [e('a', { sinif: 'btn', href: PLAY(o), target: '_blank', rel: 'noopener' }, 'Google Play\'de aç')] : d === 'yakinda' ? [ios('btn ikinci')] : d === 'duraklat' && !kt ? [e('button', { sinif: 'btn', disabled: true }, 'Katılım şu an kapalı')]
      : CIHAZ === 'ios' && !kt ? [ios('btn'), e('button', { sinif: 'btn sade', onclick: () => ac(o.id) }, 'Android telefonum var, teste katıl')] : [katil];
    return e('article', { sinif: one ? 'oyun one' : 'oyun', id: 'k-' + o.id }, e('img', { src: `gorsel/${o.id}.webp`, width: 1024, height: 500, alt: '', loading: one ? 'eager' : 'lazy' }), e('div', { sinif: 'ic' }, e('h2', {}, o.ad), e('p', {}, o.alt), yer, ...dugme));
  }
  function oyunlar() {
    const sira = veri ? veri.oyunlar.map((s) => bul(s.id)).filter(Boolean) : OYUNLAR;
    const puan = (o) => ({ acik: 0, duraklat: 1, yakinda: 2, bitti: 3 })[durum(o)], l = [...sira].sort((a, b) => puan(a) - puan(b));
    $('#liste').replaceChildren(...l.map((o, i) => kart(o, i === 0 && durum(o) === 'acik')));
  }

  // ── Katılma penceresi: tek düğme hep sıradaki adımı yapar ──
  const P = $('#pencere'); let acik = null;
  const ac = (id) => { const kt = katilim(id); if (kt?.indirdi) { sekme('testlerim'); return; } acik = id; pencere(); if (!P.open) P.showModal(); };
  const kapat = () => P.close(); P.addEventListener('close', () => { acik = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); }); P.addEventListener('click', (x) => { if (x.target === P) kapat(); });
  const baslik = (o, alt) => e('div', { sinif: 'bas' }, e('img', { src: `gorsel/${o.id}-ikon.webp`, alt: '' }), e('div', {}, e('h2', { id: 'pbaslik' }, o.ad), e('p', {}, alt)), e('button', { sinif: 'kapat', 'aria-label': 'Kapat', onclick: kapat }, '×'));
  // Ad bir kez sorulur, istemeyen geçer. Kayıt önce test_adim ile açılır ki kaynak ve cihaz bilgisi kaybolmasın
  const adLazim = () => !veri?.ben?.ad && !ben.adGecti;
  function adSor(o) {
    const gec = () => { ben.adGecti = true; kaydet(); pencere(); };
    P.replaceChildren(e('form', { sinif: 'pano', id: 'adform', onsubmit: async (x) => { x.preventDefault(); const f = x.target, d = f.querySelector('[type=submit]'), a = f.adin.value.trim(); if (a.length < 2) { f.adin.focus(); ileti('En az iki harf yaz.'); return; }
      d.disabled = true; if (await adim(o.id, 'basladi') && await gonder('test_ad', { p_ad: a })) { if (acik === o.id) pencere(); } else d.disabled = false; } }, baslik(o, 'Üç kısa adım, ücretsiz'),
      e('label', { for: 'adin' }, 'Adın ya da takma adın'), e('input', { id: 'adin', name: 'adin', maxlength: 24, autocomplete: 'nickname' }), e('p', { sinif: 'soluk', style: 'margin:6px 0 14px' }, 'Bir testin yarım kalırsa kime haber vereceğimizi bilelim. Yalnız biz görürüz.'),
      e('div', { sinif: 'dugmeler' }, e('button', { sinif: 'btn genis', type: 'submit' }, 'Devam et'), e('button', { sinif: 'btn sade genis', type: 'button', onclick: gec }, 'İsim vermeden devam et'))));
  }
  function pencere() {
    if (adLazim()) { adSor(bul(acik)); return; }
    const o = bul(acik), kt = katilim(o.id), simdi = !ben.grup ? 0 : !kt?.katildi ? 1 : 2, adlar = ['grup', 'test', 'indir'], acildi = ben.acilan?.[o.id] === adlar[simdi];
    const A = [['HexMore testçi grubuna katıl', 'Önce Play Store\'da sağ üstteki resme dokun, hangi hesabın açık olduğuna bak. Sonra açılan Google sayfasında aynı hesapla "Gruba katıl"a bas. Bunu bütün oyunlar için bir kez yaparsın.', GRUP, 'Grubu aç', 'Gruba katıldım'],
      ['Testi kabul et', 'Açılan Google sayfasında mavi "Testçi Olun" düğmesine bas. Yeşil "Test kullanıcısısınız" kutusunu görünce buraya dön.', TEST(o), 'Testi aç', 'Yeşil kutuyu gördüm'],
      ['Oyunu indir', 'Google Play açılır, oyunu her zamanki gibi yüklersin. Gruba yeni katıldıysan Google seni tanıyana kadar "öğe bulunamadı" çıkabilir; yerin durur, biraz sonra buradan yeniden dene.', PLAY(o), 'Google Play\'den indir', 'İndirdim']];
    const git = (i) => { ben.acilan = { ...ben.acilan, [o.id]: adlar[i] }; kaydet(); if (!kt) adim(o.id, 'basladi'); setTimeout(pencereCiz, 400); };
    const onay = async (x) => { const d = x.currentTarget; d.disabled = true;
      if (simdi === 0) { ben.grup = true; kaydet(); pencereCiz(); return; }
      if (await adim(o.id, simdi === 1 ? 'katildi' : 'indirdi')) { if (simdi === 2) { kapat(); sekme('testlerim'); ileti(`${o.ad} testindesin. İyi oyunlar!`); } else pencereCiz(); } else d.disabled = false; };
    const [, , adres, acYazi, tamamYazi] = A[simdi], link = (sinif, yazi) => e('a', { sinif, href: adres, target: '_blank', rel: 'noopener', onclick: () => git(simdi) }, yazi);
    P.replaceChildren(e('div', { sinif: 'pano' }, baslik(o, 'Üç kısa adım, ücretsiz'),
      e('ol', { sinif: 'adimlar' }, A.map(([b, m], i) => e('li', { sinif: 'adim' + (i < simdi ? ' tamam' : i === simdi ? ' simdi' : ''), 'aria-current': i === simdi ? 'step' : null }, e('span', { sinif: 'no', 'aria-hidden': 'true' }, i < simdi ? '✓' : String(i + 1)), e('div', {}, e('h3', {}, b), e('p', {}, m))))),
      e('div', { sinif: 'dugmeler' }, acildi ? [e('button', { sinif: 'btn genis', onclick: onay }, tamamYazi), link('btn ikinci genis', 'Sayfayı yeniden aç')] : [link('btn genis', acYazi), simdi === 0 ? e('button', { sinif: 'btn sade genis', onclick: onay }, 'Gruba daha önce katıldım') : null]),
      e('details', { sinif: 'yardim', open: simdi === 2 && acildi }, e('summary', {}, 'Sayfa açılmıyor ya da hata veriyor'), e('ul', {}, e('li', {}, 'En sık neden farklı hesap: Play Store\'daki hesap, gruba katıldığın hesapla aynı olmalı.'), e('li', {}, e('a', { href: TEST(o), target: '_blank', rel: 'noopener' }, 'Test sayfasını aç'), ': yeşil kutu varsa kabul tamam, mavi düğme duruyorsa ona bas.'), e('li', {}, 'Yeşil kutu varsa ama oyun çıkmıyorsa Google henüz seni işlememiştir, biraz sonra yeniden dene.'),
        ben.grup ? e('li', {}, e('button', { sinif: 'btn sade', style: 'padding-left:0', onclick: () => { ben.grup = false; delete ben.acilan?.[o.id]; kaydet(); pencereCiz(); } }, 'Grup adımına geri dön')) : null))));
  }
  const pencereCiz = () => { if (acik && P.open && !(adLazim() && $('#adform'))) pencere(); };

  // ── Testlerim ──
  const TUR = { hata: 'Hata', takildim: 'Takıldım', oneri: 'Öneri', begendim: 'Beğendim' };
  function testlerim() {
    const kt = veri?.ben?.katilim ?? {}, ids = Object.keys(kt).sort((a, b) => kt[a].basladi.localeCompare(kt[b].basladi)), notlar = veri?.ben?.notlar ?? [], k = $('#testlerim');
    if (!ids.length) { k.replaceChildren(e('div', { sinif: 'bos' }, koltuklar(0, 12), e('h2', {}, hata && ben.id ? 'Testlerin yüklenemedi' : 'Henüz bir testte değilsin'), e('p', {}, hata && ben.id ? 'İnternetini kontrol edip yeniden dene.' : 'Bir oyun seç, yerini al. Günlerini ve yanıtlarını burada görürsün.'), e('button', { sinif: 'btn', onclick: () => (hata ? yukle() : sekme('oyunlar')) }, hata ? 'Yeniden dene' : 'Oyunlara bak'))); return; }
    const adKutu = e('div', { sinif: 'nasil' }, e('form', { onsubmit: async (x) => { x.preventDefault(); if (await gonder('test_ad', { p_ad: x.target.ad.value })) ileti('Adın kaydedildi.'); } }, e('h2', {}, veri?.ben?.ad ? 'Adın' : 'Adını yazar mısın?'), e('p', { style: 'margin-bottom:10px' }, 'Bir testin yarım kalırsa kime haber vereceğimizi bilelim. Yalnız biz görürüz.'), e('label', { for: 'ad' }, 'Ad ya da takma ad'), e('input', { id: 'ad', name: 'ad', maxlength: 24, autocomplete: 'nickname', value: veri?.ben?.ad ?? '' }), e('button', { sinif: 'btn ikinci', style: 'margin-top:10px' }, 'Kaydet')));
    k.replaceChildren(e('div', { sinif: 'giris' }, e('h1', {}, 'Testlerim'), e('p', {}, 'Oyunu 14 gün silme, arada bir aç. Günün sonunda işaretlemen bize yeter.')), ...(veri?.ben?.ad ? [] : [adKutu]), e('div', { sinif: 'izgara' }, ids.map((id) => { const o = bul(id), t = kt[id]; if (!o) return null;
      const bitti = t.gun >= 14, n = notlar.filter((x) => x.oyun === id);
      if (!t.indirdi) return e('article', { sinif: 'test' }, e('div', { sinif: 'bas' }, e('img', { src: `gorsel/${id}-ikon.webp`, alt: '' }), e('div', {}, e('h2', {}, o.ad), e('p', {}, t.katildi ? 'Son adım kaldı: indir' : 'Katılımın yarım kaldı'))), e('button', { sinif: 'btn', onclick: () => ac(id) }, 'Kaldığın yerden devam et'), ayril(o));
      return e('article', { sinif: 'test' }, e('div', { sinif: 'bas' }, e('img', { src: `gorsel/${id}-ikon.webp`, alt: '' }), e('div', {}, e('h2', {}, o.ad), e('p', {}, `${t.oynanan} gün oynadın`)), e('div', { sinif: 'gun' }, e('span', { sinif: 'sayi' }, `${t.gun}/14`), 'gün')),
        e('div', { sinif: 'cubuk', role: 'progressbar', 'aria-valuenow': t.gun, 'aria-valuemin': 0, 'aria-valuemax': 14, 'aria-label': 'Test günü' }, e('i', { style: `width:${Math.max(3, t.gun / 14 * 100)}%` })),
        bitti ? e('p', { sinif: 'soluk' }, '14 günü doldurdun, teşekkürler! Oyun herkese açılana kadar silmezsen çok seviniriz.') : null,
        e('div', { sinif: 'iki' }, e('button', { sinif: t.bugun ? 'btn ikinci' : 'btn', disabled: t.bugun, onclick: async (x) => { x.currentTarget.disabled = true; if (await adim(id, 'oynadi')) ileti('Bugün işaretlendi, teşekkürler!'); else ciz(); } }, t.bugun ? 'Bugün tamam ✓' : 'Bugün oynadım'), e('button', { sinif: 'btn ikinci', onclick: () => yazPencere(o) }, 'Geri bildirim')),
        n.slice(0, 5).map((x) => e('div', { sinif: 'not' }, e('b', {}, TUR[x.tur] + ': '), x.metin, x.yanit ? e('div', { sinif: 'yanit' }, e('b', {}, 'HexMore: '), x.yanit) : x.cozuldu ? e('div', { sinif: 'yanit' }, 'Düzeltildi, teşekkürler.') : null)),
        e('div', {}, e('a', { sinif: 'btn sade', style: 'padding-left:0', href: PLAY(o), target: '_blank', rel: 'noopener' }, 'Google Play\'de aç'), ayril(o))); })),
      ...(veri?.ben?.ad ? [adKutu] : []));
  }
  const ayril = (o) => e('button', { sinif: 'btn sade', onclick: () => { acik = null; P.replaceChildren(e('div', { sinif: 'pano' }, baslik(o, 'Testten ayrıl'), e('p', { style: 'margin-bottom:16px' }, 'Yerin boşalır. Sonra dönersen 14 günün baştan başlar.'), e('div', { sinif: 'dugmeler' }, e('button', { sinif: 'btn genis', onclick: kapat }, 'Testte kal'), e('button', { sinif: 'btn ikinci genis', onclick: async () => { if (await adim(o.id, 'ayrildi')) { delete ben.acilan?.[o.id]; kaydet(); kapat(); ileti('Testten ayrıldın.'); } } }, 'Ayrıl')))); P.showModal(); } }, 'Testten ayrıl');
  function yazPencere(o) { acik = null;
    P.replaceChildren(e('form', { sinif: 'pano', onsubmit: async (x) => { x.preventDefault(); const f = x.target, d = f.querySelector('[type=submit]'); if (f.metin.value.trim().length < 3) { f.metin.focus(); ileti('Birkaç kelime yazar mısın?'); return; } d.disabled = true;
      if (await gonder('test_geri_bildirim', { p_oyun: o.id, p_tur: f.tur.value, p_metin: f.metin.value })) { kapat(); ileti('Geri bildirimin bize ulaştı, teşekkürler!'); } else d.disabled = false; } }, baslik(o, 'Geri bildirim'),
      e('fieldset', { sinif: 'secim' }, e('legend', {}, 'Ne oldu?'), Object.entries(TUR).map(([t, a], i) => e('label', {}, e('input', { type: 'radio', name: 'tur', value: t, checked: i === 0 }), e('span', {}, a)))),
      e('label', { for: 'metin' }, 'Anlat'), e('textarea', { id: 'metin', name: 'metin', maxlength: 1000, placeholder: 'Örnek: 5. bölümde geri tuşu çalışmadı.' }), e('p', { sinif: 'soluk', style: 'margin:6px 0 14px' }, 'Telefonunun modelini de yazarsan hatayı daha çabuk buluruz.'), e('button', { sinif: 'btn genis', type: 'submit' }, 'Gönder'))); P.showModal(); }

  // ── Sekmeler, yükleme ──
  function sekme(ad) { for (const s of ['oyunlar', 'testlerim']) { $('#' + s).hidden = s !== ad; $('#s-' + s).setAttribute('aria-selected', s === ad); } scrollTo(0, 0); }
  const ciz = () => { oyunlar(); testlerim(); pencereCiz(); };
  async function yukle() { try { veri = await rpc('test_durum', { p_kisi: ben.id ?? null }); hata = false; } catch { hata = true; } const y = document.activeElement?.closest?.('form') ? null : ciz(); return y; }
  $('#s-oyunlar').onclick = () => sekme('oyunlar'); $('#s-testlerim').onclick = () => sekme('testlerim');
  $('#sil').onclick = async (x) => { const d = x.currentTarget; if (!d.dataset.emin) { d.dataset.emin = 1; d.textContent = 'Eminim, hepsini sil'; return; } try { if (ben.id) await rpc('test_sil', { p_kisi: ben.id }); ben = {}; localStorage.removeItem('hx-test'); veri = null; d.textContent = 'Kayıtlarımı sil'; delete d.dataset.emin; ileti('Kayıtların silindi.'); yukle(); } catch { ileti('Silinemedi, biraz sonra yeniden dene.'); } };
  let kurulum; addEventListener('beforeinstallprompt', (x) => { x.preventDefault(); kurulum = x; $('#kur').hidden = false; }); $('#kurdugme').onclick = async () => { kurulum?.prompt(); $('#kur').hidden = true; };
  $('#qr').hidden = CIHAZ !== 'masaustu';
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pencereCiz(); yukle(); } });
  const cengel = () => { const id = location.hash.slice(1), o = bul(id); if (id === 'testlerim') sekme(id); else if (o && durum(o) === 'acik') { if (CIHAZ === 'ios') document.getElementById('k-' + id)?.scrollIntoView(); else ac(id); } };
  addEventListener('hashchange', cengel); ciz(); yukle().then(cengel);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
