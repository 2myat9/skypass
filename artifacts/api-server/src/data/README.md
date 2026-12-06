# Geography reference data

The app bundles airport coordinates and country metadata so logging a flight
never depends on a paid or rate-limited third-party service.

- `airports.json`: IATA-coded airports from [OurAirports](https://ourairports.com/data/),
  released into the public domain.
  Source: https://davidmegginson.github.io/ourairports-data/airports.csv
  Where a code has been reassigned, the active scheduled airport takes precedence.
- `countries.json`: common country names, ISO alpha-2 codes and regions from
  [mledoze/countries](https://github.com/mledoze/countries), ODbL-1.0.

Rebuild with `python scripts/import-passport-geography.py`.
Coordinates are for approximate great-circle distances, not actual flown routes.
Estimated flight time uses 800 km/h plus 30 minutes and is not a flight schedule.
