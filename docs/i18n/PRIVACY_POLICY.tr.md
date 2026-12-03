# Footprint — Gizlilik Politikası

**Son Güncelleme:** 2026-12-03 · **Paket Kimliği:** `app.footprint.size`

> **Diller:** [English](../../PRIVACY_POLICY.md) | [Español](PRIVACY_POLICY.es.md) | [Português (Brasil)](PRIVACY_POLICY.pt-BR.md) | [Français](PRIVACY_POLICY.fr.md) | [Deutsch](PRIVACY_POLICY.de.md) | [Italiano](PRIVACY_POLICY.it.md) | [日本語](PRIVACY_POLICY.ja.md) | [한국어](PRIVACY_POLICY.ko.md) | [简体中文](PRIVACY_POLICY.zh-CN.md) | [हिन्दी](PRIVACY_POLICY.hi.md) | [Bahasa Indonesia](PRIVACY_POLICY.id.md) | Türkçe | [العربية](PRIVACY_POLICY.ar.md)

## 1. Önce Cihaz İçi Depolama ve Kamera Ölçümü
Tüm numara dönüşümleri, standart ve marka tablosu sorguları, hane profilleri ve kamerayla ayak ölçümü cihazınızda **%100 yerel** olarak çalışır. Ayak ölçmek için çekilen fotoğraflar yalnızca yerel bellekte işlenir ve **asla telefonunuzdan dışarı çıkmaz**.

## 2. Sıfır Reklam ve Sıfır İzleyici
Footprint **reklam SDK’sı**, **davranışsal analitik** ve **üçüncü taraf izleme kütüphanesi** içermez.

## 3. Açık Kaynak Çevrimdışı Mod (`foss` Sürümü)
Açık kaynaklı `foss` derlemesi (F-Droid, IzzyOnDroid ve GitHub Releases üzerinden dağıtılır) tüm Google Play Hizmetleri ve Firebase SDK’larını kaldırır. Siz manuel olarak JSON yedeği veya kalibrasyon PDF’i dışa aktarmadığınız sürece tüm veriler yalnızca cihazınızda kalır.

## 4. İsteğe Bağlı Bulut Eşitleme (`play` Sürümü)
Hesap girişi tamamen isteğe bağlıdır. Google Play derlemesinde Google veya E-posta ile giriş yaparsanız yalnızca e-posta adresiniz, görünen adınız, kayıtlı hane profilleriniz (eklediğiniz isteğe bağlı ayakkabı etiketi fotoğraflarıyla) ve özel marka tablolarınız yalıtılmış Footprint çalışma alanınıza (Auth kiracısı `footprint-size-bfe7d`, Firestore veritabanı `footprint`) eşitlenir. **Ayak ölçüm fotoğrafları asla yüklenmez.** **Ayarlar**’dan dilediğiniz zaman çıkış yapabilir veya bulut hesabınızı kalıcı olarak silebilirsiniz.

## 5. Yerel Depolama Kontrolü ve Veri Taşınabilirliği
- **Ayarlar -> Veri ve Gizlilik** bölümünden tam çevrimdışı JSON yedeklerini dışa aktarın ve geri yükleyin.
- Tek dokunuşla yerel ölçüm geçmişini temizleyin.
- Uygulama içinden bulut hesabınızı ve eşitlenmiş verileri kalıcı olarak silin.

## 6. Beden Rehberi Sorumluluk Reddi
Footprint, yayınlanmış standartları (ISO 9235, ISO 2816, Brannock) ve marka tablolarını rehber olarak kullanır. Nihai uyum genişliğe, ayak yapısına ve üretici kalıplarına göre değişebilir.
