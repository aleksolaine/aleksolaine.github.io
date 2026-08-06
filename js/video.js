/*
 * Click-to-play YouTube facades. No dependencies.
 *
 * Each embed ships as a plain link to youtube.com wrapping a self-hosted
 * thumbnail. Nothing is requested from YouTube until the visitor clicks — which
 * keeps roughly a megabyte of player JavaScript off the initial page load and
 * stops YouTube setting cookies on people who never watch anything.
 *
 * With JavaScript off the link is untouched and opens the video on youtube.com.
 *
 * Markup contract:
 *   <div class="embed">
 *     <a class="embed__facade" href="https://www.youtube.com/watch?v=ID"
 *        data-embed="https://www.youtube-nocookie.com/embed/ID?autoplay=1"
 *        data-title="Accessible title for the player">...</a>
 *   </div>
 */
'use strict';

(function () {
    const facades = document.querySelectorAll('.embed__facade[data-embed]');
    if (!facades.length) return;

    facades.forEach(facade => {
        // The markup says "… on YouTube" so the no-JS link is honest about where it
        // goes. Now that JS is running, playback is inline, so drop that suffix.
        const offsite = facade.querySelector('.embed__label span');
        if (offsite) offsite.remove();

        facade.addEventListener('click', event => {
            // Let modified clicks (new tab, save link) go to YouTube as normal.
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();

            const wrapper = facade.closest('.embed');
            if (!wrapper) return;

            const iframe = document.createElement('iframe');
            iframe.src = facade.dataset.embed;
            iframe.title = facade.dataset.title || 'Video player';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;

            wrapper.replaceChildren(iframe);
            // Move focus into the player so keyboard users land on the controls.
            iframe.focus();
        });
    });
})();
