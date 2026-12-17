/* ═══════════════════════════════════════════════════════════════
   site-common.js — Shared components for jameswyngaarden.com
   Injects: sidebar, header+nav, canvas, link preview, animations
   ═══════════════════════════════════════════════════════════════ */

(function() {
    'use strict';

    // ── Site root, from this script's own URL, so pages in subfolders
    //    (e.g. publications/) get working nav links and footer icons ──
    var ROOT = '';
    try {
        var script = document.currentScript;
        if (script && script.src) ROOT = script.src.replace(/[^\/]*$/, '');
    } catch (e) {}

    // ── Detect current page for nav active state ──
    var path = window.location.pathname;
    var page = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
    if (/\/publications\/[^\/]+$/.test(path)) page = 'publications.html';   // a paper's page

    var NAV_ITEMS = [
        { href: 'index.html', label: 'Home' },
        { href: 'about.html', label: 'About' },
        { href: 'projects.html', label: 'Projects', children: [
            { href: 'current-work.html', label: 'Current Work' },
            { href: 'oscillations.html', label: 'Understanding Oscillations' },
            { href: 'chess.html', label: 'Chess Analyzer' },
            { href: 'art.html', label: 'Art' },
        ] },
        { href: 'publications.html', label: 'Publications' },
    ];

    // ── Sidebar emptied; social links now live in the footer ──
    var sidebarHTML = '';

    // ── Build footer HTML (icon-only social links) ──
    var footerHTML = ''
        + '<footer class="site-footer">'
        + '    <div class="footer-links">'
        + '        <a href="mailto:james.wyngaarden@mssm.edu" class="footer-link" aria-label="Email" title="Email"><img src="' + ROOT + 'stimuli/logos/Email.png" alt="Email"></a>'
        + '        <a href="https://www.linkedin.com/in/james-wyngaarden-iii" target="_blank" class="footer-link" aria-label="LinkedIn" title="LinkedIn"><img src="' + ROOT + 'stimuli/logos/Linkedin.png" alt="LinkedIn"></a>'
        + '        <a href="https://bsky.app/profile/jameswyngaarden.bsky.social" target="_blank" class="footer-link" aria-label="Bluesky" title="Bluesky"><img src="' + ROOT + 'stimuli/logos/Bluesky.png" alt="Bluesky"></a>'
        + '        <a href="https://github.com/jameswyngaarden" target="_blank" class="footer-link" aria-label="GitHub" title="GitHub"><img src="' + ROOT + 'stimuli/logos/Github.png" alt="GitHub"></a>'
        + '        <a href="https://scholar.google.com/citations?user=84faR-sAAAAJ&hl=en" target="_blank" class="footer-link" aria-label="Google Scholar" title="Google Scholar"><img src="' + ROOT + 'stimuli/logos/Google-Scholar.png" alt="Google Scholar"></a>'
        + '        <a href="https://orcid.org/0000-0002-0858-8721" target="_blank" class="footer-link" aria-label="ORCID" title="ORCID"><img src="' + ROOT + 'stimuli/logos/Orcid.png" alt="ORCID"></a>'
        + '    </div>'
        + '</footer>';

    // ── Build nav HTML with active state ──
    // Items with children render as a link plus a dropdown menu; the parent
    // is active on its own page or on any child page.
    var navHTML = '<nav class="nav">';
    for (var i = 0; i < NAV_ITEMS.length; i++) {
        var item = NAV_ITEMS[i];
        var isActive = (page === item.href) || (page === '' && item.href === 'index.html');
        if (!item.children) {
            navHTML += '<a href="' + ROOT + item.href + '" class="nav-link' + (isActive ? ' active' : '') + '">' + item.label + '</a>';
            continue;
        }
        var menuHTML = '';
        for (var j = 0; j < item.children.length; j++) {
            var child = item.children[j];
            var childActive = page === child.href;
            if (childActive) isActive = true;
            menuHTML += '<a href="' + ROOT + child.href + '" class="nav-menu-link' + (childActive ? ' active' : '') + '">' + child.label + '</a>';
        }
        navHTML += '<div class="nav-dropdown">'
            + '<a href="' + ROOT + item.href + '" class="nav-link' + (isActive ? ' active' : '') + '">' + item.label + '</a>'
            + '<button type="button" class="nav-caret" aria-expanded="false" aria-label="Show ' + item.label + ' pages">'
            + '<svg viewBox="0 0 10 6" width="9" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
            + '</button>'
            + '<div class="nav-menu">' + menuHTML + '</div>'
            + '</div>';
    }
    navHTML += '</nav>';

    // ── Site name: plays its short intro once per visit ──
    // On the first page of a visit (new tab or window) and on a refresh it animates;
    // moving between pages on the site, or Back/Forward, shows it already in place.
    function shouldPlayIntro() {
        try {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        } catch (e) {}
        var navType = 'navigate';
        try {
            var entry = performance.getEntriesByType('navigation')[0];
            if (entry && entry.type) navType = entry.type;
        } catch (e) {}
        if (navType === 'reload') return true;
        if (navType === 'back_forward') return false;
        try {
            var seen = sessionStorage.getItem('jbwIntroPlayed') === '1';
            sessionStorage.setItem('jbwIntroPlayed', '1');
            return !seen;
        } catch (e) {
            // Storage blocked: play only when arriving from another site
            return !document.referrer || document.referrer.indexOf(location.origin) !== 0;
        }
    }

    // A short wave packet (an oscillation that swells and fades) under the name.
    // phase shifts the carrier along the packet; gain scales its height.
    function wavePath(phase, gain) {
        phase = phase || 0; gain = gain || 1;
        var d = '', W = 240, mid = 5;
        for (var x = 0; x <= W; x += 2) {
            var envelope = Math.sin(Math.PI * x / W);
            var y = mid - 3.6 * gain * envelope * Math.sin(2 * Math.PI * x / 24 - phase);
            d += (x === 0 ? 'M' : ' L') + x + ' ' + y.toFixed(2);
        }
        return d;
    }

    // ── Build header HTML (nav + name) ──
    var headerHTML = ''
        + navHTML
        + '<div class="header-center">'
        + '    <a href="' + ROOT + 'index.html" class="site-name' + (shouldPlayIntro() ? ' intro' : '') + '">'
        + '        <span class="site-name-mark">'
        + '            <span class="site-name-text">James B. Wyngaarden III</span>'
        + '            <svg class="site-name-wave" viewBox="0 0 240 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
        + '                <path d="' + wavePath() + '"/>'
        + '            </svg>'
        + '        </span>'
        + '        <span class="site-name-subtitle">Postdoctoral Fellow<span class="site-name-sep"> · </span><span class="site-name-org">Icahn School of Medicine at Mount Sinai</span></span>'
        + '    </a>'
        + '</div>';

    // ── Link preview HTML ──
    var linkPreviewHTML = ''
        + '<div class="link-preview" id="linkPreview">'
        + '    <img class="link-preview-image" id="previewImage" src="" alt="">'
        + '    <div class="link-preview-content">'
        + '        <div class="link-preview-title" id="previewTitle"></div>'
        + '        <div class="link-preview-description" id="previewDesc"></div>'
        + '        <div class="link-preview-source" id="previewSource"></div>'
        + '    </div>'
        + '</div>';

    // ── Inject into the DOM ──
    // Expected page structure:
    //   <div class="container">
    //     <aside class="sidebar" id="sidebar"></aside>
    //     <div class="main-content" id="mainContent">
    //       <header id="siteHeader"></header>
    //       ... page-specific content ...
    //     </div>
    //   </div>

    var sidebar = document.getElementById('sidebar');
    var siteHeader = document.getElementById('siteHeader');

    if (sidebar) sidebar.innerHTML = sidebarHTML;
    if (siteHeader) siteHeader.innerHTML = headerHTML;

    // ── Wave wiggles when the pointer reaches the name ──
    // Two cycles travel along the packet while it swells a little, then it
    // settles exactly back to rest. Skipped for reduced-motion users.
    (function() {
        var link = document.querySelector('.site-name');
        var path = link && link.querySelector('.site-name-wave path');
        if (!path || !window.requestAnimationFrame) return;
        var DURATION = 1100, running = false;
        function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
        link.addEventListener('mouseenter', function() {
            try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
            if (running) return;
            running = true;
            var start = null;
            requestAnimationFrame(function frame(ts) {
                if (start === null) start = ts;
                var p = Math.min(1, (ts - start) / DURATION);
                path.setAttribute('d', wavePath(4 * Math.PI * ease(p), 1 + 0.35 * Math.sin(Math.PI * p)));
                if (p < 1) requestAnimationFrame(frame); else running = false;
            });
        });
    })();

    // ── Nav dropdowns: hover/focus open via CSS; caret toggles for touch ──
    var dropdowns = document.querySelectorAll('.nav-dropdown');
    function closeDropdowns(except) {
        for (var d = 0; d < dropdowns.length; d++) {
            if (dropdowns[d] === except) continue;
            dropdowns[d].classList.remove('open');
            dropdowns[d].querySelector('.nav-caret').setAttribute('aria-expanded', 'false');
        }
    }
    for (var d = 0; d < dropdowns.length; d++) {
        dropdowns[d].querySelector('.nav-caret').addEventListener('click', function(e) {
            var dd = e.currentTarget.parentNode;
            var open = !dd.classList.contains('open');
            closeDropdowns(dd);
            dd.classList.toggle('open', open);
            e.currentTarget.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.nav-dropdown')) closeDropdowns();
    });
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeDropdowns();
    });

    // Background network canvas intentionally not injected (removed site-wide).

    // Inject footer (social icons) at end of main-content
    var mainContentEl = document.getElementById('mainContent');
    if (mainContentEl) {
        var footerWrap = document.createElement('div');
        footerWrap.innerHTML = footerHTML;
        mainContentEl.appendChild(footerWrap.firstChild);
    }

    // Inject link preview at end of body
    var previewDiv = document.createElement('div');
    previewDiv.innerHTML = linkPreviewHTML;
    document.body.appendChild(previewDiv.firstChild);

    // ── Link Preview Functionality ──
    (function() {
        var preview = document.getElementById('linkPreview');
        var previewImage = document.getElementById('previewImage');
        var previewTitle = document.getElementById('previewTitle');
        var previewDesc = document.getElementById('previewDesc');
        var previewSource = document.getElementById('previewSource');
        if (!preview) return;

        var hideTimeout;

        document.querySelectorAll('a[data-preview-title]').forEach(function(link) {
            link.addEventListener('mouseenter', function() {
                clearTimeout(hideTimeout);
                previewTitle.textContent = link.dataset.previewTitle;
                previewDesc.textContent = link.dataset.previewDesc;
                previewSource.textContent = link.dataset.previewSource;
                if (link.dataset.previewImg) {
                    previewImage.src = link.dataset.previewImg;
                    previewImage.style.display = 'block';
                } else {
                    previewImage.style.display = 'none';
                }
                preview.classList.add('visible');
            });

            link.addEventListener('mousemove', function(e) {
                var pw = 320;
                var ph = preview.offsetHeight;
                var pad = 15;
                var x = e.clientX + pad;
                var y = e.clientY + pad;
                if (x + pw > window.innerWidth) x = e.clientX - pw - pad;
                if (y + ph > window.innerHeight) y = e.clientY - ph - pad;
                preview.style.left = x + 'px';
                preview.style.top = y + 'px';
            });

            link.addEventListener('mouseleave', function() {
                hideTimeout = setTimeout(function() {
                    preview.classList.remove('visible');
                }, 100);
            });
        });
    })();


    // ── Header parallax on phones and tablets ──
    // Desktop gets the effect from `background-attachment: fixed`, which mobile
    // browsers ignore. Here the header image is sized to cover the screen and
    // shifted against the scroll, so the letters act as a window onto a still photo.
    (function() {
        var heads = document.querySelectorAll('.section-header h2');
        if (!heads.length || !window.matchMedia) return;
        var touchQuery = window.matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse)');
        var calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        var IMG_RATIO = 1200 / 1600; // width / height of the header photo
        var ticking = false, on = false;

        function update() {
            ticking = false;
            var vw = window.innerWidth, vh = window.innerHeight;
            // "cover" the viewport, as background-attachment: fixed would
            var bw = Math.max(vw, vh * IMG_RATIO), bh = bw / IMG_RATIO;
            for (var i = 0; i < heads.length; i++) {
                var r = heads[i].getBoundingClientRect();
                if (r.bottom < 0 || r.top > vh) continue; // off screen: skip
                heads[i].style.backgroundSize = bw + 'px ' + bh + 'px';
                heads[i].style.backgroundPosition =
                    ((vw - bw) / 2 - r.left) + 'px ' + ((vh - bh) / 2 - r.top) + 'px';
            }
        }
        function request() {
            if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
        }
        function apply() {
            var want = touchQuery.matches && !calmQuery.matches;
            if (want === on) { if (on) request(); return; }
            on = want;
            for (var i = 0; i < heads.length; i++) {
                heads[i].style.backgroundAttachment = on ? 'scroll' : '';
                if (!on) { heads[i].style.backgroundSize = ''; heads[i].style.backgroundPosition = ''; }
            }
            if (on) {
                window.addEventListener('scroll', request, { passive: true });
                window.addEventListener('resize', request);
                request();
            } else {
                window.removeEventListener('scroll', request);
                window.removeEventListener('resize', request);
            }
        }
        [touchQuery, calmQuery].forEach(function(q) {
            if (q.addEventListener) q.addEventListener('change', apply);
            else if (q.addListener) q.addListener(apply);
        });
        apply();
    })();

})();
