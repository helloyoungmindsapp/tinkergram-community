# Deploying to DigitalOcean (tinkergram.org)

Target: one Node.js process behind Nginx on a Droplet, fully separate from anything else running there. There is no
database on the server; records and files are stored in Google (see GOOGLE_SETUP.md).

```
Internet ──443──▶ Nginx (own server blocks for tinkergram.org / www)
                    └──▶ 127.0.0.1:3100  Next.js standalone server (PM2, user "tinkergram", ONE instance)
                                           └──▶ Google Sheets + Google Drive APIs (HTTPS)
```

> **Status:** not deployed. No DigitalOcean access was available, so nothing below has been run on a real server.

## Rules

- Do not modify, stop or reconfigure any other application, site or certificate on the server.
- Do not purchase resources (Droplet resize, new Droplet, App Platform) without written approval.
- Do not change DNS for youngminds.app.

## 0. Inspect first (read-only)

Run `deploy/scripts/inspect-server.sh` on the Droplet and share the output. It changes nothing.

## 1. Decide where to host

| Finding | Decision |
| --- | --- |
| ≥ 1 GB RAM free (2 GB total recommended for building), ≥ 3 GB disk free, port 3100 free, Nginx present | Host on the existing Droplet. |
| Less memory | Add a 2 GB swap file (free), or build in CI and upload the release, or resize (paid — needs approval). |
| Apache/Caddy on 80/443 | Add a TinkerGram vhost to that server instead of installing Nginx. |
| No Droplet | Create one (Ubuntu 24.04, 1–2 GB) — paid, needs approval. |

## 2. Packages, user and folders

```bash
# Node.js 22 LTS — skip if node >= 22.12 already exists
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx git
sudo npm install -g pm2

sudo adduser --system --group --home /srv/tinkergram --shell /bin/bash tinkergram
sudo mkdir -p /srv/tinkergram/releases /etc/tinkergram /var/log/tinkergram /var/lib/tinkergram /var/www/certbot
sudo chown -R tinkergram:tinkergram /srv/tinkergram /var/log/tinkergram /var/lib/tinkergram
sudo chmod 700 /var/lib/tinkergram
```

## 3. Code, environment and Google authorisation

```bash
sudo -u tinkergram git clone https://github.com/<org>/tinkergram.git /srv/tinkergram/repo
sudo cp /srv/tinkergram/repo/.env.example /etc/tinkergram/tinkergram.env
sudo nano /etc/tinkergram/tinkergram.env       # see docs/ENVIRONMENT.md
sudo chown root:tinkergram /etc/tinkergram/tinkergram.env && sudo chmod 640 /etc/tinkergram/tinkergram.env
sudo cp /srv/tinkergram/repo/deploy/ecosystem.config.cjs /srv/tinkergram/
cd /srv/tinkergram/repo && sudo -u tinkergram npm ci
```

Then follow [GOOGLE_SETUP.md](GOOGLE_SETUP.md) steps 5–7 on the server:

1. Authorise the YoungMinds account once (`npm run google:authorize` through an SSH tunnel). This writes
   `/etc/tinkergram/google-oauth.json` (`root:tinkergram`, mode 640).
2. Create the folder and spreadsheets (`npm run google:setup`) and paste the three printed IDs into the env file.
3. Run `npm run google:check`.

Production values: `APP_URL=https://tinkergram.org`, `STORAGE_DRIVER=google`, `LOCAL_DATA_DIR=/var/lib/tinkergram`,
`GOOGLE_AUTH_MODE=oauth`, `GOOGLE_OAUTH_CREDENTIALS_FILE=/etc/tinkergram/google-oauth.json`, and the three IDs from
`google:setup`.

```bash
sudo -u tinkergram bash -c 'set -a; . /etc/tinkergram/tinkergram.env; set +a; npm run google:check'
```

## 4. First deploy

```bash
sudo -u tinkergram bash /srv/tinkergram/repo/deploy/scripts/deploy.sh main
sudo -u tinkergram pm2 startup systemd   # prints one sudo command; run it so PM2 starts on boot
```

The deploy script: fetch → `npm ci` → build → switch the `current` symlink → `pm2 reload` → health check
`/api/health` → automatic rollback to the previous release if unhealthy. Keeps 5 releases. Keep PM2 at **one
instance** (reference numbers are allocated in-process).

## 5. Domain, Nginx and HTTPS

```
tinkergram.org.      A     <droplet IPv4>
www.tinkergram.org.  CNAME tinkergram.org.
```

```bash
sudo cp /srv/tinkergram/repo/deploy/nginx/tinkergram-proxy.conf /etc/nginx/snippets/
# Temporary: only the port-80 server block from tinkergram.conf, to answer the ACME challenge
sudo certbot certonly --webroot -w /var/www/certbot -d tinkergram.org -d www.tinkergram.org
sudo cp /srv/tinkergram/repo/deploy/nginx/tinkergram.conf /etc/nginx/sites-available/tinkergram.conf
sudo ln -s /etc/nginx/sites-available/tinkergram.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx     # reload, never restart: other sites stay up
```

`http://` and `www` redirect (301) to `https://tinkergram.org`; HSTS on. Request bodies are limited to 64 KB except
`/api/ideas` (11 MB). Both form endpoints have an Nginx rate limit.

## 6. Firewall

Only if `ufw` is already in use, or after confirming no other service needs more ports:
`sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable`. Port 3100 stays closed (127.0.0.1 only).

## 7. Backups

There is no server database to back up. The data lives in Google:

- Sheets keeps version history automatically; Drive keeps deleted files in trash for 30 days.
- Recommended: a scheduled export of both spreadsheets (e.g. weekly download to a restricted backup folder by the
  team).
- On the server, back up `/etc/tinkergram/` (config and OAuth credentials file) securely. If lost, simply re-run
  `npm run google:authorize`; the data in Google is unaffected, and check `/var/lib/tinkergram/orphaned-uploads.jsonl`
  via `npm run google:check`.

## 8. Logs and rollback

- App: `/var/log/tinkergram/app.log`, `error.log` (`pm2 logs tinkergram`); add `pm2 install pm2-logrotate`.
  Lines starting `[tinkergram]` are storage failures (reference numbers only, no personal data).
- Nginx: `/var/log/nginx/tinkergram.*.log`.
- Roll back: `sudo -u tinkergram bash /srv/tinkergram/repo/deploy/scripts/rollback.sh` (code only; no data migration).

## 9. Post-deploy checklist

- [ ] `https://tinkergram.org` loads; `http://` and `https://www.` redirect to it; HSTS present
- [ ] Join Community popup: submit a clearly-marked test family → row appears in the membership sheet
- [ ] Submit a Silly Idea with a small image → row in the ideas sheet, file in `Silly Idea Submissions/<year>/`,
      file **not** shared by link
- [ ] A 9 MB file uploads; an 11 MB file is refused with a friendly message
- [ ] `npm run google:check` passes; delete the test rows and file afterwards
