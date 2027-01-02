## Stuart Hahn – Personal site

This repository contains the source for `stuarthahn.com`, Stuart Hahn's portfolio and blog,
hosted on GitHub Pages.

The site is built as plain HTML and CSS with no build step or framework.

## Structure

- `index.html` – portfolio homepage. Its scripts each do one thing: the sandwich lesson (`sandwich.js`), the "Explain it like I'm" introductions (`explain.js`), the trail stories (`stories.js`), the hikers (`hike.js`), the passport (`passport.js`), the camp clock (`clock.js`) and the night hike (`night.js`). The sandwich lesson also lives in `index.html` as plain text, which shows when JavaScript is off and folds away under the game when it's on. If you change the ranger's lines in `sandwich.js`, change them there too.
- `404.html` – the lost-hiker page, with its map in `lost.js`.
- `writing.html` – list of articles.
- `posts/` – individual blog posts as standalone HTML files.
- `feed.xml` – RSS feed (update when adding new posts).
- `sitemap.xml` – sitemap for SEO.
- `home.css` – all the styles, in the order things appear on the page. Each part keeps its own media queries next to it.
- `dark.css` – everything that changes in dark mode. `theme.js` runs the Dark mode switch at the top of each page.
- `fonts/` – Figtree and Young Serif, served from this site. Both are under the SIL Open Font License (`fonts/OFL.txt`).
- `art/` – drawn park scenes (SVG).
- `projects/` – pictures of things I've built. The Fernhollow page is a screenshot from the app's own test run, and the garden pictures are drawn by Fernhollow's art code.
- `photos/` – park photos, resized for the web with metadata removed. Each JPEG has an AVIF copy next to it, which browsers that support AVIF load instead.
- `CNAME` – custom domain configuration for GitHub Pages.

## Dark mode

Every page has a Dark mode switch at the top. Until a visitor uses it, the site follows their device's setting. After that it remembers their pick in their own browser. The switch works by turning `dark.css` on or off: a small script in each page's head applies a saved pick before the page is drawn, so nothing flashes. Add both the `dark.css` link and that script to any new page, along with `theme.js` and the switch itself (copy them from `writing.html`).

In dark mode the parks go dark. Each scene has a `shade` over it, and the text sits above the shade, so it stays bright. `night.js` turns the pointer into a flashlight that lifts the shade, and draws a few animals into the scenes (an owl, a raccoon, a kit fox, a squirrel and a deer). A finger tap moves the light, and so does the keyboard focus. Visitors in light mode never download the animals.

The ranger in the sandwich lesson says hello again to anyone who comes back another day. Like the passport, it only keeps a date in the visitor's own browser.

## Things that need JavaScript

Pages that use scripts add a `js` class to `<html>` in the head, before anything is drawn. Anything that only works with JavaScript gets the `js-only` class, so it is hidden without scripts and takes its space from the first paint with them. That keeps the page from jumping while it loads.

## Adding a photo

Resize it, strip its metadata, then save an AVIF copy beside the JPEG and point to both:

```html
<picture><source type="image/avif" srcset="/photos/name.avif" /><img src="/photos/name.jpg" width="1200" height="800" alt="What's in the photo." loading="lazy" /></picture>
```

Leave `loading="lazy"` off anything at the top of a page.

## Setup

- **Plausible:** Analytics script is included. Sign up at [plausible.io](https://plausible.io) and add `stuarthahn.com` to start tracking.

## Hosting

The site is served by GitHub Pages from this repository. The `CNAME` file
ensures requests are routed to `stuarthahn.com`.

`.github/workflows/site.yml` builds and publishes it on every push to `main`. It
also adds a hidden download page for Fernhollow, with the newest Windows and Mac
installers from the private `stuart-hahn/fernhollow` repository. Every 15 minutes
it checks for a newer Fernhollow build and publishes again when there is one.
The page's text is in `.github/download-page/`. It lists what changed in each version from Fernhollow's `updates.json`, and draws Pip and the ferns with Fernhollow's own art code, both taken from the commit the installers were built from. Its address is kept in a
repository secret, so it never appears here. The workflow needs two secrets:

- `FERNHOLLOW_READ_TOKEN`: a fine-grained token with read-only Contents and
  Actions access to `stuart-hahn/fernhollow` and nothing else.
- `FERNHOLLOW_PAGE_PATH`: the page's folder name on the site.

Without them, the workflow publishes the site without the download page.

## Authoring posts

1. Create a new HTML file in the `posts/` directory, for example:
   `posts/my-new-post.html`.
2. Copy the structure from an existing post, such as
   `posts/write-your-first-ai-skill.html`, and update:
   - `<title>` and `<meta name="description">`
   - The date and the read time: the article's word count divided by 230,
     rounded to the nearest minute. A 650-word essay is a 3 minute read.
   - The `<h1>` title and body content
3. Add a new entry to the list in `writing.html`:
   - Set the post title, date, read time and short description. Use the
     same read time as the post.
   - Link to your new post using a root-relative URL
     (for example, `/posts/my-new-post.html`).
4. Add a new `<item>` to `feed.xml` with the post title, link, description,
   and `pubDate` (RFC 2822 format), and a new `<url>` to `sitemap.xml`.

There is no build step – once you commit and push to the default branch,
the site workflow redeploys the updated site.