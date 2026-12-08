#!/usr/bin/env bash
# READ-ONLY inspection of a DigitalOcean Droplet before deploying TinkerGram.
# Changes nothing. Run as a sudo-capable user and share the output for review:
#   bash inspect-server.sh 2>&1 | tee tinkergram-inspection.txt
set -u

section() { printf '\n===== %s =====\n' "$1"; }
have() { command -v "$1" >/dev/null 2>&1; }

section "System"
uname -a
[ -f /etc/os-release ] && . /etc/os-release && echo "OS: ${PRETTY_NAME:-unknown}"
uptime

section "CPU and memory"
nproc
free -h
section "Disk"
df -h -x tmpfs -x devtmpfs

section "Listening ports (what is already running)"
sudo ss -ltnp 2>/dev/null || ss -ltn

section "Web servers"
for s in nginx apache2 httpd caddy; do
  have systemctl && systemctl is-active --quiet "$s" 2>/dev/null && echo "$s: ACTIVE"
done
if have nginx; then
  nginx -v 2>&1
  echo "-- enabled sites:"; ls -la /etc/nginx/sites-enabled 2>/dev/null
  echo "-- server_name directives:"; sudo grep -RhoE 'server_name[^;]+;' /etc/nginx 2>/dev/null | sort -u
fi

section "TLS certificates"
have certbot && sudo certbot certificates 2>/dev/null || echo "certbot not installed"
ls /etc/letsencrypt/live 2>/dev/null

section "Node.js and process managers"
have node && node -v || echo "node not installed"
have pm2 && pm2 ls || echo "pm2 not installed (or not for this user)"
have docker && sudo docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}' || echo "docker not installed"

section "PostgreSQL"
if have psql; then
  psql --version
  have systemctl && systemctl is-active postgresql 2>/dev/null
  sudo -u postgres psql -Atc "select datname from pg_database where not datistemplate" 2>/dev/null
else
  echo "PostgreSQL client not installed"
fi

section "Firewall"
have ufw && sudo ufw status verbose || echo "ufw not installed"

section "DNS for tinkergram.org (as seen from this server)"
for h in tinkergram.org www.tinkergram.org; do
  printf '%s -> ' "$h"; (getent hosts "$h" | awk '{print $1}' | tr '\n' ' ') || true; echo
done
echo "This server's public IPv4: $(curl -s -4 --max-time 5 https://ifconfig.me || echo unknown)"

section "Done — nothing was changed"
