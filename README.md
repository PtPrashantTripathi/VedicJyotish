# Vedic Jyotish

<p align="center">
  <img
    src="https://raw.githubusercontent.com/PtPrashantTripathi/VedicJyotish/main/public/assets/icon/icon-512x512.png"
    alt="Vedic Jyotish"
    width="180"
  />
</p>

<p align="center">
  <strong>Birth chart, Panchang, Kundli matching, and Hindu time calculations</strong>
</p>

<p align="center">
  <a href="https://ptprashanttripathi.github.io/VedicJyotish/">View the app</a>
  · <a href="https://github.com/PtPrashantTripathi/VedicJyotish/issues/new/choose">Report a bug</a>
  · <a href="https://github.com/PtPrashantTripathi/VedicJyotish/issues/new/choose">Request a feature</a>
</p>

<p align="center">
  <a href="https://ptprashanttripathi.github.io/VedicJyotish/"><img alt="Website status" src="https://img.shields.io/website?url=https%3A%2F%2Fptprashanttripathi.github.io%2FVedicJyotish%2F&style=flat-square"></a>
  <a href="https://github.com/PtPrashantTripathi/VedicJyotish/releases"><img alt="GitHub release" src="https://img.shields.io/github/v/release/PtPrashantTripathi/VedicJyotish?style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/PtPrashantTripathi/VedicJyotish?style=flat-square"></a>
  <a href="https://github.com/PtPrashantTripathi/VedicJyotish/commits/main"><img alt="Last commit" src="https://img.shields.io/github/last-commit/PtPrashantTripathi/VedicJyotish?style=flat-square"></a>
  <a href="https://github.com/PtPrashantTripathi/VedicJyotish/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/PtPrashantTripathi/VedicJyotish?style=flat-square"></a>
</p>

## Features

- **Janam Kundli:** Generate birth charts, planetary placements, Vargas, Yogas,
  Ashtakavarga, house analysis, and Vimshottari Dasha periods.
- **Daily Panchang:** Calculate Tithi, Nakshatra, Yoga, Karana, sunrise, sunset,
  and auspicious and inauspicious time windows.
- **Monthly Panchang:** Review month-level dates, Sankranti, festivals, and
  daily Panchang details.
- **Kundli Matching:** Compare charts and calculate traditional compatibility
  factors for partnerships.
- **Hindu Time:** Calculate Ghati and Istakalin time values for a selected
  location and date.
- **Bilingual interface:** Use the app in Hindi or English.
- **Shareable reports:** Copy or share Kundli results and generated reports.

## Built with

- React and TypeScript
- Vite
- Tailwind CSS
- Luxon
- Swiss Ephemeris (WebAssembly)

## Getting started

### Prerequisites

- Node.js 22 or newer
- pnpm 10 or newer

### Run locally

```sh
git clone https://github.com/PtPrashantTripathi/VedicJyotish.git
cd VedicJyotish
git submodule update --init --recursive
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Available commands

```sh
pnpm dev             # Start the development server
pnpm build           # Run the type build and create a production build
pnpm preview         # Preview the production build
pnpm typecheck       # Check TypeScript types
pnpm lint            # Run ESLint
pnpm format          # Format JavaScript and Python files
pnpm build:database  # Regenerate the location database
```

## Tests

Run the Node test suite with:

```sh
node --test tests/*.test.mjs
```

## Project structure

```text
src/frontend/                  React interface and pages
src/backend/services/          Astrology and Panchang calculations
src/backend/types/             Shared TypeScript types
public/assets/                 Ephemeris data, databases, and icons
tests/                         Node test suites
docs/                          Calculation documentation
tools/                         Database and utility scripts
khagol/                        Standalone astronomy visualizations
```

## Data and licensing

This project is licensed under the terms described in
[LICENSE](LICENSE).

The astronomical calculations use Swiss Ephemeris, developed and maintained by
Astrodienst AG. Swiss Ephemeris is distributed under a dual-license model:
[AGPL v3](https://www.gnu.org/licenses/agpl-3.0.html) or a
[Swiss Ephemeris Professional License](https://www.astro.com/swisseph/).

Geographical location data includes data from
[GeoNames](https://www.geonames.org/), used under the
[Creative Commons Attribution 4.0 License](https://creativecommons.org/licenses/by/4.0/).

## Contributing

Contributions are welcome. Please use a branch and open a pull request:

1. Fork the repository.
2. Create a focused branch.
3. Add or update tests for behavioral changes.
4. Run `pnpm typecheck` and `pnpm lint`.
5. Open a pull request against `main`.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## Support

If Vedic Jyotish is useful to you, the best ways to support the project are to
star the repository, report issues, and contribute improvements.

Astrological calculations are informational and should not replace
professional medical, financial, legal, or other expert advice.

<p align="center">
  Developed with care in India
</p>
