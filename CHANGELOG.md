# Release notes

## v0.4.0-beta (1 January 2027)

### New
- Three share picture designs: **WC02**, **Hero** and **Dark**.
- Hero and Dark show player pictures as a card with the photo inside it. In story format the card keeps the same shape and is centred.

### For maintainers
- Hero and Dark share one set of card code in `src/pictures/themes/card`. A new colour set needs an entry in `palettes.js` and one line in each theme list.

## v0.3.0-beta (30 December 2026)

### New
- Four share picture designs: **PL**, **WE PSX**, **JPN** and **Pecel Lele**.
- A **match schedule** picture for matches not yet played.
- A **team squads** picture, for all teams or one team.

### Changed
- Every share picture uses the same list of designs. "Original" and "Scoreboard" were renamed.
- Boxes on the share pictures have square corners. The app keeps its rounded corners.
- The monthly table picture follows the standings design.

### Fixed
- Date and matchday pickers stay inside their cards.

### Removed
- The Pitch design.

### For maintainers
- Unused code is gone.
- Long functions in the app, admin, rules and Excel export code are split into small files (new folder `src/events`).
- Some picture-drawing functions are still long and are next to be split.

## v0.2.0-beta (29 December 2026)

### New
- Two share picture designs, **UCL** and **WE**, for player frames, player of the match, match summaries, results, standings, rankings and player stats.
- Season leader pictures and lists: goals + assists, clean sheets and most wins, next to top scorers and top assists.

### Changed
- UCL is the default design.
- "Weekly titles" are now **Monthly titles**, since the league plays monthly.
- Instagram story pictures sit lower and use more of the screen.
- Player lists show names only, without rank numbers or initials.

### Removed
- The star badge for player of the match.

## v0.1.0-beta

First release.
