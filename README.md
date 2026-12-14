# PDN 8 NFC Hasta Geri Bildirim

112 Acil Sağlık Ekibi / PDN 8 ambulans ekibi için basit, mobil öncelikli hasta geri bildirim sayfası.

Hasta, NFC etiketi veya QR kod ile bu sayfayı açar. Hazır teşekkür metnini kullanabilir veya kendi mesajını yazabilir. Sayfa mesajı panoya kopyalar ve Sağlık Bakanlığı SABİM teşekkür formuna yönlendirir.

Bu proje arka uç, veritabanı, üyelik veya yönetim paneli kullanmaz. Hasta adı, telefon numarası veya sağlık verisi toplanmaz.

## SABİM entegrasyonu

Resmî form: [https://sabim.gov.tr/tesekkur/](https://sabim.gov.tr/tesekkur/)

Form alanları:

- `institution`: Teşekkür Etmek İstediğiniz Kurum İsmi
- `staff_name`: Teşekkür Etmek İstediğiniz Sağlık Çalışanı Adı Soyadı
- `message`: Teşekkür Mesajınız (en fazla 500 karakter)
- `name` ve `phone`: hastanın kendisinin girdiği zorunlu alanlar
- `kvkk`: hastanın kendisinin vermesi gereken onay

İnceleme sonucu: kurum adı, sağlık çalışanı adı ve teşekkür mesajı URL parametresi, hash veya sayfadaki JavaScript ile önceden doldurulamıyor. Desteklenen bir ön doldurma yöntemi olmadığı için kopyalama ve yönlendirme yöntemi kullanılır.

Güvenlik mekanizmaları aşılmaz. Form, bu siteden otomatik gönderilmez. Gönderim resmî SABİM sayfasında, hasta tarafından yapılır.

## Personel bilgilerini değiştirme

`config.js` dosyasını açın ve şu alanları düzenleyin:

```js
window.EKIP_AYARLARI = {
  kurumAdi: "112 Acil Sağlık Hizmetleri",
  personelAdi: "PDN 8 Ambulans Ekibi",
  ekipAdi: "PDN 8 Ambulans Ekibi",
  hazirTesekkur: "PDN 8 ambulans ekibine, acil durumda gösterdiğiniz hızlı müdahale, ilgi ve nezaket için teşekkür ederim.",
  sabimAdresi: "https://sabim.gov.tr/tesekkur/"
};
```

- `kurumAdi`: SABİM kurum alanına kopyalanacak ad
- `personelAdi`: SABİM sağlık çalışanı alanına kopyalanacak ad
- `ekipAdi`: sayfanın üstünde görünen ekip adı
- `hazirTesekkur`: hazır kısa teşekkür metni, en fazla 500 karakter

Kaydettikten sonra dosyaları yeniden yayınlayın.

## Yerel çalıştırma

Klasörde:

```bash
python -m http.server 8765
```

Tarayıcıda `http://localhost:8765` adresini açın.

## Vercel yayını

Proje yalnızca statik HTML, CSS ve JavaScript dosyalarından oluşur. Vercel’de derleme adımı gerekmez.

```bash
npx vercel --prod
```

Vercel proje ayarlarında Framework Preset olarak Other seçilebilir. Output Directory kök klasördür.

## Yayın adresleri

- Vercel: [https://pdn8-nfc-geri-bildirim.vercel.app/](https://pdn8-nfc-geri-bildirim.vercel.app/)
- Yazdırılabilir QR sayfası: [https://pdn8-nfc-geri-bildirim.vercel.app/qr.html](https://pdn8-nfc-geri-bildirim.vercel.app/qr.html)
- Kaynak kod: [https://github.com/metaveys/pdn8-nfc-geri-bildirim](https://github.com/metaveys/pdn8-nfc-geri-bildirim)

## QR kod

Yayın adresi `https://pdn8-nfc-geri-bildirim.vercel.app/` için `qr.png` dosyası oluşturulmuştur. Yazdırılabilir görünüm `qr.html` sayfasındadır.

![PDN 8 geri bildirim QR kodu](qr.png)

## NFC Tools ile etikete URL yazma

1. Android veya iPhone’a **NFC Tools** uygulamasını yükleyin.
2. Uygulamayı açın ve **Yaz** / **Write** sekmesine geçin.
3. **Kayıt ekle** / **Add a record** seçeneğine dokunun.
4. **URL / URI** kaydını seçin.
5. Şu yayın adresini olduğu gibi yapıştırın: `https://pdn8-nfc-geri-bildirim.vercel.app/`
6. **Yaz** / **Write** düğmesine dokunun.
7. NFC etiketini telefonun arkasına yaklaştırın ve yazma bitene kadar bekleyin.
8. İsterseniz **Diğer** / **Other** bölümünden etiketi kilitleyin. Kilitlenen etiket yeniden yazılamaz.
9. Etiketi okutarak sayfanın açıldığını doğrulayın.

iPhone’da NFC yazma için uygulamanın NFC izni vermesi gerekir. Etiket, telefonun üst arka kısmına yakın tutulmalıdır. Android’de NFC ayarlardan açık olmalıdır.

Etiket ambulans içinde metal yüzeye yapıştırılacaksa metal uyumlu (on-metal) NFC etiketi kullanın. Normal etiketler metal üzerinde okunmayabilir.

## Gizlilik

Sayfa hasta adı, telefon numarası veya sağlık verisi istemez ve kaydetmez. Bu bilgiler yalnızca resmî SABİM formunda, hastanın kendisi tarafından girilir.
