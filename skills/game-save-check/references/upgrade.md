# Can the same credit buy two rewards after an upgrade?

A balance can be correct on every device even when both devices can spend it. Keep testing through the next purchase and a second sync.

## Use a fictional shop

A shell sells for four coins. A paint pot costs two. One player owns everything in this example. Give another player a separate balance to check for accidental transfers.

1. With the **old build**, sell a shell and keep one more. Save, close and reopen. Check that the player has four coins, one shell and no paint. Preserve this checkpoint. If you have only a reconstructed fixture, say which fields you simulated.
2. Open that same confirmed checkpoint on two isolated devices with the **new build**. While disconnected, try selling the remaining shell on each. Reconnect and resolve the two writes. The player should have eight coins, no shells and no paint.
3. Save, quit and reopen both devices. A second reload must leave the balance unchanged. If opening a save triggers a migration write, check the write and verify that the next read does not repeat it.
4. Disconnect again. On each device, try to buy four paint pots. Keep them unused. Rejoin, finish any conflict prompts and inspect the service, both devices and a fresh reader. With a shop that accepts all affordable purchases and reconciles overspending by taking back unused pots, the final balance should be zero with **four pots total**. Eight pots reveal a duplicate spend. Check the other player too.

If the product rejects offline purchases or requires a manual choice, predict the correct outcome for that policy before running the trial. A rejected purchase should explain itself, preserve the balance and leave a way to retry.

## Find the first divergence

- Repeat with a new-format checkpoint showing the same four coins and one shell. A difference points to the upgrade path.
- Have just one device sell the second shell. If both devices can still spend the earlier credit twice, focus on how the old receipt survives the next action.
- Replace the second sale with a single two-coin purchase. Sync before going offline again. Both devices now see one pot and two coins. After spending and rejoining, there should be two pots total, including the first one.
- Try a different item with a different price and a balance that includes an unrelated reward. Write down the expected totals first. Check that a repair preserves legitimate earnings.

Inspect when the old receipt is read, when its amount is carried into the new format, and which action replaces it. Separate money earned, money still available and items bought. If the old format cannot establish the history, record the ambiguity and the product’s rule for resolving it.
