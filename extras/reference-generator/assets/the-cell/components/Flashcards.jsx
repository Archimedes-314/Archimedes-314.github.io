import { useMemo, useState } from "react";
import { cy } from "../data/cy.js";
import { erGo } from "../data/erGo.js";
import { lyPe } from "../data/lyPe.js";
import { memStr } from "../data/memStr.js";
import { mi } from "../data/mi.js";
import { nu } from "../data/nu.js";
import { cellOrganisation } from "../data/organisation.js";

const QUIZ_CATALOG = [
  {
    id: "organisation-quiz",
    title: "Organisation of the Cell",
    subtitle: "A quiz on cells",
    data: cellOrganisation,
  },
  {
    id: "memStr-quiz",
    title: "Cell Structure",
    subtitle: "MEMBRANOUS STRUCTURES OF THE CELL",
    data: memStr,
  },
  {
    id: "erGo-quiz",
    title: "The Cytoplasm and its Organelles",
    subtitle: "ER and the Golgi Apparatus",
    data: erGo,
  },
  {
    id: "lyPe-quiz",
    title: "The Cytoplasm and its Organelles",
    subtitle: "Lysosomes and Peroxisomes",
    data: lyPe,
  },
  {
    id: "mi-quiz",
    title: "The Cytoplasm and its Organelles",
    subtitle: "Mitochondria",
    data: mi,
  },
  {
    id: "cy-quiz",
    title: "The Cytoplasm and its Organelles",
    subtitle: "The Cytoskeleton",
    data: cy,
  },
  {
    id: "nu-quiz",
    title: "The Cytoplasm and its Organelles",
    subtitle: "The Nucleus",
    data: nu,
  },
];

const shuffleArray = (array) => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const getFillInBlankAnswers = (item) => {
  if (item.answers && item.answers.length > 0) {
    return item.answers.map((ans) =>
      Array.isArray(ans)
        ? ans
        : typeof ans === "string"
          ? ans.split(",").map((a) => a.trim())
          : [ans],
    );
  }
  if (!item.question) return [];
  const matches = [...item.question.matchAll(/[±≤](.*?)[±≤]/g)];
  return matches.map((m) =>
    m[1]
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean),
  );
};

const getFillInChoiceData = (item) => {
  if (!item.question) return [];
  const matches = [...item.question.matchAll(/≡(.*?)≡/g)];
  return matches.map((m) => {
    const parts = m[1]
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
    return {
      correctAnswer: parts[0],
      options: parts.slice(1),
    };
  });
};

const formatExpectedAnswers = (item) => {
  const choiceDataList = getFillInChoiceData(item);
  const blankAnswers = getFillInBlankAnswers(item);
  const results = [];

  if (blankAnswers.length > 0) {
    blankAnswers.forEach((ansGroup, index) => {
      const groupArray = Array.isArray(ansGroup) ? ansGroup : [ansGroup];
      const primary = groupArray[0];
      const variations = groupArray.slice(1);
      results.push(
        variations.length > 0
          ? `${index + 1}: ${primary} (or: ${variations.join(", ")})`
          : `${index + 1}: ${primary}`,
      );
    });
  }

  if (choiceDataList.length > 0) {
    choiceDataList.forEach((choiceData, index) => {
      results.push(`Choice ${index + 1}: ${choiceData.correctAnswer}`);
    });
  }

  if (results.length > 0) return results;

  if (
    item.type === "written-ordered" ||
    item.type === "written-ordered-cs" ||
    item.type === "written-unordered" ||
    item.type === "written-unordered-cs"
  ) {
    return item.answers.map((ansGroup, index) => {
      const groupArray = Array.isArray(ansGroup) ? ansGroup : [ansGroup];
      const primary = groupArray[0];
      const variations = groupArray.slice(1);
      return variations.length > 0
        ? `${index + 1}. ${primary} (or: ${variations.join(", ")})`
        : `${index + 1}. ${primary}`;
    });
  }

  if (item.type === "long-response") {
    return item.answers || [];
  }

  return item.answers ? [item.answers.join(", ")] : [];
};

