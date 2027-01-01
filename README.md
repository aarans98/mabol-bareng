# Mabol Bareng

A match centre for a community football league: results, tables, player stats and share pictures, with an admin panel. Plain HTML, CSS and JavaScript, no build step. **v0.4.0-beta** ([release notes](CHANGELOG.md))

![One-minute preview](docs/preview.gif)

[Watch the preview as a video](docs/preview.mp4)

[Sample live web](https://liga-program-sehat-web.aaransa01.workers.dev/)

## Features

- Matchdays, league tables, rankings and player profiles
- Player of the Match each matchday
- Share pictures in several designs (UCL by default, plus WE, WE PSX, PL, JPN, Pecel Lele, WC02, Hero, Dark and more): player frames, match summaries, schedule, team squads, standings and season leaders
- Admin: matchday entry, players, private cash book
- Excel report, including the cash flow

## Run locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. The footer's **Show demo data** fills the app with sample results. Locally, the admin panel is a preview and publishes nothing.

## Deploy to GitHub Pages

1. **Settings → Pages → Deploy from a branch**, choose `main` and `/ (root)`.
2. The site appears at `https://aarans98.github.io/mabol-bareng/`.

The site is public, including `data.json`.

On another host such as Cloudflare Pages, set your repository in `src/config/site.js`.

## Admin sign in

Admins sign in with a GitHub token that expires.

| Who | Token |
| --- | --- |
| Repository owner | Fine-grained: only this repository, Contents read and write |
| Collaborator | Classic: `public_repo` scope, or `repo` if the repository is private |

## Security

- GitHub decides who can publish. Signing in needs write access.
- The token is dropped when the tab closes, unless you tick **Keep me signed in**.
- Cash records are encrypted with a shared passcode. Use a long one; it cannot be recovered.
- Every admin with write access can change any file. Only add people you trust. Git history shows each change.

## Project layout

| Folder | Contents |
| --- | --- |
| `src/domain` | League rules and calculations |
| `src/views` | Public screens |
| `src/admin` | Admin panel and GitHub access |
| `src/events` | What each button, field and screen action does |
| `src/pictures` | Share pictures |
| `src/export` | Excel report |

### Adding a picture design

1. Make `src/pictures/themes/<name>/` with `skin.js` (colours, fonts, decorations) and, for player pictures, `frame.js`. `themes/jpn` is a complete example.
2. Add the skin to `src/pictures/themes/skins.js`.
3. Add the frame to `src/pictures/frames.js` and the stat badge to `src/pictures/statStrips.js`.
4. A new font goes in `index.html`, `src/pictures/canvas.js` and `src/pictures/studio.js`.

## Credits and license

Built by Ananda Aransa with [Claude](https://claude.com/claude-code). Code is [MIT](LICENSE). Animal emblems are from [game-icons.net](https://game-icons.net), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
