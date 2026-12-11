"""Fetch DE-LU day-ahead prices from Energy-Charts (Fraunhofer ISE) and embed them in index.html.

The API only allows browser calls from its own origin, so the page cannot fetch the data itself.
Usage: python fetch_prices.py   (last 6 days, today and tomorrow, if tomorrow is published yet)
"""
import datetime as dt
import json
import pathlib
import re
import urllib.request

today = dt.date.today()
url = (f"https://api.energy-charts.info/price?bzn=DE-LU"
       f"&start={today - dt.timedelta(days=6)}&end={today + dt.timedelta(days=1)}")
with urllib.request.urlopen(url, timeout=30) as r:
    d = json.load(r)

pairs = [(t, p) for t, p in zip(d["unix_seconds"], d["price"]) if p is not None]
t, p = [x[0] for x in pairs], [x[1] for x in pairs]
# The page assumes an unbroken 15-minute series; fail loudly instead of planning on a gap.
assert t and all(b - a == 900 for a, b in zip(t, t[1:])), "expected an unbroken 15-minute series"
assert d["unit"] == "EUR / MWh", d["unit"]

data = {"bzn": "DE-LU", "fetched": dt.datetime.now().strftime("%d %b %Y %H:%M"),
        "license": d["license_info"], "t": t, "p": p}
page = pathlib.Path(__file__).with_name("index.html")
html = page.read_text(encoding="utf-8")
html, hits = re.subn(r'(<script id="prices" type="application/json">).*?(</script>)',
                     lambda m: m[1] + json.dumps(data, separators=(",", ":")) + m[2], html, flags=re.S)
assert hits == 1, "price placeholder not found in index.html"
page.write_text(html, encoding="utf-8")
print(f"{len(p)} quarter-hours, {dt.datetime.fromtimestamp(t[0])} to {dt.datetime.fromtimestamp(t[-1])}, "
      f"{min(p):.2f} to {max(p):.2f} EUR/MWh")
