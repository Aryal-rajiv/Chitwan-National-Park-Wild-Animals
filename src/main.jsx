import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import MapPage from "./pages/MapPage.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import "leaflet/dist/leaflet.css";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <p className="notice">Independent project. Not an official website of Chitwan National Park or the Government of Nepal.</p>
      <header>
        <Link className="brand" to="/">Chitwan Wildlife Guide</Link>
        <nav>
          <Link to="/">About the park</Link>
          <Link className="button" to="/map">Elephant map</Link>
        </nav>
      </header>
      <Routes>
        <Route path="/map" element={<MapPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
