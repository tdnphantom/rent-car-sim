# Rent Car Manager Sim

A car rental tycoon game set in Indonesia: buy or finance cars, dispatch them on real city roads, handle taxes, loans, staff and events, and grow from a personal rental into a PT. Playable in English or Bahasa Indonesia, with cloud saves.

**Stack:** React 19, TypeScript, Vite, Tailwind CSS, Zustand, Leaflet. The backend is a single Node 22 file (`server/index.mjs`) using the built-in `node:sqlite`, with no dependencies.

## Setup

Needs Docker with the Compose plugin. Create `.env` in the project root (never commit it):

```bash
SU_NAME=your_admin_name      # 3-24 letters, digits, _ . -
SU_PASS=a_long_password
```

The superuser is created or updated from these values each time the server starts.

## Development (my machine)

```bash
docker compose up -d dev        # game on http://localhost:5173, API on :3001
docker compose logs -f dev
docker compose stop dev
```

- Frontend changes reload by themselves. After editing `server/`, run `docker compose restart dev`.
- After changing dependencies: `docker compose up -d --build --renew-anon-volumes dev`.
- Check before pushing: `npm run build` (and `npm run lint`).

## Production (Debian server)

One container serves the built game and the API on port **3001**.

```bash
docker compose --profile prod up -d --build app
docker compose --profile prod logs -f app
docker compose --profile prod stop app
```

If you use a new domain with the **dev** server, add it to `allowedHosts` in `vite.config.ts`. Production doesn't need this.

## Releasing an update

On my machine:

```bash
npm run build
git status                      # .env, data/ and backups must NOT be listed
git add -A
git commit -m "Describe the change"
git push
```

On the server:

1. Announce it, or for bigger changes turn on maintenance mode and wait 90 seconds.
2. Back up (see below).
3. `git pull && docker compose --profile prod up -d --build app`
4. Check the site, then turn maintenance mode off.

## Data and backups

- Accounts, saves and server settings live in `data/game.db` (plus `-wal` and `-shm` files).
- The server's database is the real one. The local one is only test data.
- `.env`, `data/` and backups must stay out of Git. `.gitignore` needs these lines:

```gitignore
.env
data/
data-backup/
backup/
*.bak
*.bak2025data
```

Back up with the server stopped, so the files are consistent:

```bash
docker compose --profile prod stop app
(umask 077; sudo tar czf ~/rcs-backup-$(date +%F).tgz data .env)
docker compose --profile prod start app
```

To restore: stop the server, move the current `data/` aside, extract the archive in the project folder with `sudo`, and start again. The archive holds the admin password and password hashes, so keep it private.

## Admin tools

Sign in as the superuser and open **Menu → Players (admin)**:

- **Players:** list accounts, reset passwords, delete accounts.
- **Player Feedback Mailbox:** messages sent with the in-game **Feedback** button (one per player every 2 minutes). Mark them read or resolved, or delete them. They are stored in `data/game.db`.
- **Announcements:** show a banner to everyone as still text, running text or one line at a time (each line is a separate item).
- **Send events:** give all players or one player a cash gift, reputation bonus, VIP offer, relief mission or market event. Offline players get it when they return, within the waiting time you choose.
- **Global Notification:** a banner for everyone (Info, Warning, or Critical, which can't be dismissed).
- **Force Logout:** saves and signs out all players.
- **Maintenance Mode:** saves and signs out players and blocks their logins. On the maintenance screen, use **Superuser Login** to get back in.

**Cheat tools** are in the same menu.

A cut-off player has 90 seconds to upload a final save. To change that, add `FINAL_SAVE_WINDOW_MS` (in milliseconds) to the service's `environment` in `docker-compose.yml`.

### Static maintenance page

While the game server is off, this avoids a Cloudflare error. Use the port the tunnel points to:

```bash
nohup python3 -m http.server 3001 --directory "$PWD/maintenance" > /tmp/maintenance.log 2>&1 &
pkill -f "http.server 3001"     # stop it before starting the game again
```

Always keep `--directory`, otherwise `.env` and the database would be public.

## Moving to another machine

1. Turn on maintenance mode, wait 90 seconds and stop the server.
2. Clone the repository on the new machine.
3. Copy `.env` and the whole `data/` folder across (they aren't in Git).
4. Start production, point the domain at it, then turn maintenance mode off.

Don't let two servers take players at the same time.

## Project layout

| Path | Contents |
|---|---|
| `src/data/cars.json` | Vehicle catalogue (`VehicleCatalogItem` in `src/types/game.ts`) |
| `src/data/` | Banks, cities, hubs, routes and balance settings (`legalConfig.ts`) |
| `src/engine/simulation.ts` | Game rules as pure functions |
| `src/store/` | Game state and actions, sign-in and cloud sync, server status |
| `src/components/` | Screens and UI |
| `src/i18n/` | Indonesian translations |
| `server/index.mjs` | API, accounts, saves, static files |
| `maintenance/` | Static maintenance page |
| `scripts/` | Route generators |

After editing hubs or remote sites, regenerate routes with `node scripts/generate-routes.mjs` or `node scripts/generate-remote-routes.mjs` (both use the public OSRM server).

## Project rules

`CLAUDE.md` has the full list. The main ones:

- Vehicle stats come from `cars.json`, never hardcoded.
- Only parody car and bank brand names.
- No gacha or loot boxes: cars are bought with cash or installments.
- New UI text goes through `t('English text')`; amounts, plates and brand names go in `<NoTranslate>`.
