import WorldMap from "./WorldMap";

export default function MainMenu({ discovered, onStartFlag, onStartWord }) {
  const total = 195;
  return (
    <div className="menu-container text-center">
      <h1>🌍 World Discovery Challenge</h1>
      <WorldMap discovered={discovered} />
      <p className="progress-text">
        {discovered.length}/{total} discovered
      </p>
      <div className="buttons">
        <button onClick={onStartFlag}>🎌 Guess the Flag</button>
        <button onClick={onStartWord}>🧠 Word Guess</button>
      </div>
    </div>
  );
}
