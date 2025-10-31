import { useState } from "react";
import MainMenu from "./components/MainMenu";
import GuessFlagGame from "./components/GuessFlagGame";
import WordGuessGame from "./components/WordGuessGame";

export default function App() {
  const [view, setView] = useState("menu"); // menu | flag | word
  const [discovered, setDiscovered] = useState(
    JSON.parse(localStorage.getItem("discovered") || "[]")
  );

  const updateDiscovered = (code) => {
    const upper = code.toUpperCase();           // normalize the case
    if (!discovered.includes(upper)) {
      const updated = [...discovered, upper];
      setDiscovered(updated);
      localStorage.setItem("discovered", JSON.stringify(updated));
    }
  };

  return (
    <>
      {view === "menu" && (
        <MainMenu
          discovered={discovered}
          onStartFlag={() => setView("flag")}
          onStartWord={() => setView("word")}
        />
      )}
      {view === "flag" && (
        <GuessFlagGame
          discovered={discovered}
          onQuit={() => setView("menu")}
          onDiscover={updateDiscovered}
        />
      )}
      {view === "word" && (
        <WordGuessGame
          discovered={discovered}
          onQuit={() => setView("menu")}
          onDiscover={updateDiscovered}
        />
      )}
    </>
  );
}
