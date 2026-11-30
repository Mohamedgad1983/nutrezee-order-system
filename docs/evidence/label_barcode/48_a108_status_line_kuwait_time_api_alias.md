# A108 — Batch Labels status line: wording, Kuwait time, and the admin proxy reaching the wrong container (2026-11-30)

**Trigger (owner, 2026-11-30):** a kitchen operator asked for "a system update" before printing meal stickers; the
page showed `… 07:50 AM · last change Nov 29, 05:46 PM (Kuwait)`. Owner: "why no update until now?"

## What was true (Verified, staging 2026-11-30 15:02 Kuwait)
- The data was current. Partner feed ran every 30 min with 0 failures; print checks: 30 Nov 871 = 871,
  1 Dec 887 = 887, 2 Dec 874 = 874, 0 differences.
- "last change" is the app's own last edit time for that day, not our last refresh. The operator read it as a delay.

## Three defects found
1. **Wording.** `checked … · last change …` reads as "stale". New line:
   `✔ Orders data is up to date — checked <t> (Kuwait) · no changes in the app since <t>` (EN + AR);
   `⚠ Orders data was last checked <t> — it may be old` only when the last check is older than 3 h.
2. **Times were 3 hours behind (Verified in the live console).** The Fleetbase Console replaces
   `Intl.DateTimeFormat` with a polyfill that ignores `timeZone` and the locale, so the line printed UTC under
   the word "(Kuwait)" (`2026-11-30T13:20:40Z` showed as `Nov 30, 01:20 PM`; resolved zone `UTC`). The time is
   now built by hand at UTC+3. After the fix the page showed `checked 30 Nov, 17:32 (Kuwait)` at 17:36 Kuwait.
3. **Admin proxy sent requests to the wrong container (Verified).** `nginx.admin.conf` proxied to `api:3000`.
   On the shared Docker network three containers carry the alias `api` (`nutrezee-api-1`,
   `nutreeze-dashboard-api`, `nzclone-api`); nginx resolved all three at start (26 Nov) and round-robined.
   2,042 `connect() failed (111)` in 24 h (~120–140 per working hour); in 3 h on `/fleet-ops/labels`:
   629×200, 3×502, 9×503, 1×504. Repo fix: the API gets the alias `nutrezee-api` and the proxy targets it.

## Releases (2026-11-30)
- Console `fleetbase-console:a108-1` (ext 0.3.34, wording) → gate 13/13 → live 16:24 Kuwait.
- Console `fleetbase-console:a108-2` (ext 0.3.35, Kuwait time, CONSOLE_RELEASE 0.7.48-a108.2) → gate 13/13 → live
  17:29 Kuwait; image 8b969012c4f4. Rollback tag `fleetbase-console:pre-a108-20261130` (= a102-1, 952a03848ce9):
  `docker tag fleetbase-console:pre-a108-20261130 fleetbase-console:latest && (cd /opt/fleetbase && docker compose up -d --no-deps --no-build console)`.
- **Hotfix on the running admin container (not an image change):** `proxy_pass` → `http://nutrezee-api-1:3000`,
  `nginx -t`, `nginx -s reload` at 17:34 Kuwait (backup in the container: `/tmp/default.conf.bak-a108`).
  After it: 60/60 health requests OK and 0 new connect errors. **It is lost if the admin container is recreated
  from the current image** — the next admin + api deploy must come from this change (recreate `api` first so the
  `nutrezee-api` alias exists, then `admin`).

## Not caused by the server (Needs Confirmation for Kuwait clients)
From the owner's Mac (Egypt ISP) about half of new TCP connections to the server never complete. Server capture:
every SYN arrives and every SYN-ACK is sent; failing and working flows differ only by source port; ECN ruled out.
That is loss on the return path between the host and that ISP. A Kuwait client was served normally during the
session; whether Kuwait clients see the same loss is unknown.

## Tests
TS-U: status-line wording, stale warning, Kuwait time with a broken `Intl`, proxy alias. 240 pass; lint and typecheck clean.
