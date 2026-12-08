# Deploying to DigitalOcean (tinkergram.org)

Target architecture on one Droplet, fully separate from anything else running there:

```
Internet ──443──▶ Nginx (own server blocks for tinkergram.org / www)
                    └──▶ 127.0.0.1:3100  Next.js standalone server (PM2, user "tinkergram")
                                           └──▶ PostgreSQL 127.0.0.1:5432, database "tinkergram", role "tinkergram_app"
```

> **Status:** not yet deployed. No DigitalOcean access was available while building, so steps 0–1 (inspection) have
> not been run. Nothing below has been executed against a real server.

## Rules

- Do not modify, stop or reconfigure any other application, site, database or certificate on the server.
- Do not purchase resources (Droplet resize, Managed Database, Spaces, App Platform) without written approval.
- Do not change DNS for youngminds.app.

## 0. Inspect first (read-only)

Copy `deploy/scripts/inspect-server.sh` to the Droplet and run it. It changes nothing and reports CPU, RAM, disk,
listening ports, Nginx sites and `server_name`s, certificates, Node/PM2/Docker, PostgreSQL, firewall and DNS.

```bash
bash inspect-server.sh 2>&1 | tee tinkergram-inspection.txt
```

## 1. Decide where to host

| Finding | Decision |
| --- | --- |
| ≥ 1 GB RAM free (≥ 2 GB total recommended), ≥ 5 GB disk free, port 3100 free, Nginx present | Host on the existing Droplet (this guide). |
| Less memory than that | Building Next.js needs ~1–1.5 GB. Options (need approval): add a 2 GB swap file (free), build in CI and upload the release, or resize the Droplet (paid). |
| Existing app uses Apache/Caddy on 80/443 | Add a TinkerGram vhost to that server instead of installing Nginx. |
| No existing Droplet | Create a Droplet (Ubuntu 24.04, 2 GB) — paid, needs approval. App Platform + Managed PostgreSQL is the managed alternative (more expensive, less to maintain). |

PostgreSQL: if a server already runs PostgreSQL for another app, create a separate database and role (step 3) — do not
reuse that app's database or superuser.

## 2. Server packages and user

```bash
# Node.js 22 LTS (NodeSource) — skip if node >= 22.12 already exists
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql postgresql-contrib nginx certbot python3-certbot-nginx git
sudo npm install -g pm2

sudo adduser --system --group --home /srv/tinkergram --shell /bin/bash tinkergram
sudo mkdir -p /srv/tinkergram/releases /etc/tinkergram /var/log/tinkergram /var/backups/tinkergram /var/www/certbot
sudo chown -R tinkergram:tinkergram /srv/tinkergram /var/log/tinkergram /var/backups/tinkergram
sudo chmod 700 /var/backups/tinkergram
```

## 3. PostgreSQL

```bash
PW=$(openssl rand -base64 32 | tr -d '/+=')
sudo -u postgres psql -v app_password="'$PW'" -f /srv/tinkergram/repo/deploy/scripts/setup-database.sql
echo "DATABASE_URL=postgresql://tinkergram_app:$PW@127.0.0.1:5432/tinkergram"   # goes into the env file
```

PostgreSQL must listen on localhost only (`listen_addresses = 'localhost'`, the Ubuntu default). Never open 5432 in the
firewall.

## 4. Code and environment

```bash
sudo -u tinkergram git clone https://github.com/<org>/tinkergram.git /srv/tinkergram/repo
sudo cp /srv/tinkergram/repo/.env.example /etc/tinkergram/tinkergram.env
sudo nano /etc/tinkergram/tinkergram.env       # fill in — see docs/ENVIRONMENT.md
sudo chown root:tinkergram /etc/tinkergram/tinkergram.env && sudo chmod 640 /etc/tinkergram/tinkergram.env
sudo cp /srv/tinkergram/repo/deploy/ecosystem.config.cjs /srv/tinkergram/
```

Production values: `APP_URL=https://tinkergram.org`, `EMAIL_TRANSPORT=smtp`, SMTP credentials,
`GUARDIAN_VERIFICATION_MODE=manual_review`.

## 5. First deploy

