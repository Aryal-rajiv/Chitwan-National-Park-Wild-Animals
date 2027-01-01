# Chitwan-National-Park-Wild-Animals

An independent, unofficial interactive map of Chitwan National Park, aimed at reducing human–wildlife conflict. The map is the whole site: it opens full screen.

Built with React (Vite) and MapLibre GL. It is a static site: no database, passwords or API keys.

## What we have done

- Full-screen map with smooth zooming, panning, tilting and rotating
- Four zones that can be switched on and off, and clicked for an explanation:
  - **Red zone**: the national park, where a permit is needed
  - **Blue zone**: the buffer zone around the park (approximate)
  - **Wetlands**: lakes, marshes and oxbows
  - **Danger areas**: wider areas with past elephant conflict, 2013–2016
- Hill shading, rivers and forest
- Towns and Bote communities, with buttons that fly to each one
- Highways and 40 km/h speed limit stretches
- Advice on what to do if you meet a wild elephant
- Layout for phones and computers
- Automated tests for the map data and shapes

## Run locally

Needs [Node.js](https://nodejs.org) (LTS).

    npm install
    npm run dev      # http://localhost:5173
    npm test

To deploy, import the repository in Vercel. The Vite preset is detected automatically.

## Map data

- `src/data/places.js`: zone descriptions, communities, elephant areas, highway labels and speed limit signs. Edit this by hand. Positions are approximate.
- `src/data/geo.json`: park, forest, river and road shapes, simplified from OpenStreetMap (downloaded 2026-12-31, © OpenStreetMap contributors, ODbL).
- `src/data/zones.json`: wetlands from OpenStreetMap (downloaded 2027-01-01, same licence), and the blue zone.
- Hill shading is loaded from [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) while the map is open. Without it, the rest of the map still works.

The blue zone is **not the legal boundary**. It is the land in Nepal within about 3.5 km of the park, a distance chosen so that its area matches the 729 km² in the [park brochure](https://dnpwc.gov.np/media/publication/Chitwan_brochure_2019.pdf).

## No elephant tracking

The site does not collect or show elephant sightings, because recent or exact positions can help poachers. Danger areas and elephant symbols mark whole areas, using conflict incidents from 2013–2016 in a published study ([Dangol et al., Nepalese Journal of Zoology 4(1)](https://nepjol.info/index.php/njz/article/download/30671/24513/90276)). Do not add recent dates or exact positions.
