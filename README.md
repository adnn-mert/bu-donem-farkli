# Bu Dönem Farklı

Her dönem kusursuz bir plan yapıp hiçbir maddesine başlayamayan bir öğrencinin 4 dakika 16 saniyelik tebeşir filmi.

Çizim, animasyon, ışık, müzik ve ses kodla üretildi. Hazır ya da üretilmiş görsel, model ve ses dosyası yok. Kodu Opus 5.6 yazdı.

[![Bu Dönem Farklı](gorsel/kapak.jpg)](https://github.com/adnn-mert/bu-donem-farkli/releases/latest)

> **Referans:** Bu film, Avenox'un [avenoxai/tebesir](https://github.com/avenoxai/tebesir) filmi sayesinde var. Tamamı kodla yapılmış bir tebeşir filmi fikrini orada gördük, çok beğendik ve referans aldık. Önce onu izle, emeği çok.

*English: a 4-minute, code-only chalk film about a student who makes the perfect plan every semester and never starts it. Download `index.html` and open it in Chrome, or get the video from Releases. On-screen text is Turkish. Inspired by [avenoxai/tebesir](https://github.com/avenoxai/tebesir).*

## Hemen izle

- **Video:** [Releases](https://github.com/adnn-mert/bu-donem-farkli/releases/latest) sayfasında Full HD ve telefon için 720p.
- **Tarayıcıda canlı:** [index.html](index.html) dosyasını indir, Chrome'da aç. Yaklaşık 7,5 MB, internet gerekmez. Video değil, film o anda çiziliyor. Yavaş bilgisayarda yoğun sahneler takılabilir.

| Tuş | Ne yapar |
|---|---|
| Tık ya da boşluk | Başlatır, durdurur |
| Sağ ve sol ok | 5 saniye sarar |
| F | Tam ekran |

Kulaklıkla daha iyi.

## Bir cümleden bir sahneye

Hikayeyi ben anlattım: bir öğrencinin bir dönemi, düz cümlelerle. Sahnelerin nasıl görüneceğini söylemedim. Aşağıda solda benim verdiğim fikir, sağda Claude'un ondan çıkardığı var.

### "Hepsi."

**Fikir:** Sınavdan önceki gece konuyu yapay zekaya anlattırmak.

**Çıkan:** Çocuk yazıyor, Claude soruyor: "hangi konu?" Cevap: "hepsi." Claude ekranda tek başına kalıyor, iki kere göz kırpıyor. Çocuk mahcup mahcup sırıtıyor. "tamam. otur." Sonra TURBO.

![Hepsi sahnesi](gorsel/hepsi.webp)

### Diğerleri

| Verdiğim fikir | Filmdeki hali | |
|---|---|---|
| Hevesle başlayıp o hevesi sürdürememek | Hoodie'nin sarısı heves seviyesi. Planda dolu, boş günlerde renksiz, turboda alev alev. Filmde hiç açıklanmıyor. | ![Sıfır](gorsel/sifir.jpg) |
| Uyumayı çok sevmek | Kemiksiz bir kol. Yorganın altından uzanıp alarmı her seferinde daha uyuşuk erteliyor. | ![Alarm](gorsel/alarm.jpg) |
| Saatlerce telefonda kaydırmak | Bitmeyen bir kedi videosu, kareleşen gözler, çeliğe dönen başparmak. Her kaydırmada takvimden bir gün uçuyor. | ![Kaydırma](gorsel/scroll.jpg) |
| Kütüphanede uyuyup sabah derse girmek | Derste dimdik oturuyor. Gözleri kapalı göz kapaklarına kalemle çizilmiş. | ![Ders](gorsel/ders.jpg) |
| Aileyi ihmal edip boşluğu arkadaşlarla doldurmak | Göğsünde annesinin evi şeklinde bir delik. Arkadaşları kendi renklerini dolduruyor, renkler akıp gidiyor. | ![Boşluk](gorsel/bosluk.jpg) |
| Döngüyü fark edip çıkamamak | Çemberden atlayıp düz bir çizgide yürüyor. Tebeşir o çizgiyi önünde büküp yeni bir çember yapıyor. | ![Döngü](gorsel/dongu.jpg) |
| Eve dönüp kafa dinlemek | Silgi film boyunca iz bırakıyor, tahta giderek kirleniyor. Onu ilk kez gerçekten temizleyen, annesinin ıslak bezi. | ![Bez](gorsel/bez.jpg) |
| Yeni dönemde her şeyin baştan başlaması | Filmde hiçbir plan kutusuna tik atılmıyor. İlk tik son sahnede: "annemi ara". | ![Tik](gorsel/tik.jpg) |

### Son: iş başa düştü

Son şaka karşılıklı çıktı. İlk sürüm gülüşte kesiliyordu, erken bitti dedim. Claude boş sandalyeyi, aralık kapıdan sızan parti ışığını ve kapanan çemberi ekledi. Ben de o çember Claude'a dönüşsün, "gene bana kaldı" der gibi iç çeksin istedim. Kapanan gözünün geriye kalan çizgisi, son yazının alt çizgisi oldu.

![İç çekiş](gorsel/ic-cekis.webp)

## Ne kadar tuttu

| | |
|---|---|
| Model | Yalnızca Claude Opus 5.6, xhigh. Alt ajanlar da aynı. |
| Düzen | 1 ana oturum + 5 alt ajan (4'ü sahneler, 1'i müzik ve ses) |
| Süre | İlk tam sürüm yaklaşık 70 dakika, üç düzeltmeyle son hali yaklaşık 1 saat 40 dakika. Benim izleyip düşündüğüm süre dahil. |
| Modelin toplam çalışması | 2 saat 22 dakika (ajanlar aynı anda çalıştığı için geçen süreden uzun) |
| API karşılığı | Yaklaşık 54 dolar. Tahmin, abonelikte ayrıca ödenmedi. |
| Çıktı | 1 milyon token |
| Girdi | 39 bin token |
| Önbellek okuma | 75,2 milyon token |
| Önbelleğe yazma | 3,3 milyon token |
| Alt ajanların payı | Kullanımın yaklaşık %68'i |

Claude Pro planında, 2 kat limit promosyonu açıkken (Aralık 2026) 5 saatlik limitin yaklaşık %80'ini, haftalık limitin yaklaşık %10-20'sini yedi. Promosyon yokken 5 saatlik pencereye sığmayabilir.

## Klasörler

| Yer | İçinde ne var |
|---|---|
| `STORY.md` | Senaryo: sahneler, saniyeler, sözler ve ajanların uyduğu kurallar (İngilizce) |
| `film/scenes/` | Her sahne bir dosya, yanında ses işaretleri (`.cues.json`) |
| `film/pen.js` | Tebeşir kalemi ve tek çizgilik el yazısı |
| `film/engine.js` | Tahta, tebeşir dokusu, ışık, silgi, ıslak bez, eski izler (WebGL) |
| `film/actor.js`, `film/props.js` | Karakterler ve eşyalar |
| `film/timeline.js` | Sahne süreleri (96 BPM, bir ölçü 2,5 saniye) |
| `audio/` | Müziği ve efektleri üreten Python kodu |
| `tools/` | Önizleme, film kaydı, tek dosyaya paketleme |

## Kaynaktan üret

Google Chrome ve Python gerekir. Windows'ta denendi.

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python audio/build.py                            # müzik ve sesler
.\.venv\Scripts\python tools/render.py                           # film, out/ klasörüne
.\.venv\Scripts\python tools/pack.py                             # tek dosyalık index.html
.\.venv\Scripts\python tools/shot.py --scene friends --every 1   # bir sahnenin kareleri
```

## Teşekkür

En büyük teşekkür Avenox'a. [avenoxai/tebesir](https://github.com/avenoxai/tebesir) bu işin referansı: kara tahta, kendi kendine yazan tebeşir, pencereden vuran ışık, iz bırakan silgi ve "her şey kodla" fikri oradan geliyor. Bu sayfanın düzeninde de onun reposunu örnek aldık. Hikaye, karakterler ve kod bu film için sıfırdan yapıldı.

Claude, Anthropic'in markasıdır. Bu bir hayran işi, Anthropic ile resmi bir bağı yok.

## Lisans

[MIT](LICENSE)
