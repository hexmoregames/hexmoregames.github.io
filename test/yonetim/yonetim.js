(() => {
  const $ = (s) => document.querySelector(s), G = $('#govde'), AN = 'hx-test-yonetim';
  // Anahtar adres çubuğundaki #'ten alınır (sunucuya gitmez), bu cihazda saklanır ve adresten silinir
  if (location.hash.length > 20) { localStorage.setItem(AN, decodeURIComponent(location.hash.slice(1))); history.replaceState(null, '', location.pathname); }
  let v = null, sek = 'oyunlar', suzOyun = '', suzHal = 'acik';
  const an = () => localStorage.getItem(AN), ileti = (m) => { const n = $('#ileti'); n.textContent = m; n.hidden = false; clearTimeout(ileti.z); ileti.z = setTimeout(() => { n.hidden = true; }, 3500); };
  const bul = (id) => OYUNLAR.find((o) => o.id === id) ?? { id, ad: id }, gunEkle = (g, n) => { const d = new Date(g + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const tarih = (g) => new Date(g.length > 10 ? g : g + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }), fark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), yerel = (z) => new Date(z).toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
  const yaz = async (is, m) => { try { v = await rpc('test_yonetim_yaz', { p_anahtar: an(), p_is: is }); ileti(m); ciz(); } catch { ileti('Kaydedilemedi, yeniden dene.'); } };
  // Testçi son 3 gündür oyunu açmadıysa sessiz sayılır
  const sessiz = (k) => !k.ayrildi && k.katildi && fark(k.gunler.at(-1) ?? yerel(k.katildi), v.bugun) >= 3;
  function hal(o) { const n = o.katilan + o.disaridan, doldu = n >= o.hedef, bas = doldu ? o.doldu : null, hazir = bas ? gunEkle(bas, 14) : null, gun = bas ? Math.min(14, fark(bas, v.bugun)) : 0;
    const sart = [[doldu, `${o.hedef} testçi: ${n}`], [gun >= 14, bas ? `14 gün: ${gun}. gün, en erken ${tarih(hazir)}` : doldu ? '14 gün: başlangıcı Play Console\'dan bak' : '14 gün: 12. kişiyle başlar'], [o.not_sayisi >= 5, `5 geri bildirim: ${o.not_sayisi}`], [o.cozulen >= 1, `En az 1'i düzeltilmiş: ${o.cozulen}`]];
    return { n, doldu, hazir, gun, sart, basvur: sart.every(([t]) => t) }; }
  const DURUM = { acik: 'Katılım açık', duraklat: 'Yeni katılım kapalı', yakinda: 'Yakında', bitti: 'Bitti, Play\'de açık' };
  const davet = (o) => `${o.ad} Android'de teste açıldı. Herkesten önce ücretsiz oynamak için yerini al: https://hexmoregames.github.io/test/?k=paylasim#${o.id}`;
  const kopya = async (m) => { try { await navigator.clipboard.writeText(m); ileti('Kopyalandı.'); } catch { ileti('Kopyalanamadı.'); } };

  function oyunlar() {
    const suren = v.oyunlar.filter((o) => ['acik', 'duraklat'].includes(o.durum)), u = [];
    for (const o of suren) { const h = hal(o), s = v.kisiler.flatMap((p) => p.katilim).filter((k) => k.oyun === o.id && sessiz(k)).length, ad = bul(o.id).ad; if (h.basvur) u.push(`${ad} başvuruya hazır. Önce Play Console'daki testçi sayısına bak.`); else if (s && h.doldu) u.push(`${ad}: ${s} testçi 3 gündür oynamadı. Gruba hatırlatma yaz.`); if (h.n >= o.hedef && h.n < o.hedef + 3) u.push(`${ad}: yedek az, biri ayrılırsa süre uzar.`); }
    const acikNot = v.notlar.filter((n) => !n.cozuldu && !n.yanit).length; if (acikNot) u.push(`${acikNot} geri bildirim yanıt bekliyor.`);
    return [e('div', { sinif: 'ozet' }, [[v.kisiler.filter((p) => p.katilim.some((k) => k.katildi && !k.ayrildi)).length, 'testçi'], [suren.filter((o) => hal(o).doldu).length + '/' + suren.length, 'oyunda yerler dolu'], [suren.reduce((t, o) => t + Math.max(0, o.hedef - hal(o).n), 0), 'boş yer'], [acikNot, 'yanıt bekleyen']].map(([b, m]) => e('div', {}, e('b', {}, String(b)), m))),
      u.length ? e('div', { sinif: 'uyari' }, e('ul', {}, u.map((m) => e('li', {}, m)))) : null,
      e('div', { sinif: 'izgara' }, v.oyunlar.map((o) => { const b = bul(o.id), h = hal(o);
        return e('article', { sinif: 'yo' }, e('div', { sinif: 'bas' }, e('img', { src: `../gorsel/${o.id}-ikon.webp`, alt: '' }), e('div', {}, e('h2', {}, b.ad), e('p', {}, DURUM[o.durum] + (o.oncelik ? ', en üstte' : ''))), e('div', { sinif: 'gun' }, e('span', { sinif: 'sayi' }, `${h.n}/${o.hedef}`), 'testçi')),
          o.durum === 'yakinda' ? e('p', { sinif: 'soluk' }, 'Google Play\'de kapalı testi açılınca "Katılım açık" yap.') : [koltuklar(h.n, o.hedef),
            e('div', { sinif: 'huni' }, [[o.baslayan, 'başladı'], [o.katilan, 'katıldı'], [o.indiren, 'indirdi'], [o.aktif3, '3 günde oynadı']].map(([n, m]) => e('div', {}, e('b', {}, String(n)), m))),
            e('ul', { sinif: 'sart' }, h.sart.map(([t, m]) => e('li', { sinif: t ? 'ok' : '' }, m))), e('button', { sinif: 'btn ikinci', onclick: () => kopya(davet(b)) }, 'Davet metnini kopyala')],
          e('details', {}, e('summary', {}, 'Ayarlar'), e('form', { sinif: 'alan', onsubmit: (x) => { x.preventDefault(); const f = x.target; yaz({ tur: 'oyun', id: o.id, durum: f.durum.value, hedef: +f.hedef.value, disaridan: +f.disaridan.value, sira: +f.sira.value, oncelik: f.oncelik.checked }, `${b.ad} kaydedildi.`); } },
            e('label', {}, 'Durum', e('select', { name: 'durum' }, Object.entries(DURUM).map(([d, a]) => e('option', { value: d, selected: d === o.durum }, a)))), e('label', {}, 'Sıra', e('input', { name: 'sira', type: 'number', min: 1, max: 99, value: o.sira, required: true })),
            e('label', {}, 'Hedef testçi', e('input', { name: 'hedef', type: 'number', min: 1, max: 100, value: o.hedef, required: true })), e('label', {}, 'Site dışından gelen', e('input', { name: 'disaridan', type: 'number', min: 0, max: 100, value: o.disaridan, required: true })),
            e('label', { sinif: 'tik' }, e('input', { type: 'checkbox', name: 'oncelik', checked: o.oncelik }), 'Sitede en üstte büyük göster'), e('button', { sinif: 'btn', style: 'grid-column:1/-1' }, 'Kaydet')),
            e('p', { style: 'margin-top:8px' }, e('a', { href: `https://play.google.com/apps/testing/${b.paket}`, target: '_blank', rel: 'noopener' }, 'Google\'ın katılım sayfası')))); })),
      e('p', { sinif: 'soluk', style: 'margin:22px 0;max-width:70ch' }, 'Sayılar kişilerin sitede "kabul ettim" demesine dayanır. Google gerçek sayıyı yalnız Play Console\'da gösterir; başvurudan önce oradan karşılaştır. ', e('a', { href: GRUP, target: '_blank', rel: 'noopener' }, 'Testçi grubunu aç'), ' ve bütün testçilere tek iletiyle yaz.')];
  }
  const secim = (ad, deger, l, ol) => e('select', { 'aria-label': ad, onchange: (x) => ol(x.target.value) }, l.map(([d, a]) => e('option', { value: d, selected: d === deger }, a)));
  const oyunSec = () => secim('Oyun', suzOyun, [['', 'Bütün oyunlar'], ...v.oyunlar.map((o) => [o.id, bul(o.id).ad])], (d) => { suzOyun = d; ciz(); });
  const TUR = { hata: 'Hata', takildim: 'Takıldı', oneri: 'Öneri', begendim: 'Beğendi' };
  function notlar() { const l = v.notlar.filter((n) => (!suzOyun || n.oyun === suzOyun) && (suzHal === 'hepsi' || !n.cozuldu));
    return [e('div', { sinif: 'suz' }, oyunSec(), secim('Durum', suzHal, [['acik', 'Açık olanlar'], ['hepsi', 'Hepsi']], (d) => { suzHal = d; ciz(); })), l.length ? l.map((n) => e('article', { sinif: 'satir' + (n.cozuldu ? ' bitti' : '') }, e('header', {}, e('b', {}, bul(n.oyun).ad), e('span', { sinif: 'etiket ' + n.tur }, TUR[n.tur]), e('span', {}, `${n.ad || 'Testçi ' + n.no}, ${tarih(n.yazildi)}`)), e('p', {}, n.metin),
      e('form', { onsubmit: (x) => { x.preventDefault(); yaz({ tur: 'not', id: n.id, yanit: x.target.yanit.value }, 'Yanıt kaydedildi, testçi görecek.'); } }, e('input', { name: 'yanit', maxlength: 1000, value: n.yanit ?? '', placeholder: 'Yanıtın, testçi Testlerim\'de görür', 'aria-label': 'Yanıt' }), e('button', { sinif: 'btn' }, 'Yanıtla')),
      e('button', { sinif: 'btn sade', style: 'padding-left:0', onclick: () => yaz({ tur: 'not', id: n.id, cozuldu: !n.cozuldu }, n.cozuldu ? 'Yeniden açıldı.' : 'Düzeltildi olarak işaretlendi.') }, n.cozuldu ? 'Yeniden aç' : 'Düzeltildi olarak işaretle'))) : e('div', { sinif: 'bos' }, e('h2', {}, 'Bekleyen geri bildirim yok'), e('p', {}, 'Testçiler yazınca burada görünür.'))]; }
  // Açık testlerden kişinin tamamlamadıkları: hiç başlamadığı, yarım bıraktığı ya da ayrıldığı
  const eksik = (p) => { const l = v.oyunlar.filter((o) => o.durum === 'acik' && !p.katilim.some((k) => k.oyun === o.id && k.katildi && !k.ayrildi)).map((o) => bul(o.id).ad); return e('p', { sinif: 'soluk', style: 'margin-top:8px' }, l.length ? `Eksik ${l.length}: ${l.join(', ')}` : 'Açık testlerin hepsine katıldı.'); };
  function kisiler() { const l = v.kisiler.filter((p) => !suzOyun || p.katilim.some((k) => k.oyun === suzOyun));
    return [e('div', { sinif: 'suz' }, oyunSec()), l.length ? l.map((p) => e('article', { sinif: 'satir' }, e('header', {}, e('b', {}, p.ad || 'Testçi ' + p.no), e('span', {}, [{ android: 'Android', ios: 'iPhone', masaustu: 'Bilgisayar' }[p.cihaz], p.kaynak && 'kaynak: ' + p.kaynak, 'son: ' + tarih(p.son)].filter(Boolean).join(', '))),
      e('div', { sinif: 'kt' }, p.katilim.map((k) => e('span', { sinif: 'etiket' + (sessiz(k) ? ' sessiz' : '') }, `${bul(k.oyun).ad}: ` + (k.ayrildi ? 'ayrıldı' : !k.katildi ? 'yarım' : `${Math.min(14, fark(yerel(k.katildi), v.bugun))}. gün, ${k.gunler.length} gün oynadı`)))), eksik(p),
      e('button', { sinif: 'btn sade', style: 'padding-left:0', onclick: (x) => { const d = x.currentTarget; if (!d.dataset.emin) { d.dataset.emin = 1; d.textContent = 'Eminim, kaydını sil'; return; } yaz({ tur: 'kisi_sil', no: p.no }, 'Kayıt silindi.'); } }, 'Kaydı sil'))) : e('div', { sinif: 'bos' }, e('h2', {}, 'Henüz testçi yok'), e('p', {}, 'Davet metnini Oyunlar\'dan kopyalayıp paylaş.'))]; }
  function giris(m) { $('#sekmeler').hidden = true; G.replaceChildren(e('form', { sinif: 'giriskutu', onsubmit: (x) => { x.preventDefault(); localStorage.setItem(AN, x.target.a.value.trim()); yukle(); } }, e('label', { for: 'a' }, 'Yönetim anahtarı'), e('input', { id: 'a', name: 'a', type: 'password', autocomplete: 'current-password', required: true }), m ? e('p', { style: 'margin-top:8px' }, m) : null, e('button', { sinif: 'btn genis', style: 'margin-top:14px' }, 'Aç'))); }
  function ciz() { const bek = v.notlar.filter((n) => !n.cozuldu && !n.yanit).length, S = [['oyunlar', 'Oyunlar', oyunlar], ['notlar', bek ? `Geri bildirim (${bek})` : 'Geri bildirim', notlar], ['kisiler', 'Testçiler', kisiler]]; $('#sekmeler').hidden = false;
    $('#sekmeler').replaceChildren(...S.map(([k, a]) => e('button', { sinif: 'sekme', role: 'tab', 'aria-selected': String(k === sek), onclick: () => { sek = k; ciz(); scrollTo(0, 0); } }, a))); G.replaceChildren(...S.find(([k]) => k === sek)[2]().flat().filter(Boolean)); }
  async function yukle() { if (!an()) return giris(); try { v = await rpc('test_yonetim', { p_anahtar: an() }); ciz(); } catch (x) { if (x.message === 'yetki_yok') { localStorage.removeItem(AN); giris('Anahtar yanlış, yeniden dene.'); } else G.replaceChildren(e('div', { sinif: 'bos' }, e('h2', {}, 'Bağlantı kurulamadı'), e('button', { sinif: 'btn', onclick: yukle }, 'Yeniden dene'))); } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && v && !document.activeElement?.closest?.('form')) yukle(); });
  yukle();
})();
