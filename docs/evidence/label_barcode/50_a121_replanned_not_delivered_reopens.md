# WP-LBL-A121 - a "not delivered" order goes to its new driver

**Problem (27 Dec 2026, order 34344).** The evening driver tried the order and closed it as not
delivered. The customer then moved to the morning slot, which belongs to another driver. A119 leaves
such orders as they are, so the sticker kept the evening driver's name.

**Change.** Before the day's rows are split, the sync reopens an order for the newly planned driver when:

- its status is `not_delivered`;
- its delivery date is today or later (Kuwait);
- its slot is known in the day's slot file;
- the planned driver differs from the assigned one.

Completed orders and orders on the road are not touched. If this step fails, the order stays as it was
and the rest of the day still syncs. Reopened order numbers are logged (`daily_not_delivered_reopened`).

**Do not add a second DISPATCHED tracking status when reopening an order.** The sync then stops the
whole day with `daily_duplicate_dispatch_status`.

**Installed live** 27 Dec 2026, 06:11 Kuwait, with the owner's approval. This file is byte-identical to
the server's (md5 `3fbaa6facd3a2e43b56b3658f976bc54`). Backup beside it: `nutreeze-orders.php.bak-a121`.

**Verified**

- Self-test 44/44; the new rule's cases were added inside an existing test, so the count is unchanged.
- Six cases on the real order inside rolled-back transactions: reopened only when the driver changed;
  same driver, completed, on the road, unknown slot and past day left alone.
- After install, the full sync of 28 Dec completed and verified (851 source orders).

**Not yet seen**

- No order has been reopened by a real run yet; 34344 was corrected by hand before the install.
- In the check of 27 Dec after install, repair round 1 succeeded and round 2 failed. The scheduled
  daytime sync ran at the same time and logged `integration_lock_busy`, so a clash is the likely
  cause; the failed round's own error was not captured.
