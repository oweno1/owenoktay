# owenoktay.com

Edit content at https://app.pagescms.org (sign in with GitHub, open this repo).
Every save is a commit, and Vercel redeploys the site automatically.

- `content/settings.json`: home page text, links, subscribe text, investments
- `content/posts/*.md`: one file per essay (set Draft to hide one)
- `images/`: uploaded images, served at /images
- `build.js`: turns the content into static pages, plus /rss.xml and /sitemap.xml
- `api/views.js`: view counter (Upstash Redis)
- `api/subscribe.js`: newsletter signup (Buttondown)
- `.pages.yml`: what the editor shows

Every push to main deploys to owenoktay.com automatically.