const renderTextFormatting = (text, hideBlankHints = false) => {
  if (!text) return "";

  const parseInline = (str) => {
    if (!str) return [];
    const regex = /(\*.*?\*|\^.*?\^|\@.*?\@|±.*?±|≤.*?≤|≡.*?≡|\[ref:[^\]]+\])/g;
    const parts = str.split(regex);

    return parts.map((part, index) => {
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={index}>{parseInline(part.slice(1, -1))}</em>;
      }
      if (part.startsWith("^") && part.endsWith("^")) {
        return <strong key={index}>{parseInline(part.slice(1, -1))}</strong>;
      }
      if (part.startsWith("@") && part.endsWith("@")) {
        return (
          <span
            key={index}
            style={{
              borderBottom: "1px solid currentColor",
              padding: "0 0.6cm",
              lineHeight: "1.1",
              display: "inline-block",
            }}
          >
            {parseInline(part.slice(1, -1))}
          </span>
        );
      }
      if (
        (part.startsWith("±") && part.endsWith("±")) ||
        (part.startsWith("≤") && part.endsWith("≤"))
      ) {
        const rawTargetWord = part.slice(1, -1).trim();
        const primaryWord = rawTargetWord.split(",")[0].trim();
        const isWithoutFirstLetter = part.startsWith("≤") || hideBlankHints;
        const placeholder = isWithoutFirstLetter
          ? "_____"
          : `${primaryWord.charAt(0)}_____`;

        return (
          <span
            key={index}
            style={{
              display: "inline-block",
              padding: "0 6px",
              margin: "0 2px",
              borderBottom: "2px solid #94a3b8",
              color: "#475569",
              fontWeight: 600,
            }}
          >
            {placeholder}
          </span>
        );
      }
      if (part.startsWith("≡") && part.endsWith("≡")) {
        return (
          <span
            key={index}
            style={{
              display: "inline-block",
              padding: "1px 8px",
              margin: "0 3px",
              borderRadius: "4px",
              border: "1px dashed #94a3b8",
              color: "#475569",
              fontSize: "0.9em",
            }}
          >
            [ ___ ]
          </span>
        );
      }
      if (part.startsWith("[ref:") && part.endsWith("]")) {
        return null;
      }
      return part;
    });
  };

  const blockRegex = /(\=.*?\=|\≥.*?\≥|\{.*?\}|\~.*?\~|\n)/g;
  const blocks = text.split(blockRegex);

  return blocks.map((block, index) => {
    if (block.startsWith("=") && block.endsWith("=")) {
      const items = block.slice(1, -1).split("+");
      return (
        <ul
          key={index}
          style={{ margin: "6px 0", paddingLeft: "28px", textAlign: "left" }}
        >
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{parseInline(item.trim())}</li>
          ))}
        </ul>
      );
    }
    if (block.startsWith("≥") && block.endsWith("≥")) {
      const items = block.slice(1, -1).split("+");
      return (
        <ol
          key={index}
          style={{ margin: "6px 0", paddingLeft: "28px", textAlign: "left" }}
        >
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{parseInline(item.trim())}</li>
          ))}
        </ol>
      );
    }
    if (block.startsWith("~") && block.endsWith("~")) {
      return (
        <p
          key={index}
          style={{
            paddingLeft: "1.5em",
            textIndent: "-1.5em",
            margin: "6px 0",
            lineHeight: "1.4",
            fontSize: "0.95em",
          }}
        >
          {parseInline(block.slice(1, -1))}
        </p>
      );
    }
    if (block.startsWith("{") && block.endsWith("}")) {
      return (
        <img
          key={index}
          style={{
            margin: "8px auto",
            maxWidth: "100%",
            height: "auto",
            display: "block",
          }}
          src={block.slice(1, -1)}
          alt="Question visual"
        />
      );
    }
    if (block === "\n") {
      return <br key={index} />;
    }
    return <span key={index}>{parseInline(block)}</span>;
  });
};

