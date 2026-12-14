(function () {
  "use strict";

  var ayar = window.EKIP_AYARLARI || {};
  var sabimAdresi = ayar.sabimAdresi || "https://sabim.gov.tr/tesekkur/";
  var hazirTesekkur = (ayar.hazirTesekkur || "").slice(0, 500);

  var mesajAlani = document.getElementById("mesaj");
  var sayac = document.getElementById("karakterSayaci");
  var durum = document.getElementById("durum");
  var adimlar = document.getElementById("adimlar");
  var panoYardimci = document.getElementById("panoYardimci");

  function metin(deger) {
    return String(deger || "").trim();
  }

  function kurumAdi() {
    return metin(ayar.kurumAdi) || "112 Acil Sağlık Hizmetleri";
  }

  function personelAdi() {
    return metin(ayar.personelAdi) || metin(ayar.ekipAdi) || "PDN 8 Ambulans Ekibi";
  }

  function ekipAdi() {
    return metin(ayar.ekipAdi) || personelAdi();
  }

  function guncelMesaj() {
    var yazilan = metin(mesajAlani.value);
    return yazilan || hazirTesekkur;
  }

  function sayaciGuncelle() {
    sayac.textContent = mesajAlani.value.length + "/500";
    document.getElementById("mesajOnizleme").textContent = guncelMesaj();
  }

  function durumuYaz(yazi, hata) {
    durum.textContent = yazi;
    durum.style.color = hata ? "#9b2c1a" : "";
  }

  function eskiYontemleKopyala(yazi) {
    panoYardimci.value = yazi;
    panoYardimci.style.opacity = "1";
    panoYardimci.style.width = "12px";
    panoYardimci.style.height = "12px";
    panoYardimci.focus();
    panoYardimci.select();
    panoYardimci.setSelectionRange(0, yazi.length);
    var basarili = false;
    try {
      basarili = document.execCommand("copy");
    } catch (err) {
      basarili = false;
    }
    panoYardimci.style.opacity = "0";
    panoYardimci.style.width = "1px";
    panoYardimci.style.height = "1px";
    return basarili;
  }

  function kopyala(yazi) {
    if (!yazi) {
      return Promise.resolve(false);
    }
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(yazi).then(function () {
        return true;
      }).catch(function () {
        return eskiYontemleKopyala(yazi);
      });
    }
    return Promise.resolve(eskiYontemleKopyala(yazi));
  }

  function kopyalaVeBildir(yazi, basariYazisi) {
    return kopyala(yazi).then(function (ok) {
      if (ok) {
        durumuYaz(basariYazisi);
      } else {
        durumuYaz("Kopyalama bu tarayıcıda otomatik yapılamadı. Metni seçip kopyalayın.", true);
      }
      return ok;
    });
  }

  function alanlariDoldur() {
    document.getElementById("ekipAdi").textContent = ekipAdi();
    document.getElementById("kurumAdi").textContent = kurumAdi();
    document.getElementById("personelAdi").textContent = personelAdi();
    document.getElementById("hazirMetin").textContent = hazirTesekkur;
    document.getElementById("sabimBtn").href = sabimAdresi;
    document.getElementById("sabimTekrar").href = sabimAdresi;
    mesajAlani.value = hazirTesekkur;
    sayaciGuncelle();
  }

  document.getElementById("hazirKullan").addEventListener("click", function () {
    mesajAlani.value = hazirTesekkur;
    sayaciGuncelle();
    mesajAlani.focus();
    durumuYaz("Hazır teşekkür metni yerleştirildi. İsterseniz düzenleyebilirsiniz.");
  });

  mesajAlani.addEventListener("input", sayaciGuncelle);

  document.getElementById("mesajKopyala").addEventListener("click", function () {
    kopyalaVeBildir(guncelMesaj(), "Teşekkür mesajı kopyalandı.");
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    btn.addEventListener("click", function () {
      var tur = btn.getAttribute("data-copy");
      if (tur === "kurum") {
        kopyalaVeBildir(kurumAdi(), "Kurum adı kopyalandı. SABİM formundaki kurum alanına yapıştırın.");
      } else if (tur === "personel") {
        kopyalaVeBildir(personelAdi(), "Sağlık çalışanı adı kopyalandı. SABİM formundaki ilgili alana yapıştırın.");
      } else {
        kopyalaVeBildir(guncelMesaj(), "Teşekkür mesajı kopyalandı. SABİM formundaki mesaj alanına yapıştırın.");
      }
    });
  });

  document.getElementById("sabimBtn").addEventListener("click", function () {
    var mesaj = guncelMesaj();
    adimlar.hidden = false;
    kopyala(mesaj).then(function (ok) {
      if (ok) {
        durumuYaz("Mesaj kopyalandı. SABİM formunda mesaj alanına yapıştırın.");
      } else {
        durumuYaz("Form açılıyor. Mesajı bu sayfadan kopyalayıp SABİM alanına yapıştırın.", true);
      }
    });
  });

  alanlariDoldur();
})();
