# 49 — A119: a started or completed order no longer stops the whole day (2026-12-23)

## Symptom (Verified)
Batch Labels showed a red line for 2026-12-24: 343 differences with the legacy screen (826 orders, 644 labels):
191 without a label, 143 with a different driver, 9 extra. 2026-12-26 had 208 differences. 2026-12-27 matched.
The automatic repair retried all night and logged `Fleetbase re-synced to the screen: FAILED`.

## Cause (Verified)
Each day held one order completed in the driver app ahead of its delivery day: 34151 (24 Dec, completed 21 Dec) and
34240 (26 Dec, completed 22 Dec). `guardDailyOperationalRows` threw `daily_operational_state_guard`, which abandoned
the sync of the whole day.

## Fix
`ops/fleetbase/nutreeze-orders.php`: orders that are started or completed are left exactly as they are
(`isDailyFrozenOrder`, `splitDailyFrozenRows`); every other order of the day is synced and verified as before. This also
covers a started order that is no longer in the source. The log event `daily_started_orders_left_as_is` lists the order
numbers. If a driver starts an order between the split and the write, that attempt still fails and is retried.

## Verification
- `--self-test` 44/44 in the live container. It has no case for the new rule yet.
- Read-only check on live data, stopping before any write: the old code failed on 24 and 26 Dec with the same error; the
  new code passed on 24, 26 and 27 Dec.
- Installed 2026-12-23 11:05 Kuwait with the owner's approval. Page checks afterwards: 24 Dec 826 = 826 at 11:14;
  26 Dec 631 = 631 at 11:21 (112 without a driver yet). Orders 34151 and 34240 were unchanged.
- Rollback: `nutreeze-orders.php.bak-a119` beside the live file.

## Also in this change
The A118 evening-area code (owner, 2026-12-20) was live on the server but missing from git. The file here is
byte-identical to the live one (md5 `8a1e66d1d473fc49dcac5961c5bf964e`), so it brings A118 in. Its config file stays on
the server only.

## Open
The driver app still lets a driver complete an order before its delivery day.
