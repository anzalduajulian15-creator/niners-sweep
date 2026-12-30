# Niners Sweep

Free fan apps celebrating the San Francisco 49ers sweeping the Seattle Seahawks in the 2026 season.

**Play it:** https://anzalduajulian15-creator.github.io/niners-sweep/

## The apps

### Niners Sweep (`/niners`)

Organized like a phone app, with five tabs:

- **Home:** a daily dashboard (next game, free spin, challenges, Pick'em, friend challenges, Question of the Day) and both Seattle wins on a jumbotron with play-by-play replays and box scores
- **Game Day:** live 49ers and NFL scores from ESPN, live game mode (win probability, drives, scoring plays, "who scores next" calls), Pick'em predictions, the season tracker, live NFC West standings, and links to official tickets and gear
- **Play:** a battle simulator with a five-round Gauntlet, a field goal timing game, and Classic and 60-second Blitz trivia
- **Rewards:** weekly and all-time leaderboards, gold, Fan XP and levels, a daily streak, daily challenges, a prize wheel, the Fan Pass, the Gold Shop and a trophy case
- **More:** highlights, player facts, team facts, history, Help, Settings (sound, reduced motion, larger text, progress transfer) and the legal pages

### The Gold Rush Saga (`/gold-rush`)

An anime battle-show edition with comic-panel episodes, original cel-shaded fighters, power-up forms and a beam-clash finisher.

## Code layout

```
niners/
  index.html          page structure for every screen
  css/app.css         styles
  css/fonts.css       bundled fonts (fonts/ holds the files and their licenses)
  js/diag.js          version number and on-device error log (loads first)
  js/core.js          shared helpers and sound
  js/rewards.js       gold, XP, levels, daily challenges, wheel, shop, Fan Pass, trophies
  js/scores.js        jumbotron, replays, box scores, player facts
  js/trivia.js        question bank, Classic trivia, Trivia Blitz
  js/battle.js        battle simulator and the Gauntlet
  js/kick.js          field goal game
  js/gameday.js       ESPN scores, league ticker, standings, Pick'em
  js/live.js          live game mode
  js/social.js        friend challenges and Question of the Day
  js/online.js        leaderboards, Pick'em standings, progress sync and device linking
  js/app.js           screens and navigation, Today screen, settings, startup
  sw.js               offline support (bump its version on every release)
supabase/
  schema.sql          the leaderboard and sync database (Supabase)
  README.md           owner's guide: hiding names, removing scores
tests/
  smoke.py            browser tests, run on every push
  espn-check.mjs      daily check that ESPN's feeds haven't changed
  fixtures/           saved ESPN data the tests use
```

## Install on a phone

- **iPhone:** open the app in Safari, tap Share, then Add to Home Screen.
- **Android:** open it in Chrome, tap the menu, then Install app.

Both apps work offline after the first visit.

## Privacy

No accounts, ads, analytics or tracking. Progress is saved on your device; leaderboards and sync are optional. See [PRIVACY.md](PRIVACY.md).

## License

The code and original artwork are released under the [MIT License](LICENSE). Copyright (c) 2026 anzalduajulian15-creator.

This is an unofficial fan project, not affiliated with or endorsed by the NFL, the San Francisco 49ers, the Seattle Seahawks or ESPN. Team names and marks belong to their owners and aren't covered by the MIT License. See [NOTICE.md](NOTICE.md) and [TERMS.md](TERMS.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Changes merged into `main` go live automatically, and the browser tests run on every push and pull request.
