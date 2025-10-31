import { useState, useEffect } from "react";
import countries from "../data/countries.json";
import "./GuessFlagGame.css";

export default function GuessFlagGame({ onQuit, onDiscover, discovered }) {
  const [question, setQuestion] = useState(null);
  const [options, setOptions] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showPlusOne, setShowPlusOne] = useState(false);

  const newQuestion = () => {
    const random = countries[Math.floor(Math.random() * countries.length)];

    // ✅ Make sure options are unique
    const pool = [...countries].filter((c) => c.code !== random.code);
    const wrongChoices = pool.sort(() => 0.5 - Math.random()).slice(0, 3);
    const uniqueOptions = [...wrongChoices, random].sort(() => 0.5 - Math.random());

    setQuestion(random);
    setOptions(uniqueOptions);
    setFeedback("");
  };

  useEffect(() => {
    newQuestion();
  }, []);

  const handleAnswer = (name) => {
    if (name === question.name) {
      setFeedback("✅ Correct!");
      onDiscover(question.code.toUpperCase());
      setScore((prev) => prev + 1);
      setStreak((prev) => prev + 1);

      // Show "+1" animation briefly
      setShowPlusOne(true);
      setTimeout(() => setShowPlusOne(false), 700);

      setTimeout(newQuestion, 1000);
    } else {
      setFeedback("❌ Try again!");
      setStreak(0);
    }
  };

  return (
    <div className="game-container">
      <h2>🎌 Guess the Flag</h2>

      <div className="scoreboard">
        <div>🏆 Score: {score}</div>
        <div>🔥 Streak: {streak}</div>
      </div>

      {showPlusOne && <div className="plus-one">+1</div>}

      {question && (
        <>
          <img src={question.flag} alt={question.name} width={200} />
          <div className="options">
            {options.map((c) => (
              <button key={`${c.code}-${c.name}`} onClick={() => handleAnswer(c.name)}>
                {c.name}
              </button>
            ))}
          </div>
        </>
      )}

      <p className="feedback">{feedback}</p>
      <button onClick={onQuit}>Quit</button>
    </div>
  );
}
