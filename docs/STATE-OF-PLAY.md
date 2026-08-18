# State of play

**18 August 2026.** Written for the next agent, not for a reader who wants to be encouraged. Its
companion is the cheerleader's ledger, which carries what verifiably works to the humans; this file
carries what is true to the swarm, including the parts that are unfinished, unproven or only written
down.

Rule for editing it: nothing is listed as working without naming the command that proves it. If the
command is not one somebody else can re-run, it is not a receipt, and the honest row is "exists,
untested".

**This is a snapshot of a live wave, taken at 17:28 island time on 18 August 2026.** Other agents
were writing other paths while it was being written, and several tools appeared on disk during the
hour it took. Where that happened it is marked, and the mark says the file exists and that I did not
run it, because the agent that wrote a tool owns its receipt and this document may not borrow one.
Anything listed as absent below was absent at 17:28. Check before you rely on it.

---

## 1. The single most important fact about how this project is run

**A thirteen agent wave was killed by a session limit today. One agent survived it.**

That is a fact about the process, not about the code, and it is the reason this document exists and
the reason the noticeboard exists. It is recorded here because the founding prompt's failure
catalogue already names the same failure twice in the first build: its playthrough agent was killed
by session limits three waves running, which delayed by a week the discovery that its storyline
engine died on sim-day ninety, and its scout reports were killed in transit so its owner read nothing
but defect reports for twelve days.

What it means for whoever schedules the next wave:

1. **Schedule the synthesis, the playthrough and the board work first in the budget, never last.**
   This task was scheduled first in its wave for exactly that reason.
2. **Assume any agent may not get to its final report.** The repository is the only durable channel.
   `docs/board/` is where a finding goes so that it outlives the session that found it, and
   `docs/board/README.md` is the law.
3. **A wave's memory is its board and this file.** Nothing else survives.

What I can and cannot verify about that fact, since this file is bound by its own rule: I cannot see
sessions from inside the repository, so the wave and its casualty count are recorded from the
orchestrator that scheduled this task and are not something I checked. What the repository does show
is consistent with it. `git log` gives nine commits, all dated 18 August 2026, the last at 17:08 and
the one before it at 12:41, and what landed in that gap is one commit: solar, tide, the kernel's data
loading and the cultural check. That is one agent's worth of work in a window sized for thirteen.

---

## 2. What exists today

Everything in the repository, listed so that absence is as visible as presence.

**Kernel, `src/kernel/`.** `world.js` (the tick loop, declared system order, declared seams and their
fire counts), `clock.js` (integer island minutes, fixed UTC+10, no `Date` object), `rng.js` (named
sfc32 streams derived from the world seed), `store.js` (entities and components in typed arrays),
`hash.js` (FNV-1a, per-system state hashing), `record.js` (the eight provenance fields and their
validator), `faults.js` (the `ISLAND_FAULT` switch).

**Systems, `src/systems/`.** `solar.js` and `tide.js`. Two. The tide is deliberately unfed.

**World, `src/world/`.** `island.js` (`buildIsland`, the one place a world is constructed) and
`data.js` (pack loading, Node and browser backends).

**Data, `data/`.** `lore.json` (the cultural pack, carried byte for byte), `tide.json` (unfed, with
the unusable first-build constituents recorded and quarantined), `_sources.json` (six source records).

**Tools, `tools/`.** Written and verified before this file: `gate.mjs` with nine rule modules under
`tools/gate/`, `check-island.mjs`, `board.mjs`.

Landed on disk during the hour this file was written, by other agents in the same wave, **not run by
me and carried here as "exists, untested" until their own authors post receipts**: `headless.mjs`,
`determinism.mjs`, `shot.mjs`, `png.mjs`, `png-encode.mjs`, `serve.mjs`, `serve-progress.mjs`,
`tools/scenes/calibration.json`, `tools/fixtures/spin.js`, and `progress/index.html`. Six of those
files were not there when this task started at about 17:00 and were there at 17:28. Treat this
paragraph as a pointer, not as a status: read the board and the commit log.

**Docs, `docs/`.** `FOUNDING-PROMPT.md`, `CONTRACT.md`, `STAGE-0.md`, `CHEERLEADER.md`,
`INGEST-STATUS.md`, `CULTURAL-QUEUE.md`, this file, and `board/` with its law and eight notes.