// Proportional weighted sampling without replacement
const buildWeightedDeck = (selectedQuizzes, targetCount) => {
  const pools = selectedQuizzes
    .map((q) => ({
      quizId: q.id,
      quizTitle: q.title,
      weight: Math.max(1, Number(q.weight) || 1),
      questions: shuffleArray(
        q.data.map((item, idx) => ({
          ...item,
          _deckId: `${q.id}-${idx}`,
          _quizTitle: q.title,
        })),
      ),
      taken: 0,
    }))
    .filter((p) => p.questions.length > 0);

  const totalAvailable = pools.reduce((sum, p) => sum + p.questions.length, 0);
  const count = Math.min(Math.max(1, targetCount), totalAvailable);

  while (pools.reduce((sum, p) => sum + p.taken, 0) < count) {
    const eligible = pools.filter((p) => p.taken < p.questions.length);
    if (eligible.length === 0) break;

    const totalWeight = eligible.reduce((sum, p) => sum + p.weight, 0);
    let roll = Math.random() * totalWeight;
    let chosen = eligible[eligible.length - 1];

    for (const pool of eligible) {
      roll -= pool.weight;
      if (roll <= 0) {
        chosen = pool;
        break;
      }
    }
    chosen.taken += 1;
  }

  const combined = pools.flatMap((p) => p.questions.slice(0, p.taken));
  return shuffleArray(combined);
};

