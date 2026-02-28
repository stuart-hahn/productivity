## Stuart Hahn – Personal Blog

This repository contains the source for `stuarthahn.com`, a simple static blog
hosted on GitHub Pages. It focuses on healthy productivity, focus, and doing
meaningful work without burning out.

The site is built as plain HTML and CSS with no build step or framework.

## Structure

- `index.html` – blog homepage with CTA for the Starter Kit.
- `get-starter-kit.html` – landing page to capture email and deliver the kit.
- `starter-kit.html` – the Healthy Productivity Starter Kit (gated; link sent by email).
- `about.html` – about page with a short bio and context for the blog.
- `newsletter.html` – newsletter signup (ConvertKit form).
- `products.html` – products page (free kit + coming-soon paid offer).
- `posts/` – individual blog posts as standalone HTML files.
- `feed.xml` – RSS feed (update when adding new posts).
- `sitemap.xml` – sitemap for SEO.
- `styles.css` – main site styles.
- `reset.css` – minimal CSS reset.
- `CNAME` – custom domain configuration for GitHub Pages.

## Setup

- **ConvertKit:** The email form uses form ID `5136133`. Create or update this form in ConvertKit. For the Starter Kit, configure the welcome email to include the link: `https://stuarthahn.com/starter-kit.html`.
- **Plausible:** Analytics script is included. Sign up at [plausible.io](https://plausible.io) and add `stuarthahn.com` to start tracking.

## Hosting

The site is served by GitHub Pages from this repository. The `CNAME` file
ensures requests are routed to `stuarthahn.com`.

## Authoring posts

1. Create a new HTML file in the `posts/` directory, for example:
   `posts/my-new-post.html`.
2. Copy the structure from an existing post, such as
   `posts/healthy-productivity-starter-kit.html`, and update:
   - `<title>` and `<meta name="description">`
   - The `post-meta` line (date and topic)
   - The `<h1>` title and body content
3. Add a new entry to the "Latest posts" section in `index.html`:
   - Set the post title, date, and short excerpt.
   - Link to your new post using a root-relative URL
     (for example, `/posts/my-new-post.html`).
4. Add a new `<item>` to `feed.xml` with the post title, link, description,
   and `pubDate` (RFC 2822 format, e.g. `Wed, 15 Jan 2026 00:00:00 GMT`).

There is no build step – once you commit and push to the default branch,
GitHub Pages will redeploy the updated site.