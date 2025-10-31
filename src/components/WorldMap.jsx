import { useEffect, useRef, useState, useMemo } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import worldGeoUrl from "../data/world-110m.json";
import countryData from "../data/countries.json";
import "./WorldMap.css";
import { Tooltip } from "react-tooltip";

export default function WorldMap({ discovered }) {
  const prevDiscovered = useRef([]);
  const [showPopup, setShowPopup] = useState(false);
  const firstRender = useRef(true);
  const [popupText, setPopupText] = useState("");

  // 🧩 ISO → Name lookup
  const codeToName = useMemo(() => {
    const map = {};
    countryData.forEach((c) => {
      map[c.code.toUpperCase()] = c.name.toUpperCase();
    });
    return map;
  }, []);

  useEffect(() => {
    if (firstRender.current) {
        // Skip the very first render (page load)
        firstRender.current = false;
        prevDiscovered.current = discovered;
        return;
    }

    const newDiscoveries = discovered.length - prevDiscovered.current.length;
    if (newDiscoveries > 0) {
        setPopupText(`+${newDiscoveries} Discovery${newDiscoveries > 1 ? "ies" : "!"}`);
        setShowPopup(true);
        setTimeout(() => setShowPopup(false), 1500);
    }

    prevDiscovered.current = discovered;
    }, [discovered]);

  return (
    <div className="world-map">
      <ComposableMap projectionConfig={{ scale: 150 }} style={{ width: "100%", height: "auto" }}>
        <Geographies geography={worldGeoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const countryName = (geo.properties.name || "").toUpperCase();
              const isDiscovered = discovered.some((code) => codeToName[code] === countryName);
              const wasDiscovered = prevDiscovered.current.some((code) => codeToName[code] === countryName);
              const justDiscovered = isDiscovered && !wasDiscovered;

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  className={justDiscovered ? "highlight" : ""}
                  data-tooltip-id="mapTip"
                  data-tooltip-content={geo.properties.name}
                  style={{
                    default: {
                      fill: isDiscovered ? "#4caf50" : "#d9d9d9",
                      transition: "fill 0.8s ease",
                      outline: "none",
                    },
                    hover: {
                      fill: isDiscovered ? "#66bb6a" : "#999",
                      outline: "none",
                    },
                    pressed: {
                      fill: "#2e7d32",
                      outline: "none",
                    },
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>

      <Tooltip id="mapTip" style={{ backgroundColor: "#333", color: "#fff" }} />

      {/* ✨ Floating +1 popup */}
      {showPopup && <div className="discovery-popup">{popupText}</div>}
    </div>
  );
}