const Flashcards = ({ onBack }) => {
  const [selectedIds, setSelectedIds] = useState(() =>
    QUIZ_CATALOG.reduce((acc, q) => ({ ...acc, [q.id]: true }), {}),
  );
  const [weights, setWeights] = useState(() =>
    QUIZ_CATALOG.reduce((acc, q) => ({ ...acc, [q.id]: 1 }), {}),
  );
  const [cardCount, setCardCount] = useState(15);

  const [deck, setDeck] = useState([]);
  const [isStudying, setIsStudying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const maxAvailable = useMemo(
    () =>
      QUIZ_CATALOG.reduce(
        (sum, q) => (selectedIds[q.id] ? sum + q.data.length : sum),
        0,
      ),
    [selectedIds],
  );

  const toggleQuiz = (id) => {
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateWeight = (id, value) => {
    const parsed = parseInt(value, 10);
    setWeights((prev) => ({
      ...prev,
      [id]: Number.isNaN(parsed) || parsed < 1 ? 1 : parsed,
    }));
  };

  const handleStartSession = () => {
    const activeQuizzes = QUIZ_CATALOG.filter((q) => selectedIds[q.id]).map(
      (q) => ({
        ...q,
        weight: weights[q.id] ?? 1,
      }),
    );

    if (activeQuizzes.length === 0 || maxAvailable === 0) return;

    const generated = buildWeightedDeck(activeQuizzes, cardCount);
    setDeck(generated);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsStudying(true);
  };

  const handleShuffleDeck = () => {
    setDeck((prev) => shuffleArray(prev));
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : deck.length - 1));
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev < deck.length - 1 ? prev + 1 : 0));
  };

  const currentCard = deck[currentIndex];

  return (
    <div className="main-div">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          gap: "10px",
        }}
      >
        <button onClick={onBack}>← Back</button>
        {isStudying && (
          <button
            onClick={() => setIsStudying(false)}
            style={{
              padding: "8px 16px",
              backgroundColor: "#f1f5f9",
              color: "#1e293b",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "650",
            }}
          >
            Change Selection
          </button>
        )}
      </div>

      <h1>Flashcards</h1>

      {!isStudying ? (
        <div
          className="question-div"
          style={{
            padding: "24px",
            border: "1px solid #e2e8f0",
            borderRadius: "10px",
            backgroundColor: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: "16px" }}>
            Select Quizzes &amp; Weights
          </h2>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {QUIZ_CATALOG.map((quiz) => {
              const isChecked = !!selectedIds[quiz.id];
              return (
                <div
                  key={quiz.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "12px",
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: isChecked
                      ? "2px solid #3b82f6"
                      : "1px solid #e2e8f0",
                    backgroundColor: isChecked ? "#f8fafc" : "#fff",
                    opacity: isChecked ? 1 : 0.65,
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      cursor: "pointer",
                      flex: "1 1 240px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleQuiz(quiz.id)}
                      style={{
                        width: "18px",
                        height: "18px",
                        accentColor: "#2563eb",
                        cursor: "pointer",
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 650, color: "#0f172a" }}>
                        {quiz.title}
                      </div>
                      <div style={{ fontSize: "0.85em", color: "#64748b" }}>
                        {quiz.subtitle} • {quiz.data.length} questions
                      </div>
                    </div>
                  </label>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <label
                      htmlFor={`weight-${quiz.id}`}
                      style={{ fontSize: "0.9em", color: "#475569" }}
                    >
                      Weight (optional):
                    </label>
                    <input
                      id={`weight-${quiz.id}`}
                      type="number"
                      min={1}
                      max={20}
                      disabled={!isChecked}
                      value={weights[quiz.id] ?? 1}
                      onChange={(e) => updateWeight(quiz.id, e.target.value)}
                      style={{
                        width: "64px",
                        padding: "6px 8px",
                        borderRadius: "6px",
                        border: "1px solid #cbd5e1",
                        textAlign: "center",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: "24px",
              paddingTop: "20px",
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              <label
                htmlFor="flashcard-count"
                style={{
                  fontWeight: 650,
                  color: "#0f172a",
                  marginRight: "10px",
                }}
              >
                Number of Flashcards:
              </label>
              <input
                id="flashcard-count"
                type="number"
                min={1}
                max={Math.max(1, maxAvailable)}
                disabled={maxAvailable === 0}
                value={Math.min(cardCount, Math.max(1, maxAvailable))}
                onChange={(e) =>
                  setCardCount(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                style={{
                  width: "80px",
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  textAlign: "center",
                }}
              />
              <span
                style={{
                  marginLeft: "10px",
                  fontSize: "0.85em",
                  color: "#64748b",
                }}
              >
                (Max available: {maxAvailable})
              </span>
            </div>

            <button
              className="btn-submit"
              disabled={maxAvailable === 0}
              onClick={handleStartSession}
              style={{
                padding: "10px 22px",
                cursor: maxAvailable === 0 ? "not-allowed" : "pointer",
                opacity: maxAvailable === 0 ? 0.5 : 1,
              }}
            >
              Generate Flashcards
            </button>
          </div>
        </div>
      ) : (
        currentCard && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
                color: "#475569",
                fontWeight: 600,
              }}
            >
              <span>
                Card {currentIndex + 1} of {deck.length}
              </span>
              <span
                style={{
                  fontSize: "0.85em",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  backgroundColor: "#e2e8f0",
                  color: "#1e293b",
                }}
              >
                {currentCard._quizTitle}
              </span>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setIsFlipped((f) => !f);
                }
              }}
              className="question-div"
              style={{
                minHeight: "280px",
                padding: "32px 24px",
                border: `2px solid ${isFlipped ? "#10b981" : "#3b82f6"}`,
                borderRadius: "12px",
                backgroundColor: isFlipped ? "#f0fdf4" : "#fff",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                transition:
                  "background-color 0.2s ease, border-color 0.2s ease",
              }}
            >
              <div
                style={{
                  fontSize: "0.8em",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  fontWeight: 700,
                  color: isFlipped ? "#047857" : "#2563eb",
                  marginBottom: "12px",
                }}
              >
                {isFlipped
                  ? "Answer (click to flip back)"
                  : "Question (click to reveal answer)"}
              </div>

              {!isFlipped ? (
                <div>
                  <h2 style={{ marginTop: 0 }}>
                    {renderTextFormatting(currentCard.question)}
                  </h2>

                  {currentCard.image && (
                    <div style={{ marginTop: "12px" }}>
                      <img
                        src={currentCard.image}
                        alt="Question illustration"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "300px",
                          height: "auto",
                          borderRadius: "6px",
                        }}
                      />
                    </div>
                  )}

                  {currentCard.type === "multiple-select" &&
                    Array.isArray(currentCard.options) && (
                      <ul
                        style={{
                          marginTop: "14px",
                          paddingLeft: "22px",
                          color: "#334155",
                        }}
                      >
                        {currentCard.options.map((opt) => (
                          <li key={opt} style={{ margin: "4px 0" }}>
                            {opt}
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              ) : (
                <div style={{ fontSize: "1.05em", color: "#0f172a" }}>
                  {formatExpectedAnswers(currentCard).map((line, idx) => (
                    <div
                      key={idx}
                      style={{ margin: "6px 0", whiteSpace: "pre-wrap" }}
                    >
                      {renderTextFormatting(line)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "20px",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button onClick={handlePrev}>← Previous</button>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  className="btn-submit"
                  onClick={() => setIsFlipped((f) => !f)}
                  style={{ padding: "10px 20px", cursor: "pointer" }}
                >
                  {isFlipped ? "Show Question" : "Reveal Answer"}
                </button>
                <button className="btn-reset" onClick={handleShuffleDeck}>
                  Shuffle Deck
                </button>
              </div>
              <button onClick={handleNext}>Next →</button>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default Flashcards;
