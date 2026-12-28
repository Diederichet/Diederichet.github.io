---
title: AeroReach — General Aviation Travel Simulator
summary: Which airports are within three hours of Greenville, South Carolina? I built AeroReach to compare destinations, then trace how wind, aircraft choice and time on the ground change a trip’s duration and fuel cost.
status: published
application: https://ethandiederich.dev/aeroreach/
source: https://github.com/Diederichet/aeroreach
preview:
  src: /aeroreach-insights.jpg
  alt: AeroReach compares the share of destinations within the same limits for a Cessna 172S and a Piper Archer III.
  width: 1146
  height: 805
---

## Why a radius falls short

Multiply cruise speed by three hours and draw a circle. That gives a traveler a quick sense of scale, but it assumes the aircraft spends every minute at cruise speed. It also puts two equally distant airports on the same footing, even when one is upwind and the other is downwind.

I wanted travelers and aviation students to be able to ask two different questions: **Which destinations fit my constraints?** And for a particular trip, **what would I have to change to make it fit?**

The destination explorer evaluates airports individually and explains exclusions by time, fuel, cost or runway criteria. Select a map point or table row to carry the route into the trip simulator. There you can add stops, change aircraft, schedule visits and refueling, and inspect the resulting timeline. You can save a scenario in the browser or export the calculations and assumptions as CSV and JSON.

<figure>
  <a href="/aeroreach-overview.jpg">
    <img src="/aeroreach-overview.jpg" width="1135" height="490" alt="Enlarge the Greenville destination map. Some excluded airports fall inside the dashed three-hour contour." />
  </a>
  <figcaption>Destination explorer, departing Greenville Downtown (KGMU). The dashed line estimates a time limit. Larger teal points meet the scenario limits; smaller red points do not. Map © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</figcaption>
</figure>

## What changed the shortlist?

In the [Greenville study](https://ethandiederich.dev/aeroreach/#insights), I compared one-way trips to 2,791 other fixed-wing airports in the regional dataset. Each trip started with 24 US gallons and a four-gallon reserve assumption. The three-hour budget included ten minutes of ground engine time and five minutes of arrival processing, with no preflight allowance or runway and cost filters.

**A faster aircraft reached fewer destinations.** In calm air, the Cessna 172S profile met the limits at 1,349 airports. The Piper Archer III reached 1,196. Its modeled cruise speed was one knot higher, but its cruise fuel flow was ten gallons per hour instead of nine. With the same starting fuel, that small speed advantage came at the expense of range.

**A net change hid which destinations moved.** With a 25-knot wind from the west, the Cessna lost 188 destinations and gained 97 compared with calm air. Reporting only “91 fewer” misses the point for someone choosing a specific city: 285 airports changed status.

<figure>
  <a href="/aeroreach-insights.jpg">
    <img src="/aeroreach-insights.jpg" width="1146" height="805" loading="lazy" alt="Enlarge the Insights comparison: 48.3% of candidates meet the Cessna limits versus 42.9% for the Archer, alongside a three-leg trip example." />
  </a>
  <figcaption>Insights pairs the regional comparison with editable examples so a reader can change one assumption and repeat the study.</figcaption>
</figure>

**Time and cost can move independently.** On the Greenville–Columbia–Athens–Greenville loop, extending both visits from ten to forty minutes adds an hour without burning more fuel because the engine is off. For someone budgeting a day of site visits, shortening a stop might matter more than changing aircraft.

## From airport records to a regional dataset

I used Python and pandas to turn [OurAirports downloads](https://ourairports.com/data/) into a versioned JSON snapshot of 5,516 facilities across ten states. The [pipeline](https://github.com/Diederichet/aeroreach/blob/main/pipeline/build.py) filters by region, validates coordinates and identifiers, and joins runway records by numeric airport ID. It counts only explicitly open runways and keeps missing values distinct from zero.

That distinction matters when filtering. If a traveler asks for a minimum runway length, an unknown length and a reported length below the threshold both exclude an airport, but for different reasons. The explorer shows which one applies. The regional inventory also includes facilities such as heliports, so its total is larger than the fixed-wing study population.

## One model for the map and the itinerary

I separated the TypeScript simulation engine from the React interface. The challenge was to compare thousands of airports without freezing the map or introducing a second set of estimates. Browser workers run the regional comparisons in the background using the same engine as the individual trip view. Leaflet displays the geography, Recharts renders comparisons, and Vite packages the app for static hosting.

**Distance and wind.** Each leg starts with great-circle distance and initial true bearing. The model accounts for the airspeed needed to counter a crosswind, then applies the headwind or tailwind component. It stops the estimate if the aircraft cannot hold the track or make forward progress.

**Short trips.** Climb and descent cover distance too. The engine subtracts both before calculating cruise. If they would overlap, it shortens both phases proportionally and omits cruise rather than charging for miles twice.

**Fuel and time.** A chronological ledger advances a UTC clock and charges each activity at its own fuel rate. Fuel carries across legs. The engine checks the balance after landing and taxi, before a purchase can hide a reserve shortfall. It reports the value of fuel consumed separately from cash spent refueling, so a traveler doesn’t count the same fuel twice.

## Checking the calculations

I used a [hand-calculated example](https://github.com/Diederichet/aeroreach/blob/main/docs/methodology.md) to make the order of operations explicit. At 120 knots in calm air, a 60-nautical-mile cruise takes 30 minutes. At ten gallons per hour, that burns five gallons. Starting with nine leaves four, below a five-gallon reserve assumption. Buying fuel at the stop changes the return leg, not the arrival balance.

The [Vitest study tests](https://github.com/Diederichet/aeroreach/blob/main/tests/unit/studies.test.ts) check the destination counts against the bundled snapshot and verify that longer engine-off visits change elapsed time without changing fuel cost. Playwright exercises the compiled application in desktop and mobile Chromium under its deployment path.

## Limits and next steps

AeroReach is an educational simulator, not a flight-planning or navigation tool. The seven editable profiles include provisional performance assumptions. The model uses direct segments and assumed winds, not live weather or assigned routes. It does not establish airport access, runway suitability, terrain clearance or fuel availability. Fuel cost excludes fees and maintenance.

I’d next compare how often destinations stay within budget across a range of winds and turnaround times. That would distinguish destinations that fit only under one favorable assumption from those that fit across several scenarios.
