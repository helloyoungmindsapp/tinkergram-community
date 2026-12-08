-- One-time PostgreSQL setup for TinkerGram. Run as the postgres superuser:
--   sudo -u postgres psql -v app_password="'<generated password>'" -f setup-database.sql
-- Creates a dedicated database and a least-privilege role that owns only it.
-- Does not touch any other database on the server.

CREATE ROLE tinkergram_app LOGIN PASSWORD :app_password
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION CONNECTION LIMIT 20;

CREATE DATABASE tinkergram OWNER tinkergram_app ENCODING 'UTF8' TEMPLATE template0;

\connect tinkergram
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT ALL ON SCHEMA public TO tinkergram_app;
