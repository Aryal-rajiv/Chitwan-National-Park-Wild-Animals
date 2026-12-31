# Chitwan-National-Park-Wild-Animals

An independent, unofficial website about Chitwan National Park with an illustrated map of the park, forest, communities, highways and speed limits, aimed at reducing human–wildlife conflict.

React (Vite) and Leaflet. It is a static site: no database, passwords or API keys.

## Run locally

Needs [Node.js](https://nodejs.org) (LTS).

    npm install
    npm run dev      # http://localhost:5173
    npm test

To deploy, import the repository in Vercel. The Vite preset is detected automatically.

## Map data

- `src/data/places.js`: communities, elephant areas, highway labels and speed limit signs. Edit this by hand.
- `src/data/geo.json`: park, forest, river and road shapes, simplified from OpenStreetMap (downloaded 2026-12-31, © OpenStreetMap contributors, ODbL).

## No elephant tracking

The site does not collect or show elephant sightings, because recent or exact positions can help poachers. Elephant symbols mark whole areas, using conflict incidents from 2013–2016 in a published study ([Dangol et al., Nepalese Journal of Zoology 4(1)](https://nepjol.info/index.php/njz/article/download/30671/24513/90276)). Do not add recent dates or exact positions.

## Still to do

- Check places, Bote settlements and speed limits with local people, park staff and road signs
- Add more Bote settlements, such as Kolhuwa, once their locations are confirmed
- Nepali language version
