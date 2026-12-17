import ReloadPrompt from "../../../src/assets/ReloadPrompt";

const redirectLink = (e) => {
  window.location.href = `${e}`;
};

const Dashboard = ({ onStartQuiz }) => (
  <div className="theme-dashboard">
    <div className="app-container">
      <header className="app-header">
        <div className="user-profile">
          <span className="avatar" title="Enrolled Nurse / Student Nurse">
            EN
          </span>
          <div>
            <h1
              onClick={() => redirectLink("/nursing-app/index.html")}
              style={{ cursor: "pointer" }}
            >
              Nursing Quiz Portal
            </h1>
            <p>📋 Clinical Competency & Study App</p>
          </div>
        </div>
        <button id="installBtn" className="install-pill">
          Install App
        </button>
      </header>

      <div className="disclaimer-box">
        <strong>
          <span>⚠️</span> Student Notice & Clinical Disclaimer
        </strong>
        <p>
          I am a nursing student and these quizzes are created for my personal
          study use. While I strive for accuracy, I cannot guarantee that all
          answers are entirely correct.
        </p>
      </div>

      <main className="quiz-grid">
        <button
          onClick={() => onStartQuiz("flashcards")}
          className="quiz-card"
          type="button"
          aria-label="Start Flashcards"
          style={{ "--card-index": 4 }}
        >
          <div className="card-icon" aria-hidden="true">
            🗂️
          </div>
          <div className="card-content">
            <h3>Flashcards</h3>
            <p className="card-description">
              Mix &amp; weight questions from your quizzes
            </p>
            <span className="badge">Study Mode</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("organisation-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Organisation of the Cell</h3>
            <p className="card-description">A quiz on cells</p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("memStr-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Cell Structure</h3>
            <p className="card-description">
              Membranous Structures of the Cell
            </p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("erGo-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Cell Structure</h3>
            <p className="card-description">ER and the Golgi Apparatus</p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("lyPe-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Cell Structure</h3>
            <p className="card-description">Lysosomes and Peroxisomes</p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("mi-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Cell Structure</h3>
            <p className="card-description">Mitochondria</p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("cy-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Cell Structure</h3>
            <p className="card-description">Cell Cytoskeleton</p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("nu-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Cell Structure</h3>
            <p className="card-description">The Nucleus</p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("en-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Functional Systems of the Cell</h3>
            <p className="card-description">Endocytosis</p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("ly-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Functional Systems of the Cell</h3>
            <p className="card-description">
              Lysosomes Digest Pinocytotic and Phagocytic Foreign Substances
            </p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => onStartQuiz("sy-quiz")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Functional Systems of the Cell</h3>
            <p className="card-description">
              Synthesis of Cellular Structures by the Endoplasmic Reticulum and
              Golgi Apparatus
            </p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>

        <button
          onClick={() => alert("This quiz is not available yet.")}
          className="quiz-card"
          type="button"
          aria-label="Start Quiz: Overview of Anatomy and Physiology"
          style={{ "--card-index": 1 }}
        >
          <div className="card-icon" aria-hidden="true">
            🧍
          </div>
          <div className="card-content">
            <h3>Functional Systems of the Cell</h3>
            <p className="card-description">
              Mitochondria Extract Energy From Nutrients
            </p>
            <span className="badge">A&E Overview</span>
          </div>
          <div className="arrow" aria-hidden="true">
            →
          </div>
        </button>
      </main>
    </div>
    <ReloadPrompt />
  </div>
);

export default Dashboard;
