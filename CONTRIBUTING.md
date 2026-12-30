# Contributing

Thanks for helping build Niners Sweep. A few ground rules keep the apps working and keep the project out of trouble.

## How the project is laid out

- `index.html`: the home page that links to both apps
- `niners/`: Niners Sweep. `index.html` holds the whole app (HTML, CSS and JavaScript in one file). `manifest.webmanifest`, `sw.js` and the icons make it installable on phones.
- `gold-rush/`: The Gold Rush Saga, laid out the same way
- `LICENSE`, `NOTICE.md`, `PRIVACY.md`, `TERMS.md`: licensing and legal

There's no build step. Edit the HTML file, open it in a browser, and you're testing the real thing.

## Making a change

1. Create a branch for your change instead of editing `main` directly.
2. Test on a phone-sized screen and a desktop screen. Play through anything you touched.
3. If you change `niners/index.html` or `gold-rush/index.html`, bump the cache name in that folder's `sw.js` (for example `niners-v5` to `niners-v6`) so installed apps pick up the update.
4. Open a pull request describing what changed and how you tested it.

Anything merged into `main` goes live on GitHub Pages within a couple of minutes.

## Please don't

- Add official NFL or team logos, uniforms artwork, player photos, video clips or copyrighted music. Use original artwork only.
- Add ads, analytics, tracking, sign-ups or anything that collects personal information without updating `PRIVACY.md` and getting the owner's approval first.
- Add real-money purchases, wagering or prizes. Gold stays play money.
- Add facts you haven't checked. Every stat and score in the apps should match a reliable source.

## License

By contributing, you agree that your contributions are licensed under the project's MIT License.
