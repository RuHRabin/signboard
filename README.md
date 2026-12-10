# Signboard

A free website builder for small local businesses. Fill in one form and you get a one-page website with opening hours, prices, a map and Call / WhatsApp buttons. Takes about 5 minutes, no sign-up, works in English and Bangla.

Live: **[signboard.ruhrbin.site](https://signboard.ruhrbin.site/)**

![Café, salon and plumber websites made with Signboard](og.png)

## Why I made this

Lots of shops, salons, cafés and repair businesses around me have a Google Maps listing but no website. Most site builders are too much for them: accounts, monthly fees, a hundred settings. All they really need is one page that says when they're open, what things cost, and how to call or find them. So I built that.

It's also useful if you freelance. You can build a site for a business that doesn't have one, send the owner the preview link, and offer to put it online for them. The builder has a small pitch writer for that.

## What you get

Every site has:

- opening hours, with an "Open now · until 9 pm" badge (late nights past midnight work too)
- Call, WhatsApp and Directions buttons, plus a bar stuck to the bottom on phones
- services or a menu with prices (up to 12)
- address, Google Map and directions
- three reasons to pick the business, real reviews and an FAQ
- page title, description, Open Graph tags and `LocalBusiness` schema so Google understands it
- 5 styles (Fresh, Bold, Warm, Elegant, Night), any colour, your logo and photo
- English or Bangla (বাংলা) labels with a Bangla font

## How it works

There's no backend. Everything runs in the browser.

- While you build, the draft is saved in `localStorage`.
- **Share preview link** compresses the site data into the part of the URL after `#`. Browsers don't send that part to the server, so there's nothing to store. `view.html` reads it and rebuilds the site. Photos aren't included because the link would get too long.
- **Download website** gives you one `index.html` with the photos inside. Put it on Netlify Drop, Cloudflare Pages, GitHub Pages or any other host.

Since anyone can edit a link, `clean()` in `assets/render.js` rebuilds the data field by field before anything is rendered. That stops people from slipping HTML or scripts into a preview link.

## Running it

No build step and no packages. Just serve the folder:

```bash
python3 -m http.server 8000
```

and open http://localhost:8000. Opening `index.html` directly works too. On localhost the share links use `siteUrl` from `config.js` so they still work when you send them.

## Files

```
index.html          builder page
view.html           opens preview links (noindex)
privacy.html        privacy page
404.html            not found page
config.js           my settings: url, contact, prices, form key, ads
assets/render.js    generates the sites: types, themes, bangla labels, link encoding
assets/app.js       builder: form, autosave, preview, share, pitch writer, download, hire form
assets/view.js      preview link loader
assets/style.css    builder styles
llms.txt            short summary for AI search tools
robots.txt, sitemap.xml, og.png, favicon.svg, apple-touch-icon.png
```

## Settings

Everything I change regularly lives in `config.js`:

- `siteUrl`: the live URL
- `owner`: name, email, WhatsApp, portfolio
- `web3formsKey`: free key from [web3forms.com](https://web3forms.com) so the hire form emails me. Without it the form opens the visitor's email app.
- `packages`, `pitchPackage`, `localPrice`: prices
- `adsenseClient`: AdSense ID. Ads only show on the builder page, never on the generated sites.

Business types, themes and the Bangla text are in `TYPES`, `THEMES` and `L` in `assets/render.js`. If you add a new field to the site data, add it to `clean()` as well or it gets dropped.

## Hosting

It's just static files. On GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / root**. If you use a different domain, replace `https://signboard.ruhrbin.site` in `index.html`, `privacy.html`, `404.html`, `config.js`, `robots.txt`, `sitemap.xml` and `llms.txt`.

## Privacy

No accounts, no database, no tracking. Drafts stay in your browser. Generated sites load Google Fonts and a Google Map if you add an address. More on the [privacy page](https://signboard.ruhrbin.site/privacy.html).

## Browser support

Recent Chrome, Edge, Safari and Firefox, on desktop and mobile. Short links need `CompressionStream`. Older browsers get a longer link instead.

## License

[MPL-2.0](LICENSE)

## Contact

Made by [Rakib Ul Hasan Rabin](https://ruhrbin.site). Questions or custom work: [contact@ruhrbin.site](mailto:contact@ruhrbin.site)
