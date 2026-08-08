# aleksolaine.github.io

Personal portfolio and resume of Aleksi Laine, game programmer.
Live at **<https://aleksolaine.github.io>**.

## What this is

A hand-written static site. No build step, no framework, no package manager — GitHub Pages
serves the files in this repository exactly as they are. Editing a `.html` file and pushing is
the entire deploy process.

## Layout

```
index.html              Home: positioning, selected work, about
resume.html             Condensed resume, skills, CV download
professional.html       Metacore 2022-2026: Merge Mansion, Merge Vikings, recommendations
3D_game.html            3D adventure RPG (Unreal Engine / Unity)
game_project.html       Unity 2D games: Scavenger and Space Invaders
med_app.html            MedReminder Android app  (unlinked, kept for its URL)
website_project.html    Notes on this website    (unlinked, kept for its URL)

Aleksi-Laine-CV.pdf     CV, linked from the resume page

css/style.css           Whole stylesheet: design tokens, layout, components
js/gallery.js           Native <dialog> lightbox for the Scavenger gallery
fonts/                  Self-hosted IBM Plex Sans + Serif (woff2, OFL)
img/                    Screenshots, thumbnails, banner, headshot
vids/                   Raw gameplay captures (not referenced by any page)
favicon.svg             AL monogram
robots.txt, sitemap.xml
```

## Working on it

Preview over HTTP:

```powershell
.\tools\serve.ps1
```

Then open <http://localhost:4173/>. The script uses only .NET's `HttpListener`, so it needs no
Python or Node installed.

**Don't preview by double-clicking the `.html` files.** Everything except the YouTube embeds
works fine over `file://`, but the embeds fail with *"Error 153 — Video player configuration
error"*: a `file://` page has a null origin, and the YouTube player refuses to start without a
real one. This is a local-preview artifact only — the videos work on the deployed site, and they
failed the same way before the site was rebuilt.

The header, nav, and footer are duplicated verbatim in each page. That is deliberate: it keeps the
markup real HTML rather than JavaScript-injected, at the cost of updating six files when the nav
changes.

### Conventions

- Colours, spacing, and type sizes are CSS custom properties on `:root` in `css/style.css`.
  Change them there, not at the call site.
- Text colours are contrast-checked against `--surface`; anything new should clear 4.5:1.
- Every `<img>` needs `alt`, `width`, and `height`. Dimensions prevent layout shift.
- Gallery images use `<a href="full.jpg" data-gallery="groupName"><img thumb></a>`. The lightbox
  enhances that markup; with JavaScript off the links still open the full image.
- YouTube embeds are click-to-play facades, not iframes. Each is a link to youtube.com wrapping a
  self-hosted thumbnail; `js/video.js` swaps in the real player on click. Nothing is requested
  from YouTube until someone clicks, and with JavaScript off the link opens the video on
  youtube.com. To add one:

  ```html
  <div class="embed">
    <a class="embed__facade" href="https://www.youtube.com/watch?v=ID"
       data-embed="https://www.youtube-nocookie.com/embed/ID?autoplay=1"
       data-title="Title announced for the player"
       target="_blank" rel="noopener">
      <img src="img/video-NAME.jpg" width="1280" height="720" loading="lazy" alt="">
      <span class="embed__play" aria-hidden="true"></span>
      <span class="embed__label">Play &ldquo;Video title&rdquo; <span>on YouTube</span></span>
    </a>
  </div>
  ```

  The thumbnail is `https://i.ytimg.com/vi/ID/maxresdefault.jpg`, downloaded into `img/`. The
  inner `<span>on YouTube</span>` is removed by `video.js`, so the label reads correctly whether
  or not the click plays inline — leave it in the markup.

## Credits

Fonts are [IBM Plex](https://github.com/IBM/plex), SIL Open Font License 1.1.
Game art credits are noted on the relevant project pages.