```bash
sudo -u tinkergram bash /srv/tinkergram/repo/deploy/scripts/deploy.sh main
sudo -u tinkergram pm2 startup systemd   # prints one sudo command; run it so PM2 starts on boot
```

The deploy script: fetch → `npm ci` → build → **backup DB** → `prisma migrate deploy` → switch `current` symlink →
`pm2 reload` → health check `/api/health` → automatic rollback to the previous release if unhealthy. It keeps the last
5 releases.

## 6. Domain, Nginx and HTTPS

DNS (at the registrar or DigitalOcean DNS):

```
tinkergram.org.      A     <droplet IPv4>
www.tinkergram.org.  CNAME tinkergram.org.
(optional) AAAA records for IPv6
```

Get the certificate first using a temporary HTTP-only block, then install the full config:

```bash
sudo cp /srv/tinkergram/repo/deploy/nginx/tinkergram-proxy.conf /etc/nginx/snippets/
# Temporary: only the port-80 server block from tinkergram.conf, to answer the ACME challenge
sudo certbot certonly --webroot -w /var/www/certbot -d tinkergram.org -d www.tinkergram.org
sudo cp /srv/tinkergram/repo/deploy/nginx/tinkergram.conf /etc/nginx/sites-available/tinkergram.conf
sudo ln -s /etc/nginx/sites-available/tinkergram.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx     # reload, never restart: other sites stay up
```

Canonical host is `https://tinkergram.org`; `http://` and `www` redirect with 301. HSTS is enabled. Certbot's timer
renews automatically (`systemctl list-timers | grep certbot`).

## 7. Firewall

Only if `ufw` is already in use, or after confirming no other service needs additional ports:

```bash
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
```

Port 3100 and 5432 stay closed (both bind to 127.0.0.1).

## 8. Backups

```bash
sudo tee /etc/cron.d/tinkergram-backup >/dev/null <<'EOF'
# Daily PostgreSQL backup at 02:30 IST (21:00 UTC), 14-day retention
0 21 * * * tinkergram bash /srv/tinkergram/repo/deploy/scripts/backup-db.sh daily >> /var/log/tinkergram/backup.log 2>&1
EOF
```

Also enable **DigitalOcean Droplet backups** (weekly snapshots, ~20% of Droplet price — needs approval) and/or copy
dumps off the server (DigitalOcean Spaces — paid, needs approval). Backups that live only on the same Droplet do not
protect against losing the Droplet.

Restore (into a fresh database, then switch `DATABASE_URL`):

```bash
createdb -U postgres tinkergram_restore
pg_restore --no-owner --role=tinkergram_app -d tinkergram_restore /var/backups/tinkergram/<file>.dump
```

Test a restore at least once before launch.

## 9. First admin

```bash
cd /srv/tinkergram/repo && set -a && . /etc/tinkergram/tinkergram.env && set +a
npm run admin:create -- --email <you>@youngminds.app --name "<Full Name>" --role SUPER_ADMIN
```

Send the printed one-time link (valid 48 h) to the person over a trusted channel.

## 10. Logs and rollback

- App: `/var/log/tinkergram/app.log`, `error.log` (`pm2 logs tinkergram`). Add `pm2 install pm2-logrotate`.
- Nginx: `/var/log/nginx/tinkergram.*.log`.
- Roll back code: `sudo -u tinkergram bash /srv/tinkergram/repo/deploy/scripts/rollback.sh`.
- Roll back data: only if a migration was faulty — restore the `pre-deploy` dump taken by that deploy.

## 11. Post-deploy verification checklist

- [ ] `https://tinkergram.org` loads; `http://` and `https://www.` redirect to it
- [ ] SSL Labs grade A; HSTS header present
- [ ] Register a test family with a real inbox; confirmation email arrives (check spam score)
- [ ] Login, logout, forgot/reset password work
- [ ] `/dashboard` and `/admin` redirect when signed out; guardian cannot open `/admin`
- [ ] Admin can search, verify guardian, export CSV; actions appear in `audit_logs`
- [ ] `backup-db.sh` produces a dump; a test restore succeeds
- [ ] Delete test records afterwards
