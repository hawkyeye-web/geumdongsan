/* 금동산공인중개사사무소 홈페이지 스크립트
   - 모바일 메뉴 열기/닫기
   - 스크롤 시 헤더 그림자
   - 현재 섹션 메뉴 표시
   - 화면에 들어올 때 부드럽게 나타나기(모션 감소 설정 시 생략)
   - 저작권 연도 표시
*/
(function () {
    'use strict';

    var doc = document;
    var root = doc.documentElement;

    /* 모바일 메뉴 ------------------------------------------------------- */
    var toggle = doc.querySelector('.nav-toggle');
    var nav = doc.getElementById('site-nav');

    if (toggle && nav) {
        var closeNav = function () {
            nav.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', '메뉴 열기');
        };

        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
        });

        nav.addEventListener('click', function (e) {
            if (e.target.closest('a')) closeNav();
        });

        doc.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('is-open')) {
                closeNav();
                toggle.focus();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 1000) closeNav();
        });
    }

    /* 헤더 그림자 ------------------------------------------------------- */
    var header = doc.querySelector('.site-header');

    if (header) {
        var onScroll = function () {
            header.classList.toggle('is-scrolled', window.scrollY > 8);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    /* 현재 섹션 표시 ----------------------------------------------------- */
    var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.site-nav a[href^="#"]'));
    var sections = navLinks
        .map(function (a) { return doc.querySelector(a.getAttribute('href')); })
        .filter(Boolean);

    if (sections.length && 'IntersectionObserver' in window) {
        var setActive = function (id) {
            navLinks.forEach(function (a) {
                var on = a.getAttribute('href') === '#' + id;
                a.style.color = on ? 'var(--navy)' : '';
                a.style.fontWeight = on ? '700' : '';
            });
        };

        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

        sections.forEach(function (s) { spy.observe(s); });
    }

    /* 등장 효과 --------------------------------------------------------- */
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion && 'IntersectionObserver' in window) {
        var targets = doc.querySelectorAll(
            '.section-head, .area-card, .check-card, .step, .about-copy, .about-panel, ' +
            '.fee-body, .summary-text, .summary-facts li, .contact-card, .faq-item, .cards-frame'
        );

        var revealer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                obs.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

        Array.prototype.forEach.call(targets, function (el, i) {
            el.classList.add('js-reveal');
            el.style.transitionDelay = Math.min(i % 6, 5) * 45 + 'ms';
            revealer.observe(el);
        });

        // 안전장치: 1.5초 안에 화면에 보이는 요소는 즉시 표시
        window.setTimeout(function () {
            Array.prototype.forEach.call(doc.querySelectorAll('.js-reveal:not(.is-in)'), function (el) {
                var r = el.getBoundingClientRect();
                if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
            });
        }, 1500);
    }

    /* 연도 -------------------------------------------------------------- */
    var year = doc.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
})();
