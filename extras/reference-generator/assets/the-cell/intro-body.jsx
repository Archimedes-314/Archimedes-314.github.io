import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "../../src/index.css";
import "../../src/style.css";
import Dashboard from "./components/Dashboard";
import Flashcards from "./components/Flashcards";
import Quiz from "./components/Quiz";

const App = () => {
  const [currentQuiz, setCurrentQuiz] = useState(null);

  useEffect(() => {
    if (!currentQuiz) {
      document.body.className = "theme-dashboard";
    } else {
      document.body.className = "theme-quiz";
    }
  }, [currentQuiz]);

  return (
    <div>
      {!currentQuiz ? (
        <Dashboard onStartQuiz={(quizType) => setCurrentQuiz(quizType)} />
      ) : currentQuiz === "flashcards" ? (
        <Flashcards onBack={() => setCurrentQuiz(null)} />
      ) : (
        <Quiz quizType={currentQuiz} onBack={() => setCurrentQuiz(null)} />
      )}
    </div>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