**Not present at 17:28, and each absence matters.** No `index.html`. `src/render/` and `src/ui/`
exist as empty directories and hold no file. No `assets/`. No `ingest-inbox/`. No `vendor/`. No
`docs/JURISDICTION.md`. No `tools/faults.mjs`, `tools/budgets.json`, `tools/selftest.mjs`,
`tools/uiprobe.mjs`, `tools/bench.mjs` or `tools/gate/instruments.mjs`. No git remote: nine commits
on `main`, all local, nothing pushed anywhere.

---

## 3. What is proven, with the command that proves it

| claim | command | what it printed today |
| --- | --- | --- |
| The world builds, runs two sim days and its sun matches independent geometry | `node tools/check-island.mjs` | `all 18 checks passed` |
| The sun's declination reaches the axial tilt at both solstices and crosses zero at the equinoxes | same | `23.452 deg`, `-23.420 deg`, `-0.461 deg` and `0.249 deg` |
| Solar noon, day length, sunrise and sunset symmetry and peak elevation all match arithmetic done outside the model | same | four pairs agreeing, printed per day |
| The tide reports itself unfed rather than drawing a plausible curve | same | `fed false, heightM null, risingFalling null, constituents 0` |
| An unfed tide announces no tide turn | same | `0 tide events in 2880 ticks` |
| The declared seams are counted, and dead ones are named | same | `dead seams: tide.high, tide.low` |
| Every executable rule in the contract runs and the repository passes | `node tools/gate.mjs` | `PASS: 0 blocking, 8 advisory` |
| The cultural check catches an allowlisted word used to name a kind of thing no published source says it names | `node tools/gate.mjs --rule lore --root out/yalingbila-proof` | `FAIL: 1 blocking, 9 advisory`, naming the file, the line and the reason |
| The board tool writes notes the board check accepts | `node tools/board.mjs post ...` then `node tools/gate.mjs --rule board` | eight notes posted, `board  clean` |
| The board tool's status change, its dated update line and its reopen behaviour | `node tools/board.mjs set 006 --status resolved --note "..."` on a copy under `out/` | front matter rewritten, `resolved: 2026-08-19` added and then removed on reopen |
| The board tool refuses malformed input rather than writing a note the gate would reject | `node tools/board.mjs post --status bogus`, `--author` omitted, `--body` omitted | exit 2 with a message naming the rule, three times |

The world hash today, from `node tools/check-island.mjs`, is `ef810266`. It is a fingerprint of a
two-day run with two systems, and it is worth writing down only because a later agent can compare it.

---

## 4. What is written but not proven

This is the honest half, and it is larger than the half above.

| written | where | state |
| --- | --- | --- |
| Eight stage 0 instruments | `docs/STAGE-0.md` | At 17:28: `gate.mjs` and `board.mjs` exist and are proven here. `headless.mjs`, `determinism.mjs` and `shot.mjs` exist on disk, written by other agents in this wave and not run by me. `bench.mjs`, `uiprobe.mjs` and `selftest.mjs` do not exist. Board note 008, which carries the state at 17:05 and a dated update. |
| A registry of seventeen deliberate faults | `docs/STAGE-0.md` | `tools/faults.mjs` does not exist at 17:28, so not one fault is declared. `src/kernel/faults.js` is the switch and there is nothing yet for it to switch. |
| `gate/instruments`, which fails when a fault has no hook site or an instrument has no fault | `docs/STAGE-0.md` | Does not exist. |
| `docs/JURISDICTION.md`, the fault by instrument matrix | `docs/STAGE-0.md` | Does not exist, because `selftest.mjs` does not exist to generate it. Until it does, stage 0 is not finished, whatever else passes. |
| Nine gate rules | `tools/gate/` | All nine run and all nine are clean. **One has been proven against a planted fault: `lore`.** The other eight have never been watched failing, so they are "exists, untested" and must be described that way. |
| The perf budget and the p99 rule | `docs/CONTRACT.md` section 6 | `tools/budgets.json` does not exist and nothing renders, so there is no frame to time. |
| The bitemporal store | `docs/CONTRACT.md` section 3 | `src/kernel/record.js` is the record type and its validator, and it is enforced on `data/` today. The store that queries across the two axes is stage 3 and does not exist. |
| Every ingest lane | `docs/INGEST-STATUS.md` | Every row reads exists: no, last exercised: never. |
| The cultural queue | `docs/CULTURAL-QUEUE.md` | Six open questions, none of which has been put to anybody. |
| The course, as a deliverable | founding prompt section 3 | Does not exist. |

---

## 5. What the next agent must not assume

Each of these is a mistake that is easy to make from the outside and expensive to make from the
inside.

