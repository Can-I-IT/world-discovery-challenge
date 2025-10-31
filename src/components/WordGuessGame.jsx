import { useState, useEffect } from "react";
import countries from "../data/countries.json";
import "./WordGuessGame.css";

export default function WordGuessGame({ onQuit, onDiscover, discovered }) {
  const [question, setQuestion] = useState(null);
  const [letters, setLetters] = useState([]);
  const [answer, setAnswer] = useState([]);
  const [locked, setLocked] = useState([]); // locked (hinted) slots
  const [feedback, setFeedback] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  // 🧩 Generate new question
  const newQuestion = () => {
    const random = countries[Math.floor(Math.random() * countries.length)];
    const cleanName = random.name.toUpperCase().replace(/[^A-Z]/g, "");
    const scrambled = cleanName.split("").sort(() => 0.5 - Math.random());

    setQuestion(random);
    setLetters(scrambled.map((l) => ({ char: l, used: false })));
    setAnswer(new Array(cleanName.length).fill(""));
    setLocked(new Array(cleanName.length).fill(false));
    setFeedback("");
    setHintUsed(false);
  };

  useEffect(() => {
    newQuestion();
  }, []);

  const handleLetterClick = (index) => {
    const letter = letters[index];
    if (letter.used) return;

    // find first available (unlocked, empty) slot
    const emptyIndex = answer.findIndex((a, i) => a === "" && !locked[i]);
    if (emptyIndex === -1) return;

    const updatedAnswer = [...answer];
    updatedAnswer[emptyIndex] = letter.char;

    const updatedLetters = [...letters];
    updatedLetters[index].used = true;

    setLetters(updatedLetters);
    setAnswer(updatedAnswer);
  };

  const handleBackspace = () => {
    for (let i = answer.length - 1; i >= 0; i--) {
      if (answer[i] !== "" && !locked[i]) {
        const charToRemove = answer[i];
        const idx = letters.findIndex(
          (l) => l.char === charToRemove && l.used === true
        );

        if (idx !== -1) {
          const updatedLetters = [...letters];
          updatedLetters[idx].used = false;
          setLetters(updatedLetters);
        }

        const updatedAnswer = [...answer];
        updatedAnswer[i] = "";
        setAnswer(updatedAnswer);
        break;
      }
    }
  };

  const handleHint = () => {
    if (!question || hintUsed) return;

    const target = question.name
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .split("");

    const emptyIndices = target
      .map((_, i) => (!answer[i] ? i : null))
      .filter((i) => i !== null);

    if (emptyIndices.length === 0) return;

    const randomIndex =
      emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const hintLetter = target[randomIndex];

    const newAnswer = [...answer];
    newAnswer[randomIndex] = hintLetter;

    const newLocked = [...locked];
    newLocked[randomIndex] = true;

    const updatedLetters = [...letters];
    const idx = updatedLetters.findIndex(
      (l) => l.char === hintLetter && !l.used
    );
    if (idx !== -1) updatedLetters[idx].used = true;

    setLetters(updatedLetters);
    setAnswer(newAnswer);
    setLocked(newLocked);
    setHintUsed(true);

    // 💔 Reset streak
    if (streak > 0) {
      setFeedback("⚠️ Hint used! Streak reset.");
      setStreak(0);
      setTimeout(() => setFeedback(""), 1500);
    }
  };

  const handleSubmit = () => {
    if (!question) return;
    const fullAnswer = answer.join("");
    const correct = question.name.toUpperCase().replace(/[^A-Z]/g, "");

    if (fullAnswer === correct) {
      setFeedback("✅ Correct!");
      onDiscover(question.code.toUpperCase());
      setScore((prev) => prev + 1);
      setStreak((prev) => prev + 1);
      setTimeout(newQuestion, 1000);
    } else {
      setFeedback("❌ Try again!");
      setStreak(0);
      setTimeout(() => setFeedback(""), 1000);
    }
  };

  return (
    <div className="wordguess-container">
      <h2>🧠 Word Guess</h2>

      <div className="scoreboard">
        <div>🏆 Score: {score}</div>
        <div>🔥 Streak: {streak}</div>
      </div>

      {question && (
        <>
          <img
            src={question.flag}
            alt={question.name}
            className="flag-img"
            width={200}
          />

          <div className="answer-box">
            {answer.map((char, i) => (
              <div
                key={i}
                className={`slot ${char ? "filled" : ""} ${
                  locked[i] ? "locked" : ""
                }`}
              >
                {char || ""}
              </div>
            ))}
          </div>

          <div className="letters-grid">
            {letters.map((l, i) => (
              <button
                key={i}
                disabled={l.used}
                className={l.used ? "used" : ""}
                onClick={() => handleLetterClick(i)}
              >
                {l.char}
              </button>
            ))}
          </div>

          <div className="controls">
            <button onClick={handleBackspace}>⬅️ Backspace</button>
            <button onClick={handleHint} disabled={hintUsed}>
              💡 Hint
            </button>
            <button onClick={handleSubmit}>✅ Submit</button>
            <button onClick={newQuestion}>🔄 Skip</button>
          </div>
        </>
      )}

      <p
        className={`feedback ${
          feedback.includes("✅")
            ? "correct"
            : feedback.includes("⚠️")
            ? "warning"
            : "wrong"
        }`}
      >
        {feedback}
      </p>

      <button className="quit-btn" onClick={onQuit}>
        🚪 Quit
      </button>
    </div>
  );
}
