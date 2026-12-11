Tell it how long a flexible job runs, how many MW it draws and when it is allowed to run, and it finds the cheapest start on real German day-ahead prices (15 minute data from Energy-Charts, Fraunhofer ISE).
For a 4 hour, 2 MW batch on 12 Dec 2026 it moves the start from 08:00 to 10:45 and saves €151 (9.3 %) on energy, a small version of the decisions RIZMO makes for a whole site.

![screenshot](screenshot.png)

## Run it

- Open `index.html` in a browser. It works offline: the prices are embedded in the page.
- Change the day, duration, power, window (earliest start, finish by) or usual start; everything recalculates at once. Hover a bar for its price.
- `python fetch_prices.py` refreshes the embedded prices (last 6 days, today and tomorrow once published). Python 3, standard library only.
- `node selfcheck.mjs` tests the slot search taken straight from `index.html`: hand-made price arrays (window limits, ties, negative prices, a job that does not fit, cost in EUR) and 2000 random windows checked against every possible start.

## Data

Day-ahead prices for bidding zone DE-LU from the public Energy-Charts API by Fraunhofer ISE
(`https://api.energy-charts.info/price?bzn=DE-LU&start=...&end=...`), data from Bundesnetzagentur | SMARD.de under CC BY 4.0.
The API only answers browser requests from its own site (CORS), so a small Python script fetches the prices and writes them into the page instead of the page calling the API live.

Cost is the energy price only (EUR/MWh x MW x 0.25 h per quarter hour), without grid fees, taxes or levies. The job runs as one unbroken block inside one calendar day (Europe/Berlin time).
