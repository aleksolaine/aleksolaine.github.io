/*
 * Lightbox built on the native <dialog> element. No dependencies.
 *
 * Progressive enhancement: the markup is plain <a href="full.jpg"><img thumb></a>,
 * so with JavaScript off the thumbnails still open the full-size image. This file
 * only intercepts the click when it can do something better with it.
 *
 * Markup contract:  <a href="full.jpg" data-gallery="groupName"><img alt="..."></a>
 */
'use strict';

(function () {
    const links = Array.from(document.querySelectorAll('a[data-gallery]'));
    if (!links.length) return;

    // <dialog> support is the feature gate — without it, leave the links alone.
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

    // Group links by their data-gallery value so arrow keys stay within a set.
    const groups = new Map();
    links.forEach(link => {
        const name = link.dataset.gallery;
        if (!groups.has(name)) groups.set(name, []);
        groups.get(name).push(link);
    });

    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-label', 'Image viewer');
    dialog.innerHTML =
        '<img alt="">' +
        '<div class="lightbox__bar">' +
        '<button type="button" data-act="prev">&larr; Previous</button>' +
        '<span class="lightbox__count" aria-live="polite"></span>' +
        '<button type="button" data-act="next">Next &rarr;</button>' +
        '<button type="button" data-act="close">Close</button>' +
        '</div>';
    document.body.appendChild(dialog);

    const image = dialog.querySelector('img');
    const count = dialog.querySelector('.lightbox__count');
    const prevBtn = dialog.querySelector('[data-act="prev"]');
    const nextBtn = dialog.querySelector('[data-act="next"]');
    const closeBtn = dialog.querySelector('[data-act="close"]');

    let current = [];
    let index = 0;
    let opener = null;

    function show(i) {
        index = i;
        const link = current[index];
        const thumb = link.querySelector('img');
        image.src = link.href;
        image.alt = thumb ? thumb.alt : '';
        count.textContent = (index + 1) + ' / ' + current.length;
        prevBtn.disabled = index === 0;
        nextBtn.disabled = index === current.length - 1;
    }

    function step(delta) {
        const next = index + delta;
        if (next >= 0 && next < current.length) show(next);
    }

    links.forEach(link => {
        link.addEventListener('click', event => {
            // Let modified clicks (new tab, download, middle-click) behave normally.
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            current = groups.get(link.dataset.gallery);
            opener = link;
            show(current.indexOf(link));
            dialog.showModal();
        });
    });

    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    closeBtn.addEventListener('click', () => dialog.close());

    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            step(-1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            step(1);
        }
    });

    // Clicking the backdrop resolves to the dialog itself, since its content fills it.
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });

    // Escape fires 'close' natively; restore focus to the thumbnail either way.
    dialog.addEventListener('close', () => {
        image.removeAttribute('src');
        if (opener) {
            opener.focus();
            opener = null;
        }
    });
})();
