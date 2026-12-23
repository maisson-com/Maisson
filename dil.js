import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, set, onValue, push } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// ============================================
// FIREBASE AYARLARI
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyB_QgwlRfonAj3PyA3QWEeHZ0qINi9I8Cw",
  authDomain: "maisson-fb7ae.firebaseapp.com",
  databaseURL: "https://maisson-fb7ae-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "maisson-fb7ae",
  storageBucket: "maisson-fb7ae.firebasestorage.app",
  messagingSenderId: "1041887335858",
  appId: "1:1041887335858:web:92f88a256991e19d85c0ab"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Global Firebase fonksiyonları
window.firebaseDB = database;
window.firebaseRef = ref;
window.firebaseSet = set;
window.firebaseOnValue = onValue;
window.firebasePush = push;

// ============================================
// KATEGORİ ADLARI (TR / EN / AR)
// ============================================
const CATEGORY_LABELS = {
    sweat: { tr: "Sweatshirt", en: "Sweatshirt", ar: "سويت شيرت" },
    tisort: { tr: "Tişört", en: "T-Shirt", ar: "تي شيرت" },
    mont: { tr: "Mont & Ceket", en: "Coats & Jackets", ar: "معاطف وسترات" },
    corap: { tr: "Çorap", en: "Socks", ar: "جوارب" },
    indirim: { tr: "İndirimler", en: "Sale", ar: "تخفيضات" }
};
const CATEGORY_FALLBACK = { tr: "Koleksiyon", en: "Collection", ar: "المجموعة" };

window.maissonCategoryLabels = function (type) {
    return CATEGORY_LABELS[type] || CATEGORY_FALLBACK;
};

window.maissonCategoryLabel = function (type) {
    const labels = window.maissonCategoryLabels(type);
    const lang = localStorage.getItem('maissonLang') || 'tr';
    return labels[lang] || labels.tr;
};

// ============================================
// DİL DEĞİŞTİRME
// ============================================
function changeLang(lang, btn) {
    if (btn) {
        document.querySelectorAll('.lang-selector button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }
    localStorage.setItem('maissonLang', lang);
    applyLanguage(lang);
}

function applyLanguage(lang) {
    // Sayfa yönünü (RTL) ayarla
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    if (lang === 'ar') {
        document.body.classList.add('rtl');
    } else {
        document.body.classList.remove('rtl');
    }

    // Sayfadaki tüm data-* etiketlerini güncelle
    document.querySelectorAll('[data-tr], [data-en], [data-ar]').forEach(el => {
        const translatedText = el.getAttribute(`data-${lang}`);
        if (translatedText !== null && translatedText !== '') {
            el.textContent = translatedText;
        }
    });

    // Input placeholder'ları
    document.querySelectorAll('[data-placeholder-tr], [data-placeholder-en], [data-placeholder-ar]').forEach(el => {
        const translated = el.getAttribute(`data-placeholder-${lang}`);
        if (translated !== null && translated !== '') el.setAttribute('placeholder', translated);
    });

    // aria-label çevirileri
    document.querySelectorAll('[data-aria-tr], [data-aria-en], [data-aria-ar]').forEach(el => {
        const translated = el.getAttribute(`data-aria-${lang}`);
        if (translated !== null && translated !== '') el.setAttribute('aria-label', translated);
    });

    // Alt metin çevirileri
    document.querySelectorAll('[data-alt-tr], [data-alt-en], [data-alt-ar]').forEach(el => {
        const translated = el.getAttribute(`data-alt-${lang}`);
        if (translated !== null && translated !== '') el.setAttribute('alt', translated);
    });

    // Dil butonlarının aktifliği
    document.querySelectorAll('.lang-selector button').forEach(btn => {
        const isActive = btn.textContent.trim().toLowerCase() === lang;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
}

// ============================================
// TEMA DEĞİŞTİRME
// ============================================
function toggleTheme() {
    const body = document.body;
    const icon = document.getElementById('themeIcon');

    if (body.classList.contains('light-mode')) {
        body.classList.remove('light-mode');
        localStorage.setItem('maissonTheme', 'dark');
        if (icon) icon.textContent = '🌙';
    } else {
        body.classList.add('light-mode');
        localStorage.setItem('maissonTheme', 'light');
        if (icon) icon.textContent = '☀️';
    }
}

// ============================================
// ORTAK ARAYÜZ DAVRANIŞLARI
// ============================================
let headerElement = null;

function syncHeaderHeight() {
    const header = document.querySelector('header');
    if (!header) return;
    headerElement = header;
    document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
}

function initHeaderBehaviour() {
    const header = document.querySelector('header');
    if (!header) return;
    headerElement = header;

    syncHeaderHeight();

    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(syncHeaderHeight);
        observer.observe(header);
    }
    window.addEventListener('load', syncHeaderHeight);

    const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 16);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const menuToggle = header.querySelector('.menu-toggle');
    if (menuToggle) {
        const closeMenu = () => {
            header.classList.remove('nav-open');
            menuToggle.setAttribute('aria-expanded', 'false');
        };

        menuToggle.addEventListener('click', () => {
            const isOpen = header.classList.toggle('nav-open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        header.querySelectorAll('nav a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeMenu();
        });

        document.addEventListener('click', event => {
            if (header.classList.contains('nav-open') && !header.contains(event.target)) closeMenu();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 900) closeMenu();
        });

        window.__maissonCloseMenu = closeMenu;
    }

    // Arama formları: alt sayfalarda ana sayfadaki ürün sonuçlarına gider.
    document.querySelectorAll('form.search-center').forEach(form => {
        form.addEventListener('submit', event => {
            if (typeof window.__maissonCloseMenu === 'function') window.__maissonCloseMenu();

            const onHomePage = !!document.querySelector('.hero-video');
            if (onHomePage) return; // Ana sayfadaki inline script filtrelemeyi yönetir.

            event.preventDefault();
            const input = form.querySelector('input[name="q"]');
            const query = input ? input.value.trim() : '';
            const target = new URL('index.html', window.location.href);
            if (query) target.searchParams.set('q', query);
            target.hash = 'products';
            window.location.href = target.toString();
        });
    });

    // Arama kutusundaki temizleme butonları
    document.querySelectorAll('.search-clear').forEach(button => {
        const form = button.closest('form');
        const input = form ? form.querySelector('input[type="search"]') : null;
        if (!input) return;

        const syncClearButton = () => {
            button.hidden = !input.value;
        };

        input.addEventListener('input', syncClearButton);
        button.addEventListener('click', () => {
            input.value = '';
            syncClearButton();
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.focus();
        });
        syncClearButton();
    });
}

// ============================================
// SAYFA YÜKLENDİĞİNDE HAFIZAYI UYGULA
// ============================================
document.addEventListener('DOMContentLoaded', function () {
    // 1. Dili Uygula
    const savedLang = localStorage.getItem('maissonLang') || 'tr';
    applyLanguage(savedLang);

    // 2. Temayı Uygula
    const savedTheme = localStorage.getItem('maissonTheme') || 'dark';
    const icon = document.getElementById('themeIcon');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        if (icon) icon.textContent = '☀️';
    } else {
        document.body.classList.remove('light-mode');
        if (icon) icon.textContent = '🌙';
    }

    // 3. Ortak header / menü / arama davranışları
    initHeaderBehaviour();
});

// Fonksiyonları HTML dosyalarından çağrılabilir yap
window.changeLang = changeLang;
window.toggleTheme = toggleTheme;
window.applyLanguage = applyLanguage;
