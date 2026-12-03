# Footprint

> **Diller:** [English](../../README.md) | [Español](README.es.md) | [Português (Brasil)](README.pt-BR.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Italiano](README.it.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [हिन्दी](README.hi.md) | [Bahasa Indonesia](README.id.md) | Türkçe | [العربية](README.ar.md)

Gerçek ayak uzunluğunu milimetre cinsinden hesaplayan ve aynı numaranın her marka ile ölçekte aynı olmadığını bilen ayakkabı numarası dönüştürücü.

Çoğu dönüştürücü US 9’u doğrudan EU 42’ye çevirir. Bu yalnızca bir tahmindir; Avrupa ölçeği yarımlarla, ABD ve BK ölçekleri inçin üçte biriyle ilerler. Footprint numarayı gerçek ayak uzunluğuna çevirip diğer tüm ölçeklerde karşılığını okur ve birden fazla numarayı kapsayan aralıkları açıkça gösterir.

## Neler yapar

- **Herkes için:** erkek, kadın, çocuk (Brannock ve mağaza numaraları) ve uniseks.
- **Tüm sistemler:** ABD (US), Birleşik Krallık (UK), Avrupa (EU), santimetre, inç, Brezilya (BR) ve Japonya (JP / Mondopoint).
- **Numaradan veya ayak uzunluğundan:** iki yönden de aynı kesin yanıtı verir.
- **Çevrimdışı kamera ölçümü:** kağıt üzerinde ayağın yanında banka kartıyla çekilen fotoğraf telefonda ~1–2 mm hassasiyetle ölçülür; topuk ve parmak işaretleri elle taşınabilir.
- **126 marka:** 38 markanın kendi sitesinden alınmış resmi tablosu (MIT lisanslı Stride projesi, adres ve tarih bilgisiyle), diğerleri piyasa tablosunu (Zappos) kullanır.
- **Markalar arası karşılaştırma:** tek bir ayak için tüm markaların yanıtları ve farkları bir arada.
- **Yazdırılabilir kalibrasyon kağıdı:** 10 mm ızgara ve köşelerde dört siyah işaret içeren PDF.
- **Hane profilleri:** iki ayak ölçüsü, giyilen numaralar ve etiket fotoğrafları yerel olarak saklanır (`play` sürümünde isteğe bağlı bulut eşitleme ile).
- **Telefondan hiçbir şey çıkmaz:** sıfır reklam, sıfır izleyici, %100 çevrimdışı `foss` sürümü.

## Testler ve çalıştırma

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run e2e
```

- Android paketi: `app.footprint.size`
- Gizlilik Politikası: [PRIVACY_POLICY.tr.md](PRIVACY_POLICY.tr.md)
