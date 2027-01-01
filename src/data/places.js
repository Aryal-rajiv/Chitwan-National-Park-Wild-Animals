// Positions are [lat, lng] and approximate. They mark a community, not a building.
export const COMMUNITIES = [
  { id: "sauraha", name: "Sauraha", kind: "town", at: [27.5802, 84.5023], text: "Main visitor town, on the Rapti river." },
  { id: "madi", name: "Madi", kind: "town", at: [27.4559, 84.321], text: "Farming valley with forest on every side, reached by road through the park." },
  { id: "bharatpur", name: "Bharatpur", kind: "town", at: [27.6812, 84.4302], text: "Largest city in the district." },
  { id: "ratnanagar", name: "Ratnanagar", kind: "town", at: [27.6218, 84.515], text: "Highway town and turn-off for Sauraha." },
  { id: "kawasoti", name: "Kawasoti", kind: "town", at: [27.6415, 84.1252], text: "Highway town west of the Narayani river." },
  { id: "kumroj", name: "Kumroj", kind: "town", at: [27.5715, 84.5538], text: "Buffer zone community east of Sauraha." },
  { id: "meghauli", name: "Meghauli", kind: "town", at: [27.5812, 84.2349], text: "Community near the meeting of the Rapti and Narayani rivers." },
  { id: "bote-patihani", name: "Patihani", kind: "bote", at: [27.5803, 84.362], text: "Bote Tole is home to about 60 Bote households, an Indigenous people whose livelihood is river fishing." },
  { id: "bote-amaltari", name: "Baghkhor, Amaltari", kind: "bote", at: [27.5723, 84.1125], text: "One of the oldest Bote settlements near the park, close to the Narayani river." }
];

// Conflict incidents reported 2013-2016, by buffer zone committee (Dangol et al. 2020, Table 1).
// Deliberately old and area-wide. Never add recent dates or exact positions: they can help poachers.
export const ELEPHANT_AREAS = [
  { id: "ayodhyapuri", name: "Ayodhyapuri (Madi)", at: [27.432, 84.405], incidents: 226 },
  { id: "bagauda", name: "Bagauda (Madi)", at: [27.432, 84.29], incidents: 53 },
  { id: "rewa", name: "Rewa (Madi)", at: [27.426, 84.342], incidents: 46 },
  { id: "panchpandav", name: "Panch Pandav (Madi)", at: [27.484, 84.28], incidents: 45 },
  { id: "mrigakunja", name: "Mrigakunja (Sauraha)", at: [27.594, 84.528], incidents: 43 },
  { id: "meghauli", name: "Meghauli", at: [27.6, 84.222], incidents: 33 },
  { id: "kerunga", name: "Kerunga", at: [27.59, 84.285], incidents: 28 }
];

export const elephantCount = (incidents) => (incidents >= 100 ? 3 : incidents >= 45 ? 2 : 1);

export const HIGHWAYS = [
  { id: "east-west", name: "East–West Highway", at: [27.6595, 84.215], limitAt: [27.644, 84.475],
    limitText: "40 km/h through the Barandabhar wildlife corridor and Bharatpur." },
  { id: "madi", name: "Bharatpur–Madi road", at: [27.515, 84.318], limitAt: [27.599, 84.378],
    limitText: "40 km/h between Gitanagar and Patihani." },
  { id: "sauraha", name: "Sauraha road", at: null, limitAt: [27.599, 84.483],
    limitText: "40 km/h on Sauraha's main street." }
];

export const LANDMARKS = [
  { name: "CHITWAN NATIONAL PARK", at: [27.49, 84.53], className: "park-name" },
  { name: "PARSA NATIONAL PARK", at: [27.45, 84.785], className: "park-name minor" },
  { name: "Barandabhar forest", at: [27.612, 84.445], className: "forest-name" },
  { name: "Narayani river", at: [27.625, 84.19], className: "river-name" },
  { name: "Rapti river", at: [27.553, 84.425], className: "river-name" },
  { name: "Kasara (park office)", at: [27.5501, 84.3316], className: "forest-name" }
];

// Listed from the top of the map down: a click opens the first zone it lands on.
export const ZONES = [
  { id: "danger", name: "Danger area", short: "Past elephant conflict, 2013–2016",
    text: "People and elephants came into conflict in this wider area in 2013–2016. This is not a current elephant location." },
  { id: "wetlands", name: "Wetlands", short: "Lakes, marshes and oxbows",
    text: "Lakes and marshes. Crocodiles live in the park's rivers and wetlands, so keep back from the water's edge." },
  { id: "red", name: "Red zone", short: "National park, permit needed",
    text: "Inside Chitwan National Park. Entering without a permit is illegal." },
  { id: "blue", name: "Blue zone", short: "Buffer zone, approximate",
    text: "Communities and forest next to the park, where people and wildlife share the land. This edge is an estimate, not the legal boundary." }
];
