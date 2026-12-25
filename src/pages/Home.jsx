import { Link } from "react-router-dom";

const FACTS = [["1973", "Established"], ["953 km²", "Park area"], ["729 km²", "Buffer zone"], ["1984", "World Heritage listing"]];

const WILDLIFE = [
  ["Asian elephant", "Wild elephants move between forest and farmland, where they can damage crops and homes and endanger people."],
  ["One-horned rhinoceros", "Nepal's 2021 census counted 694 rhinos in Chitwan."],
  ["Bengal tiger", "The 2022 census counted 128 tigers in Chitwan."],
  ["Sloth bear and leopard", "Both live in the park and surrounding forests."],
  ["Gharial and mugger", "Two crocodilians found in the park's rivers and wetlands."],
  ["Birds", "More than 500 species have been recorded."]
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Living alongside Chitwan's wildlife</h1>
        <p>Learn about Nepal's first national park, and help reduce conflict between people and wild animals in the communities around it.</p>
        <Link className="button" to="/map">Open the map</Link>
      </section>
      <main>
        <section>
          <h2>About the park</h2>
          <p>Chitwan National Park was established in 1973 as Nepal's first national park and became a UNESCO World Heritage Site in 1984. It protects sal forest, grassland and river floodplain in the Inner Terai lowlands.</p>
          <ul className="facts">
            {FACTS.map(([value, label]) => <li key={label}><strong>{value}</strong>{label}</li>)}
          </ul>
        </section>
        <section>
          <h2>Where it is</h2>
          <p>The park lies in south-central Nepal, across parts of Chitwan, Nawalparasi, Parsa and Makwanpur districts. The Rapti and Narayani rivers form much of its northern and western edges. Parsa National Park adjoins it to the east, and India's Valmiki Tiger Reserve lies to the south.</p>
          <p>Sauraha, on the Rapti river, is the main visitor town. The park headquarters is at Kasara.</p>
        </section>
        <section>
          <h2>Wildlife</h2>
          <div className="cards">
            {WILDLIFE.map(([name, text]) => <article key={name}><h3>{name}</h3><p>{text}</p></article>)}
          </div>
        </section>
        <section>
          <h2>If you meet a wild elephant</h2>
          <ul>
            <li>Keep well away and move to a safe building or vehicle. Do not approach.</li>
            <li>Do not throw things, use fire crackers at close range, or surround the animal.</li>
            <li>Do not use flash or gather to take photos.</li>
            <li>Warn your neighbours and tell the park office, buffer zone committee or police (dial 100 in Nepal).</li>
          </ul>
        </section>
      </main>
      <footer>
        <p>Figures should be checked against current government publications. Sources:{" "}
          <a href="https://kathmandupost.com/climate-environment/2021/04/10/nepal-has-752-one-horned-rhinos-new-census-reveals">2021 rhino census (Kathmandu Post)</a>,{" "}
          <a href="https://worldheritageoutlook.iucn.org/node/1011">IUCN World Heritage Outlook</a>.</p>
      </footer>
    </>
  );
}
