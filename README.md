# SUMI

A fictional San Francisco restaurant built with React, TypeScript, Vite and Motion. Hash links and relative URLs support deployment at a domain root or under a repository path.

## Run locally

Use Node 22.12 or newer in the 22 series. Run these commands from the directory containing package.json.

```sh
npm ci
npm run dev
```

## Production and testing

```sh
npm run build
npx playwright install chromium
npm test
npm run preview
```

The build type-checks the project and writes dist/. The test starts a temporary Vite preview and runs Chromium at phone and desktop widths. It exercises the gallery, navigation, all dishes, filters, course progression, seasons, counter capacity, waiting list and session inventory. For a portable copy run `npm run standalone` and open SUMI.html in a modern browser.

## Deploy on GitHub Pages

Create a repository named sumi and push this folder’s contents including .github to main. Select GitHub Actions under Settings → Pages → Build and deployment. Run Deploy SUMI from Actions or push to main. The workflow tests and publishes dist/ and sets the Open Graph image to the deployed URL. No API keys or project secrets are needed.

## Content and privacy

Edit src/data.ts for prices, dishes, tags, sample courses, hours and seating times. src/Booking.tsx models two independent dinner seatings, each with 24 dining places and 8 counter seats. Booking opens for tomorrow through day 60 in San Francisco, excluding Mondays. The dining estimate assumes $85 per guest. Deterministic fictional occupancy is reduced by simulated bookings in the current tab’s session storage. Close the tab to reset. Dietary notes live only in component state. Waitlisting shows a simulated acknowledgement. No details leave the browser. Ingredient exclusions use literal text matches and cannot establish allergen safety.

## Credits

All photography and the neighborhood illustration are AI-generated for this fictional project using OpenAI image generation. No real chef or business endorsement is implied. The mark and geometric seal are original SVG artwork. Each menu item has its own illustrative image linked in src/data.ts. Cormorant Garamond and Instrument Sans are locally bundled via Fontsource under the SIL Open Font License. Preserve the included licenses when redistributing fonts. Replace public/ assets using the same names and aspect ratios and document any new rights or credits here.
