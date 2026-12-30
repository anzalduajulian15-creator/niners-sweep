# Contributing

Thanks for helping build Niners Sweep. A few ground rules keep the apps working and keep the project out of trouble.

## How the project is laid out

- `index.html`: the home page that links to both apps
- `niners/`: Niners Sweep. See the code layout in `README.md`. Each part of the app has its own file in `niners/js/`, so two people can work on different games without editing the same file.
- `gold-rush/`: The Gold Rush Saga, a single-file app
- `tests/`: browser tests, the ESPN check and the saved ESPN data they use
- `.github/workflows/`: the automatic tests and the daily ESPN check
- `LICENSE`, `NOTICE.md`, `PRIVACY.md`, `TERMS.md`: licensing and legal

There's no build step. The files in `niners/` are exactly what goes live.

## Trying your change

Browsers block parts of the app when it's opened straight from a file, so run a tiny local server from the repository folder:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/niners/ on your computer. To try it on your phone, use your computer's local IP address instead of `localhost` while both are on the same Wi-Fi.

## Running the tests

```
pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

The same tests run automatically on GitHub for every push and pull request. A green check means everything passed; a red X means something broke, and the run's log shows which check failed. If you add a feature, add a check for it in `tests/smoke.py`.

## Making a change

1. Create a branch for your change instead of editing `main` directly.
2. Test on a phone-sized screen and a desktop screen. Play through anything you touched, and run the tests.
3. When releasing, bump the version in `niners/js/diag.js` (`APP_VERSION`) and the cache name in `niners/sw.js` (for example `niners-v6` to `niners-v7`) so installed apps pick up the update. If you add a new file, add it to the list in `sw.js` too.
4. Open a pull request describing what changed and how you tested it. Wait for the green check before merging.

Anything merged into `main` goes live on GitHub Pages within a couple of minutes.

## Please don't

- Add official NFL or team logos, uniforms artwork, player photos, video clips or copyrighted music. Use original artwork only.
- Add ads, analytics, tracking, sign-ups or anything that collects personal information without updating `PRIVACY.md` and getting the owner's approval first.
- Add real-money purchases, wagering or prizes. Gold stays play money.
- Add facts you haven't checked. Every stat and score in the apps should match a reliable source.

## License

By contributing, you agree that your contributions are licensed under the project's MIT License.
