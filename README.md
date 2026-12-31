## Stuart Hahn – Personal site

This repository contains the source for `stuarthahn.com`, Stuart Hahn's portfolio and blog,
hosted on GitHub Pages.

The site is built as plain HTML and CSS with no build step or framework.

## Structure

- `index.html` – portfolio homepage (styles in `home.css`, the sandwich lesson in `sandwich.js`, the "Explain it like I'm" introductions in `explain.js`, the trail stories in `stories.js`, the hikers in `hike.js`, the passport in `passport.js`, the "Back to the trailhead" climb in `trailhead.js`, the camp clock by Let's talk in `clock.js`). The sandwich lesson also lives in `index.html` as plain text, which shows when JavaScript is off and folds away under the game when it's on. If you change the ranger's lines in `sandwich.js`, change them there too.
- `404.html` – the lost-hiker page. `lost.js` lets visitors turn the map around, and the hikers point to the essay closest to the old link they followed.
- `writing.html` – list of articles.
- `posts/` – individual blog posts as standalone HTML files.
- `feed.xml` – RSS feed (update when adding new posts).
- `sitemap.xml` – sitemap for SEO.
- `home.css` – styles for the homepage, writing page and articles.
- `art/` – drawn park scenes (SVG).
- `photos/` – park photos, resized for the web with metadata removed.
- `CNAME` – custom domain configuration for GitHub Pages.

## Setup

- **Plausible:** Analytics script is included. Sign up at [plausible.io](https://plausible.io) and add `stuarthahn.com` to start tracking.

## Hosting

The site is served by GitHub Pages from this repository. The `CNAME` file
ensures requests are routed to `stuarthahn.com`.

## Authoring posts

1. Create a new HTML file in the `posts/` directory, for example:
   `posts/my-new-post.html`.
2. Copy the structure from an existing post, such as
   `posts/write-your-first-ai-skill.html`, and update:
   - `<title>` and `<meta name="description">`
   - The date
   - The `<h1>` title and body content
3. Add a new entry to the list in `writing.html`:
   - Set the post title and short description.
   - Link to your new post using a root-relative URL
     (for example, `/posts/my-new-post.html`).
4. Add a new `<item>` to `feed.xml` with the post title, link, description,
   and `pubDate` (RFC 2822 format), and a new `<url>` to `sitemap.xml`.

There is no build step – once you commit and push to the default branch,
GitHub Pages will redeploy the updated site.