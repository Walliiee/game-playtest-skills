---
name: "game-save-check"
description: "Test save integrity in games and other stateful apps. Use for inventory, rewards paid twice, missing progress after reconnect, old saves, shared ownership, offline retries and conflicts across devices. Work with local synthetic fixtures."
---

# Check one promise across saves

Pick a promise a player can verify. If two devices sell the same final shell at four coins, the owner can spend those four coins once. Another player should keep their own balance. Write the expected result before reading the conflict resolution code.

## Map the path

1. Read the game's rules, current tests and relevant version history. Identify what belongs to a visit, a player, a shared place or an account. Find every action that can consume the same stock.
2. Follow the control through eligibility, payment, local persistence, transfer, reconciliation and the next load. Identify which step confirms a transaction, how its identity survives retries and when the UI shows an optimistic success.
3. Use a disposable service fixture and two independent stores. Set explicit starting balances, recent history and an unrelated player's recognisable state. Give both clients the same confirmed revision. Never point a fault-injection test at hosted data, a real profile or a production service. Keep dumps and credentials out of evidence.

## Exercise ordering and recovery

- Run one legitimate sale first. Then try two sales with enough stock, two different owners, and two attempts on one last item. Submit both intents before synchronising either one. Reverse the first writer. Use distinct transaction IDs for separate actions.
- For each order, deliver normally, drop the first request before it arrives, then lose only the response after acceptance. Verify whether the service actually applied the first write. Have the other device act before retrying the original transaction with the same ID.
- Compare the service, both local stores and a fresh reader. Check each owner, stock, history, available money and actual spendability against the expected values. Two clients can agree on the wrong total. Verify visible confirmations, reversals, prompts and recovery after reload too.
- Reproduce the earlier visits and reloads. Compare a clean profile with the same final balance. Change one factor, such as a different spend or a purchase before reconnecting. Where timestamps matter, test an exact tie and a one-millisecond gap.
- For a multiplayer claim, also exercise two independent browser contexts or processes using the real local UI and a simulated transport. Two tabs backed by one store only prove same-store behaviour.

## Check an upgrade

Find the first released writer of each field, including supported previews. Run that build and its predecessor. Compare a clean exit with an older client left open during the upgrade. Two builds together can create a state neither writes alone.

Before deleting an unmarked copy, try both a lost marker and an older format that never wrote one. Compare a stale copy that restores a spent reward with the only surviving copy of a legitimate reward. If every stored key is identical, the data cannot justify an automatic choice.

Use the [two-checkpoint shop trial](references/upgrade.md) to replace an older receipt, reopen and spend on each device. Count items after another sync. Agreement on the first balance can hide a duplicate spend.

## Interrupt a replacement

In a disposable store, export before and after a reward. Keep a normal import as a control. Lose the primary after startup. Try both exports at capacity, then shrink storage on retry. Check which copy existed before replacement.

With both versions open, interrupt the old writer after it records the pending transfer but before progress changes. Wait for the newer tab to receive the notification. Can it earn exactly the incoming balance? Compare a normal sync and a separate profile. Test a write before notification separately. Reopen, lose the primary between visits and reopen again.

For both acceptance and refusal, lose the reply. Separately make only the receipt temporarily unreadable. Stop before and after backup cleanup. Refuse cleanup and repeat the import. Try both recovery choices and a separate loss of the replacement record. Restore access, recover, reopen and try claiming again. Rollback must preserve the device’s claim status and spendable balance together. Acceptance must restore the export’s pair. Check for both lost and duplicate payments.

## Calibrate the check

Run the [offline model](scripts/sale-replay.mjs) with Node 20 or newer from this skill directory.

```sh
node scripts/sale-replay.mjs
node scripts/sale-replay.mjs --fault
```

The first command checks 21 synthetic cases. The second deliberately credits an accepted retry twice and should exit with status 1 and seven disagreements. One normal control has two shells and two independent sales. Its owner earns eight coins. Clamping the outcome to four would make the scarce case pass while breaking that control.

For a real test, map the same case table to the game's public actions and existing fixture. Replace the toy service with that fixture. Independently define the game's starting and expected values. The model's delivery order uses a single authoritative service and serial commits. It cannot certify an offline merge algorithm or prove that an incident occurred.

## Report

Lead with the smallest reproducible disagreement. Include build, initial state, action and delivery order, whether the service committed, expected and actual state at every reader, controls, skips and untested layers. Preserve a red regression on the earlier build. After a repair repeat both the fault and a legitimate independent transaction. Use the project's release checks for shared data changes.
