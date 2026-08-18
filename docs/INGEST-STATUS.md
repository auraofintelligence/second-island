# Ingest status

The standing pipeline map. The founding prompt's section 3 makes it a law rather than a courtesy:
every ingest lane and connector carries a row here saying what it is, whether it exists, when it was
last actually exercised, what proves that, and what is known to be missing. **"Exists, untested" is an
acceptable honest answer. "Works" without a receipt is not.**

It exists because the first build's pipeline grew lane by lane and was never drawn whole, until its
own owner had to tell his swarm that the pipeline was an unknown and probably incomplete. He was
right. A pipeline nobody can see whole is a pipeline nobody can trust.

**Dated 18 August 2026. Every row reads no and never, and that is the true state of this repository
today.** Nothing has been downloaded, `ingest-inbox/` does not exist, and stage 2 has not begun. A
row changes only when somebody runs the lane and pastes what it printed.

## How to read a row

| column | means |
| --- | --- |
| lane | the source, named as its publisher names it |
| what it is | what the twin would get from it |
| exists | is there code and a committed pack for this lane, yes or no |
| last exercised | the date the lane was last actually run end to end, or `never` |
| proven by | the command whose output is the receipt, or `nothing` |
| known gaps | what is missing, unresolved or unlicensed |

`exists: no` and `last exercised: never` are not the same statement. A lane can exist and never have
been run since the day it was written, which is the state that killed the first build's confidence in
its own connectors, so the two columns are kept apart on purpose.

## The lanes, from the founding prompt's section 5

| lane | what it is | exists | last exercised | proven by | known gaps |
| --- | --- | --- | --- | --- | --- |
| ELVIS LiDAR, elevation.fsdf.org.au | elevation and canopy height for the island terrain | no | never | nothing | Island coverage has not been checked. Coverage is the first question and it decides whether terrain is real or modelled. |
| Queensland Spatial and the DCDB cadastre | lot boundaries, tenure, road reserves | no | never | nothing | Licence terms not read. No download. |
| OpenStreetMap extract of the island | about 1,059 real building footprints, roads, points of interest | no | never | nothing | **Blocked.** The ODbL share-alike question against `LICENCE.md` is unresolved. See the row below and board note 007. |
| TransLink GTFS for South East Queensland | the real 880 and 881 bus routes and the ferry connections, machine-readable | no | never | nothing | Nobody has verified the island routes are present in the feed. GTFS-realtime is the live rung and is a separate lane. |
| GTFS-realtime | live vehicle positions and delays, the live rung above the timetable | no | never | nothing | Depends on the GTFS lane existing first. |
| Tide harmonic constituents, Dunwich standard port | the constituents the tide system already has the sum for | no | never | nothing | **Blocked.** No published table has been obtained. `data/tide.json` is deliberately empty and `src/systems/tide.js` reports itself unfed. See board note 004. |
| BOM registered data service | station observations, the official observation rung | no | never | nothing | Requires proper registration. The undocumented `api.weather.bom.gov.au` is prohibited by its own terms and is not an option. |
| Open-Meteo, CC-BY | the model rung for weather when no observation is fresh | no | never | nothing | No account, no fetch, no cache design. |
| Open-Meteo archive or ERA5 reanalysis | real past weather for the bitemporal store | no | never | nothing | The bitemporal store itself arrives at stage 3. |
| ABS Census DataPacks, SA1 level | population and household structure for the three townships | no | never | nothing | SA1 level is the requirement, not the island SA2. No download. |
| Atlas of Living Australia | real occurrence records for koalas, shorebirds and acid frogs | no | never | nothing | Birdata and eBird for shorebird counts on the flats are two further lanes inside this one. |
| QImagery historical aerials | the past-tense terrain and township deltas, georeferenced | no | never | nothing | Georeferencing is the work, not the download. |
| Trove | digitised newspapers for the historical layer | no | never | nothing | The 1896 to 1898 storm sequence that cut Jumpinpin is the named target. |
| The RCC corpus, already curated | 38 documents, all text-extractable | no | never | nothing | Curated in the first build. Not carried here, not read here. |
| The owner's staged material | the 2012 legislation stack, his 139-placemark map, the noticeboard and events-engine repositories, the scan pipeline | no | never | nothing | Personal data screening applies before any of it lands. `tools/gate/personal.mjs` exists and has never seen a real import. |
| CC0 asset kits, Kenney and Quaternius | interim vehicles and props with no licence friction | no | never | nothing | Nothing is vendored. `vendor/` does not exist. |
| Captured HDRIs of the island sky | image-based lighting, measured rather than styled | no | never | nothing | Capture has not happened. |
| Phone or GoPro video of hero places | source footage for Gaussian splatting | no | never | nothing | Capture has not happened. |

## Lanes that are not a download

These are pipeline rows too. A lane that moves data inside the repository can rot exactly the same
way a lane that fetches it can.

| lane | what it is | exists | last exercised | proven by | known gaps |
| --- | --- | --- | --- | --- | --- |
| `ingest-inbox/` | the sealed staging area every raw import lands in first | no | never | nothing | The directory does not exist. It is already in `.gitignore` and `tools/gate/sealed.mjs` already checks it, so the guard is waiting for the thing it guards. |
| Pack loading | `src/world/data.js`, one loader for Node and the browser | yes | 18 August 2026 | `node tools/check-island.mjs`, which loads `data/tide.json` and runs 18 checks | Exercised in Node only. The browser backend has never been run, because no page exists. |
| Record validation at load | `src/kernel/record.js`, the eight provenance fields | yes | 18 August 2026 | `node tools/gate.mjs --rule provenance`, clean | Exercised against one small pack. It has never seen a large or a malformed import. |

## The unresolved question that blocks a lane

| question | status | why it is live, not theoretical | what would settle it |
| --- | --- | --- | --- |
| Does ODbL share-alike compose with `LICENCE.md`? | **unresolved, blocking** | `data/_sources.json` already registers `osm-nominatim` under ODbL, and `data/tide.json` already carries a coordinate derived from it: the `port` record, lat -27.4992, lon 153.4025, sourced through `first-build-places-pack` to an OpenStreetMap query of 6 August 2026. The solar system reads that same record as the island reference site, so the value is in the running world today. The founding prompt says to resolve this BEFORE committing any derived pack, and one derived value is already committed. | A decision by the owner about how ODbL material is carried, recorded in `LICENCE.md`. The likely shapes are set out in board note 007. Nobody here is qualified to give a legal opinion and none is given. |

## Rules for changing a row

1. A row moves to `exists: yes` when the code and the committed pack are both there, and not before.
2. A row gets a date in `last exercised` only when somebody ran the lane end to end on that date.
   Writing the loader is not exercising the lane.
3. `proven by` names a command. If the receipt is not a command somebody else can re-run, it is not a
   receipt.
4. A blocked lane says what blocks it and points at the board note that carries the detail. A block
   with no note is a block that gets forgotten.
5. When a lane starts producing records, every one of them carries the eight provenance fields, and
   `tools/gate/provenance.mjs` is what says so.
