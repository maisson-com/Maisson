/* =========================================================
   MAISSON — site girişi yükleme ekranı
   - Korkmaz Batman preloader'ının Maisson uyarlaması
   - Her ana sayfa açılışında / yenilenmesinde ve ana sayfaya dönüşte çalışır
   - Kategori / ürün gibi diğer sayfalarda hiç görünmez
   - Önce karanlık zeminde yüzdelik halka; tamamlanınca MAISSON logosu ve slogan
   - JS kapalıysa veya prefers-reduced-motion açıksa görünmez
   ========================================================= */
(function () {
    "use strict";

    var isHome = /\/$/.test(window.location.pathname) || /\/index\.html$/i.test(window.location.pathname);
    if (!isHome) return;

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var baslangic = Date.now();
    var EN_AZ = 1500;
    var EN_FAZLA = 5000;
    var LOGO_BEKLE = 900;
    var CEVRE = 2 * Math.PI * 52;

    var dil = "tr";
    try { dil = window.localStorage.getItem("maissonLang") || "tr"; } catch (e) {}

    var metinler = {
        tr: {
            yukleniyor: "YÜKLENİYOR",
            slogan: "Özenle Dokunuldu,<br>Kaliteyle Sunuldu"
        },
        en: {
            yukleniyor: "LOADING",
            slogan: "Woven with Care,<br>Presented with Quality"
        },
        ar: {
            yukleniyor: "جار التحميل",
            slogan: "منسوج بعناية،<br>ومقدم بجودة عالية"
        }
    };
    var metin = metinler[dil] || metinler.tr;
    var arapca = dil === "ar";

    /* ---- Stil ---- */
    var stil = document.createElement("style");
    stil.textContent =
        "#msGirisPerde{position:fixed;inset:0;z-index:999999;background:#060606;overflow:hidden;" +
        "font-family:'Montserrat',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f4efe5;" +
        "display:flex;align-items:center;justify-content:center;opacity:1;visibility:visible;" +
        "transition:opacity .8s ease,visibility .8s ease;}" +
        "#msGirisPerde.ms-gizle{opacity:0;visibility:hidden;pointer-events:none;}" +
        "#msGirisPerde::before{content:'';position:absolute;inset:-22%;z-index:0;" +
        "background:" +
        "radial-gradient(45% 45% at 28% 28%, rgba(226,198,146,.16), transparent 62%)," +
        "radial-gradient(40% 40% at 72% 72%, rgba(143,120,80,.20), transparent 66%)," +
        "radial-gradient(30% 30% at 62% 18%, rgba(201,169,110,.10), transparent 70%);" +
        "animation:msGlow 14s ease-in-out infinite alternate;}" +
        "#msGirisPerde::after{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;" +
        "background:radial-gradient(circle at center, transparent 35%, rgba(0,0,0,.58) 100%);}" +
        "@keyframes msGlow{from{transform:scale(1);opacity:.7}to{transform:scale(1.14);opacity:1}}" +
        ".ms-ic{position:relative;z-index:2;display:grid;place-items:center;padding:0 18px;text-align:center;}" +
        ".ms-load,.ms-final{grid-area:1 / 1;display:flex;flex-direction:column;align-items:center;" +
        "justify-content:center;transition:opacity .55s ease,transform .55s ease,visibility .55s ease;}" +
        ".ms-load{gap:24px;opacity:1;visibility:visible;transform:scale(1);}" +
        ".ms-final{gap:16px;opacity:0;visibility:hidden;transform:scale(.92);pointer-events:none;}" +
        "#msGirisPerde.ms-logo .ms-load{opacity:0;visibility:hidden;transform:scale(.94);pointer-events:none;}" +
        "#msGirisPerde.ms-logo .ms-final{opacity:1;visibility:visible;transform:scale(1);}" +
        ".ms-marka{font-family:'Cinzel','Times New Roman',Georgia,serif;font-size:clamp(36px,5.2vw,68px);" +
        "font-weight:400;letter-spacing:.2em;text-indent:.2em;text-transform:uppercase;color:#f8f3e8;" +
        "line-height:1;text-shadow:0 2px 30px rgba(0,0,0,.35),0 0 38px rgba(201,169,110,.2);}" +
        ".ms-halka{position:relative;display:flex;align-items:center;justify-content:center;" +
        "width:clamp(126px,15vw,180px);aspect-ratio:1;}" +
        ".ms-svg{position:absolute;inset:0;width:100%;height:100%;}" +
        ".ms-svg-arc{transition:stroke-dashoffset .2s linear;}" +
        ".ms-don{position:absolute;inset:-15px;border-radius:50%;border:2px solid transparent;" +
        "border-top-color:#e2c692;border-right-color:rgba(226,198,146,.35);animation:msDon 2.4s linear infinite;}" +
        "@keyframes msDon{to{transform:rotate(360deg)}}" +
        ".ms-yuzde{position:relative;z-index:2;font-family:'Montserrat',system-ui,sans-serif;" +
        "font-size:clamp(29px,4vw,48px);font-weight:500;letter-spacing:-.02em;font-variant-numeric:tabular-nums;" +
        "color:#f4efe5;line-height:1;}" +
        ".ms-yuzde small{font-size:.42em;font-weight:600;color:#e2c692;margin-left:.06em;vertical-align:.12em;}" +
        ".ms-alt{display:inline-flex;align-items:baseline;font-size:clamp(11px,1.2vw,14px);font-weight:600;" +
        "letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;color:rgba(244,239,229,.62);}" +
        ".ms-noktalar{display:inline-flex;margin-left:.1em;}" +
        ".ms-noktalar i{font-style:normal;color:#e2c692;opacity:.25;animation:msNokta 1.5s infinite;}" +
        ".ms-noktalar i:nth-child(2){animation-delay:.2s}" +
        ".ms-noktalar i:nth-child(3){animation-delay:.4s}" +
        "@keyframes msNokta{0%,60%,100%{opacity:.25}30%{opacity:1}}" +
        ".ms-slogan{position:relative;margin-top:0;padding-top:20px;max-width:min(92vw,680px);" +
        "font-family:'Great Vibes','Tangerine','Allura',cursive;font-size:clamp(20px,2.4vw,32px);" +
        "font-weight:400;line-height:1.25;letter-spacing:.01em;text-transform:none;text-align:center;" +
        "color:#ecd7ad;-webkit-text-fill-color:transparent;" +
        "background-image:linear-gradient(100deg,#b99356 0%,#f7e4bb 28%,#d8b171 48%,#fff4d8 70%,#c9a96e 100%);" +
        "background-size:220% auto;-webkit-background-clip:text;background-clip:text;" +
        "filter:drop-shadow(0 0 18px rgba(201,169,110,.18));animation:msShimmer 6s linear infinite;}" +
        ".ms-slogan::before{content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);" +
        "width:64px;height:1px;background:linear-gradient(90deg,transparent,#e2c692,transparent);}" +
        "@keyframes msShimmer{0%{background-position:0% 50%}100%{background-position:200% 50%}}" +
        ".ms-ar .ms-alt,.ms-ar .ms-slogan{font-family:'Tajawal','Cairo',system-ui,sans-serif;" +
        "letter-spacing:normal;text-indent:0;}" +
        "@media (max-width:520px){.ms-load{gap:20px}.ms-final{gap:12px}" +
        ".ms-marka{font-size:clamp(30px,9.5vw,44px);letter-spacing:.16em;text-indent:.16em}" +
        ".ms-slogan{font-size:clamp(18px,5.4vw,24px);padding-top:16px}}" +
        "@media (prefers-reduced-motion: reduce){#msGirisPerde{display:none}}";
    (document.head || document.documentElement).appendChild(stil);

    /* ---- DOM ---- */
    var perde = document.createElement("div");
    perde.id = "msGirisPerde";
    perde.setAttribute("aria-hidden", "true");

    var ic = document.createElement("div");
    ic.className = "ms-ic" + (arapca ? " ms-ar" : "");

    var yuklemeKatmani = document.createElement("div");
    yuklemeKatmani.className = "ms-load";

    var finalKatmani = document.createElement("div");
    finalKatmani.className = "ms-final";

    ic.appendChild(yuklemeKatmani);
    ic.appendChild(finalKatmani);

    var marka = document.createElement("div");
    marka.className = "ms-marka";
    marka.textContent = "MAISSON";
    finalKatmani.appendChild(marka);

    var halka = document.createElement("div");
    halka.className = "ms-halka";

    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "ms-svg");
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.innerHTML =
        '<defs><linearGradient id="msGrad" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#8f7850"/>' +
        '<stop offset="35%" stop-color="#c9a96e"/>' +
        '<stop offset="65%" stop-color="#f0d8a5"/>' +
        '<stop offset="100%" stop-color="#e2c692"/>' +
        "</linearGradient></defs>" +
        '<circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="5"/>' +
        '<circle class="ms-svg-arc" cx="60" cy="60" r="52" fill="none" stroke="url(#msGrad)" ' +
        'stroke-width="5" stroke-linecap="round" transform="rotate(-90 60 60)" ' +
        'stroke-dasharray="' + CEVRE.toFixed(2) + '" stroke-dashoffset="' + CEVRE.toFixed(2) + '"/>';
    halka.appendChild(svg);

    var don = document.createElement("div");
    don.className = "ms-don";
    halka.appendChild(don);

    var yuzde = document.createElement("div");
    yuzde.className = "ms-yuzde";
    var yuzdeSayi = document.createElement("span");
    yuzdeSayi.textContent = "0";
    var yuzdeIsaret = document.createElement("small");
    yuzdeIsaret.textContent = "%";
    yuzde.appendChild(yuzdeSayi);
    yuzde.appendChild(yuzdeIsaret);
    halka.appendChild(yuzde);

    yuklemeKatmani.appendChild(halka);

    var alt = document.createElement("div");
    alt.className = "ms-alt";
    alt.innerHTML = metin.yukleniyor + '<span class="ms-noktalar"><i>.</i><i>.</i><i>.</i></span>';
    yuklemeKatmani.appendChild(alt);

    var sloganEl = document.createElement("div");
    sloganEl.className = "ms-slogan";
    sloganEl.innerHTML = metin.slogan;
    finalKatmani.appendChild(sloganEl);

    if (arapca) {
        alt.setAttribute("dir", "rtl");
        sloganEl.setAttribute("dir", "rtl");
    }

    perde.appendChild(ic);
    document.documentElement.appendChild(perde);

    var arc = svg.querySelector(".ms-svg-arc");

    /* ---- Gerçek yükleme durumu ---- */
    var hazirLoad = false;
    var zorla = false;
    var bitti = false;
    var logoGosterildi = false;
    var hedef = 0;
    var gosterilen = 0;

    window.addEventListener("load", function () { hazirLoad = true; });
    setTimeout(function () { zorla = true; }, EN_FAZLA);

    function resimDurumu() {
        var r = document.images || [];
        var n = 0, t = 0;
        for (var i = 0; i < r.length; i++) {
            var im = r[i];
            if (im.loading === "lazy" && !im.complete) continue;
            n++;
            if (im.complete) t++;
        }
        return { t: t, n: n };
    }

    function icerikYerlesti() {
        if (!document.body) return false;
        var kategoriler = document.querySelector("#dynamicCategories");
        var urunler = document.querySelector("#dynamicProducts");
        return !!(kategoriler && urunler && kategoriler.children.length > 0 && urunler.children.length > 0);
    }

    var icerikHazirZamani = 0;

    function hesapla() {
        var y = 8;
        if (document.readyState === "interactive") y = 42;
        if (document.readyState === "complete") y = 58;

        var r = resimDurumu();
        if (r.n > 0) y = Math.max(y, 32 + (r.t / r.n) * 28);

        if (icerikYerlesti()) {
            if (!icerikHazirZamani) icerikHazirZamani = Date.now();
            y = Math.max(y, 88);
            if (Date.now() - icerikHazirZamani > 320) y = 100;
        }

        if (hazirLoad) y = Math.max(y, 95);
        if (zorla) y = 100;

        hedef = Math.max(hedef, Math.min(100, y));
    }

    function ciz() {
        var oran = gosterilen / 100;
        arc.setAttribute("stroke-dashoffset", (CEVRE * (1 - oran)).toFixed(2));
        yuzdeSayi.textContent = String(gosterilen);
    }

    function gosterLogo() {
        if (logoGosterildi || bitti) return;
        logoGosterildi = true;
        perde.classList.add("ms-logo");
        setTimeout(bitir, LOGO_BEKLE);
    }

    function bitir() {
        if (bitti) return;
        bitti = true;
        perde.classList.add("ms-gizle");
        setTimeout(function () {
            if (perde.parentNode) perde.parentNode.removeChild(perde);
            if (stil.parentNode) stil.parentNode.removeChild(stil);
        }, 900);
    }

    ciz();

    var dongu = setInterval(function () {
        hesapla();

        var fark = hedef - gosterilen;
        gosterilen += Math.max(1, Math.ceil(fark * 0.2));
        if (gosterilen > hedef) gosterilen = hedef;
        if (gosterilen > 100) gosterilen = 100;

        ciz();

        if (gosterilen >= 100 && hedef >= 100) {
            clearInterval(dongu);
            var gecen = Date.now() - baslangic;
            var bekle = Math.max(0, EN_AZ - gecen);
            setTimeout(gosterLogo, bekle + 150);
        }
    }, 65);
})();
