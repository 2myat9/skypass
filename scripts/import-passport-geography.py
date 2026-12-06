"""Build small, bundled reference datasets. No external API is used at runtime."""
import csv
import io
import json
import urllib.request
from pathlib import Path

def fetch(url):
    with urllib.request.urlopen(url, timeout=60) as response:
        return response.read().decode()

root = Path("artifacts/api-server/src/data")
root.mkdir(parents=True, exist_ok=True)
source = json.loads(fetch("https://raw.githubusercontent.com/mledoze/countries/master/countries.json"))
countries = []
for c in source:
    region = c["region"]
    if region == "Americas":
        region = "South America" if c["subregion"] == "South America" else "North America"
    item = {"code": c["cca2"], "name": c["name"]["common"], "continent": region or "Antarctica"}
    countries.append(item)
by_code = {c["code"]: c for c in countries}
rows = csv.DictReader(io.StringIO(fetch("https://davidmegginson.github.io/ourairports-data/airports.csv")))
airports = {}
priorities = {}
for row in rows:
    code = row["iata_code"]
    if len(code) != 3 or not code.isalpha():
        continue
    country = by_code.get(row["iso_country"])
    if not country:
        continue
    try:
        lat, lon = float(row["latitude_deg"]), float(row["longitude_deg"])
    except ValueError:
        continue
    # Some IATA codes have been reassigned. Prefer the active scheduled airport,
    # while retaining old airports whose codes are still useful for past trips.
    priority = (row["scheduled_service"] == "yes", row["type"] != "closed",
                row["type"] == "large_airport", row["type"] == "medium_airport")
    if code in priorities and priority <= priorities[code]:
        continue
    priorities[code] = priority
    airports[code] = {
        "code": code, "name": row["name"], "city": row["municipality"] or row["name"],
        "countryCode": country["code"], "country": country["name"],
        "latitude": lat, "longitude": lon,
    }
for code in ["BKK", "DMK", "HND", "NRT", "SIN", "CDG", "SGN", "HAN", "KUL", "TPE", "RGN", "IST", "KTI", "SAI"]:
    assert code in airports, f"Missing expected airport {code}"
(root / "countries.json").write_text(json.dumps(sorted(countries, key=lambda c: c["name"]), ensure_ascii=False, separators=(",", ":")))
(root / "airports.json").write_text(json.dumps(sorted(airports.values(), key=lambda a: a["code"]), ensure_ascii=False, separators=(",", ":")))
print(f"Imported {len(countries)} countries and {len(airports)} airports.")