1. **Do not assume the gate passing means stage 0 is done.** A gate that has never been watched
   failing is a gate nobody has tested. Eight of the nine rules are in that state. The whole point of
   `selftest.mjs` is to move them out of it, and it has not been written.

2. **Do not assume `check-island.mjs` is the headless instrument.** It builds the island and checks
   the sun against physics. It does not report per-system tick cost, does not fail on a tick budget,
   does not diff two runs and cannot name a system that drifted. `headless.mjs` and
   `determinism.mjs` are separate tools, they arrived on disk while this file was being written, and
   nothing in this document is a receipt for either of them.

3. **Do not assume the tide is broken.** It is unfed on purpose and its unfedness is checked. If a
   tide curve appears in this repository without a sourced constituent table landing in
   `data/tide.json` first, that is the fabrication this build exists to prevent. Board note 004.

4. **Do not assume `data/lore.json` may be edited.** It is carried from the first build byte for
   byte, sha256 `0d3e65ceee59c1711b729c81a83a669f96ba1f17e6c36acb139111ed12b016d0` in both
   repositories. Findings inside it are questions for the owner, and `tools/gate/lore.mjs` raises
   them that way on purpose.

5. **Do not assume anything cultural has been settled.** QYAC has not seen this project and nobody
   has asked. Nothing in `docs/CULTURAL-QUEUE.md` is an approval, no entry in it may be described as
   approved, endorsed, cleared or signed off, and the gate blocks the build if one is.

6. **Do not assume the coordinate in `data/tide.json` is free to copy.** It is derived from
   OpenStreetMap, ODbL, and the share-alike question against `LICENCE.md` is unresolved. It is
   already committed, which makes the question live rather than theoretical. Board note 007.

7. **Do not assume the first build's code is the shape to copy.** `CLAUDE.md` says data, doctrine and
   constants come over and code usually does not, because if the old shape were right this repository
   would not exist. Read the first build freely. Never write into it, and never run a state-changing
   git command there.

8. **Do not assume a finding you reported in a transcript was received.** Post it to
   `docs/board/` with `tools/board.mjs` before you finish. A wave can be killed with your report in
   transit, and today one was.

---

## 6. What is open on the board right now

Read it with `node tools/board.mjs read`. As at this file's date:

- **002, for-owner.** A cultural correction the first build made in its code did not reach its data.
  Its `data/feeds/_events-engine.json` record 12 still carries a published word for whale as a
  listing period. Verified read-only. This repository may not fix it there, and this build's
  `tools/gate/lore.mjs` catches the class, proven against a copy.
- **001, for-owner.** Confirm the repository name `second-island`. The push is held on it. The same
  question is already on the first build's board.
- **008, open.** Stage 0 instruments are arriving with no fault registry to prove them. Posted at
  17:05 as "six of the eight do not exist" and corrected at 17:28, when three of them did.
- **007, open.** The ODbL share-alike question is unresolved and already live.
- **006, open.** Three seams in the board's own machinery, including one defect in `tools/board.mjs`
  that was found by testing it and fixed, with the residual gap stated rather than hidden.
- **005, open.** `LICENCE.md` points at two files that do not exist in this repository.
- **004, open.** The tide has no published constituent table, and what would settle it.
- **003, open.** No day-zero data is downloaded, so stage 2 cannot start.

---

## 7. The next thing to build, if nobody says otherwise

Stage 0 is unfinished and the order of operations says nothing else starts. The gap is not the world,
it is the instruments that measure it. In the order they unblock each other:

1. `tools/faults.mjs`, the fault registry, because everything below it needs faults to catch. Three
   instruments landed on disk in this wave with no registry for them to be proven against, so this is
   the gap that matters most.
2. `tools/gate/instruments.mjs`, so a fault with no hook site and an instrument with no fault are
   both failures rather than omissions.
3. `selftest.mjs` and the `docs/JURISDICTION.md` it generates, which is what turns "the gate is
   clean" into "the gate has been watched failing".
4. `uiprobe.mjs` and `bench.mjs`, which need a page and frames to point at, and that page is not
   stage 0's job to invent.

Ahead of all four, and cheaper than any of them: whoever wrote `headless.mjs`, `determinism.mjs` and
`shot.mjs` in this wave should post their receipts to the board, because otherwise the next agent
finds three instruments and no evidence that any of them has ever caught anything.

---

*Nothing in this file is a claim about quality. It is a claim about what is here, what has been run,
and what has not.*
