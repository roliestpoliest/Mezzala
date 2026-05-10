# Impact model

Impact estimates peak egress vehicle load near a stadium during a match.

## Formula

```
attendees     = capacity × loadFactor(stage)
carTrips      = attendees × carModeShare(rail proximity, lines) / 2.5
peakVehPerHr  = carTrips / 2.0 / dispersalFactor(highway dist, corridors)
raw           = peakVehPerHr × rushMult × dayMult × stageMult
```

`rushMult = 1 + (rushOverlapMinutes / 60) × 0.25`.
Buckets: Low / Medium / High split at the 33rd and 66th percentile of `raw` across the full match list.

## Inputs

Per venue (`data/venues.json`): `capacity`, `nearestRailM`, `railLinesWithin1km`, `nearestHighwayM`, `highwayCorridors`.
Per match (`data/matches.json`): `stage`, `date`, `kickoffLocal`, `windows.egressClear`.

## Defaults & constants

- `AVG_OCCUPANCY = 2.5` vehicles per attendee party.
- `EGRESS_HOURS = 2.0` — covers the post-match clearance window.
- Load factor: Final 1.00, semi/quarter 0.98, R16/R32 0.94, Third-place 0.88, group 0.95.

## References

- ITE Trip Generation, Land Use 545 (Stadium).
- TCRP Report 165, Transit Capacity and Quality of Service Manual.
- FHWA Friday peak-hour data (PM peak elevated vs Mon–Thu).
