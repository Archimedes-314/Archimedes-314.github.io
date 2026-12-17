import { useEffect, useMemo, useState } from "react";
import { cy } from "../data/cy.js";
import { en } from "../data/en.js";
import { erGo } from "../data/erGo.js";
import { ly } from "../data/ly.js";
import { lyPe } from "../data/lyPe.js";
import { memStr } from "../data/memStr.js";
import { mi } from "../data/mi.js";
import { nu } from "../data/nu.js";
import { cellOrganisation } from "../data/organisation.js";
import { sy } from "../data/sy.js";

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
    const correctAnswer = parts[0];
    const options = parts.slice(1);
    return {
      correctAnswer,
      options,
    };
  });
};

const parseAPAAuthorAndYear = (refText) => {
  if (!refText) return null;

  const clean = refText.replace(/[*^~@={}]/g, "").trim();
  const match = clean.match(/^(.+?)\s*\((?:c\.\s*)?(\d{4})[a-z]?\)/i);
  if (!match) return null;

  const rawAuthors = match[1].trim();
  const year = match[2];

  const authors = rawAuthors
    .split(/,|\s+and\s+|\s+&\s+/i)
    .map((a) => a.trim())
    .filter((a) => a.length > 0 && !a.match(/^[A-Z]\.$/));

  if (authors.length === 0) return null;

  let primarySurname = authors[0].split(/\s+/)[0].replace(/[^a-zA-Z-]/g, "");

  let citationAuthor = primarySurname;
  if (authors.length === 2) {
    const secondSurname = authors[1].split(/\s+/)[0].replace(/[^a-zA-Z-]/g, "");
    citationAuthor = `${primarySurname} & ${secondSurname}`;
  } else if (authors.length > 2) {
    citationAuthor = `${primarySurname} et al.`;
  }

  return { primarySurname, citationAuthor, year };
};

const Quiz = ({ quizType, onBack }) => {
  const [shuffledQuestions, setShuffledQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Question Selection Feature States
  const [isSelectingQuestions, setIsSelectingQuestions] = useState(false);
  const [selectedQuestionMap, setSelectedQuestionMap] = useState({});
  const [filterActive, setFilterActive] = useState(false);
  const [showQuickSelect, setShowQuickSelect] = useState(false);

  const compiledReferences = useMemo(() => {
    const refMap = new Map();

    shuffledQuestions.forEach((q) => {
      if (!q.references) return;

      q.references.forEach((ref) => {
        const rawText = typeof ref === "string" ? ref : ref.text;
        if (!rawText) return;

        const cleanStr = rawText.replace(/[*^~@={}\s]/g, "").toLowerCase();

        let existingKey = null;
        for (let [k, v] of refMap.entries()) {
          if (v.cleanStr === cleanStr) {
            existingKey = k;
            break;
          }
        }

        if (!existingKey) {
          const parsed = parseAPAAuthorAndYear(rawText);
          const uniqueKey = `ref_${refMap.size + 1}`;
          refMap.set(uniqueKey, {
            key: uniqueKey,
            cleanStr,
            rawText,
            parsed,
          });
        }
      });
    });

    const stripFormatting = (str) =>
      (str || "")
        .replace(/[*^~@={}]/g, "")
        .trim()
        .toLowerCase();

    const sorted = Array.from(refMap.values()).sort((a, b) =>
      stripFormatting(a.rawText).localeCompare(stripFormatting(b.rawText)),
    );

    const authorYearGroups = {};
    sorted.forEach((ref) => {
      if (ref.parsed) {
        const groupKey = `${ref.parsed.primarySurname.toLowerCase()}_${ref.parsed.year}`;
        authorYearGroups[groupKey] = (authorYearGroups[groupKey] || 0) + 1;
      }
    });

    const authorYearCounters = {};

    return sorted.map((ref, index) => {
      let inTextLabel = null;
      let suffix = "";
      let formattedRawText = ref.rawText;

      if (ref.parsed) {
        const groupKey = `${ref.parsed.primarySurname.toLowerCase()}_${ref.parsed.year}`;

        if (authorYearGroups[groupKey] > 1) {
          const count = authorYearCounters[groupKey] || 0;
          suffix = String.fromCharCode(97 + count);
          authorYearCounters[groupKey] = count + 1;

          formattedRawText = ref.rawText.replace(
            `(${ref.parsed.year})`,
            `(${ref.parsed.year}${suffix})`,
          );
        }

        inTextLabel = `${ref.parsed.citationAuthor}, ${ref.parsed.year}${suffix}`;
      }

      return {
        ...ref,
        formattedRawText,
        numId: (index + 1).toString(),
        inTextLabel: inTextLabel || `Ref ${index + 1}`,
        surname: ref.parsed?.primarySurname?.toLowerCase() || null,
        yearWithSuffix: ref.parsed?.year ? `${ref.parsed.year}${suffix}` : null,
      };
    });
  }, [shuffledQuestions]);

  const refLookupByCleanString = useMemo(() => {
    const map = new Map();
    compiledReferences.forEach((ref) => {
      map.set(ref.cleanStr, ref);
    });
    return map;
  }, [compiledReferences]);

  const renderTextFormatting = (
    text,
    currentQuestionItem = null,
    onRenderFillInBlank = null,
    onRenderFillInChoice = null,
  ) => {
    if (!text) return "";

    const parseInline = (str) => {
      if (!str) return [];

      const regex =
        /(\*.*?\*|\^.*?\^|\@.*?\@|±.*?±|≤.*?≤|≡.*?≡|\[ref:[^\]]+\])/g;
      const parts = str.split(regex);
      let fillInIndex = 0;
      let choiceIndex = 0;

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
          const currentIndex = fillInIndex++;
          const isWithoutFirstLetter = part.startsWith("≤");

          if (onRenderFillInBlank) {
            return onRenderFillInBlank(
              rawTargetWord,
              currentIndex,
              index,
              isWithoutFirstLetter,
            );
          }

          const primaryWord = rawTargetWord.split(",")[0].trim();
          const placeholder = isWithoutFirstLetter
            ? "..."
            : `${primaryWord.charAt(0)}...`;
          return <span key={index}>{placeholder}</span>;
        }

        if (part.startsWith("≡") && part.endsWith("≡")) {
          const rawContent = part.slice(1, -1).trim();
          const currentIndex = choiceIndex++;

          if (onRenderFillInChoice) {
            return onRenderFillInChoice(rawContent, currentIndex, index);
          }

          return <span key={index}>[choice box]</span>;
        }

        if (part.startsWith("[ref:") && part.endsWith("]")) {
          const rawIndices = part.slice(5, -1).split(",");

          const matchedRefs = rawIndices
            .map((rawIdx) => {
              const refIndex = parseInt(rawIdx.trim(), 10) - 1;
              if (
                currentQuestionItem &&
                currentQuestionItem.references &&
                currentQuestionItem.references[refIndex]
              ) {
                const rawQuestionRef = currentQuestionItem.references[refIndex];
                const cleanStr = (
                  typeof rawQuestionRef === "string"
                    ? rawQuestionRef
                    : rawQuestionRef.text || ""
                )
                  .replace(/[*^~@={}\s]/g, "")
                  .toLowerCase();

                return refLookupByCleanString.get(cleanStr);
              }
              return null;
            })
            .filter(Boolean);

          if (matchedRefs.length === 0) return null;

          return (
            <span key={index} style={{ marginLeft: "4px" }}>
              (
              {matchedRefs.map((refObj, refIdx) => (
                <span key={refObj.numId}>
                  <a
                    href={`#ref-${refObj.numId}`}
                    style={{
                      fontSize: "0.85em",
                      color: "#2563eb",
                      textDecoration: "none",
                      fontWeight: "500",
                    }}
                    title="Jump to reference entry"
                  >
                    {refObj.inTextLabel}
                  </a>
                  {refIdx < matchedRefs.length - 1 && "; "}
                </span>
              ))}
              )
            </span>
          );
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
          <ul key={index} style={{ margin: "5px 0", paddingLeft: "30px" }}>
            {items.map((item, itemIndex) => (
              <li key={itemIndex}>{parseInline(item.trim())}</li>
            ))}
          </ul>
        );
      }

      if (block.startsWith("≥") && block.endsWith("≥")) {
        const items = block.slice(1, -1).split("+");
        return (
          <ol key={index} style={{ margin: "5px 0", paddingLeft: "30px" }}>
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
            style={{ margin: "5px 0", maxWidth: "100%", height: "auto" }}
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

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const QUIZ_DATA_MAP = {
    "organisation-quiz": cellOrganisation,
    "memStr-quiz": memStr,
    "erGo-quiz": erGo,
    "lyPe-quiz": lyPe,
    "cy-quiz": cy,
    "mi-quiz": mi,
    "nu-quiz": nu,
    "en-quiz": en,
    "ly-quiz": ly,
    "sy-quiz": sy,
  };

  const handleRandomise = () => {
    const selectedData = QUIZ_DATA_MAP[quizType] || [];
    const dataWithIds = selectedData.map((q, index) => {
      const min = q.extraBoxesMin || 0;
      const max = q.extraBoxesMax || 0;
      const extraBoxes = Math.floor(Math.random() * (max - min + 1)) + min;
      const baseAnswersCount = q.answers ? q.answers.length : 0;
      const totalBoxes = baseAnswersCount + extraBoxes;

      return {
        ...q,
        id: `q-${index}`,
        originalNumber: index + 1,
        question:
          typeof q.question === "string"
            ? q.question.replace(/^\s*\d+[.)]\s+/, "")
            : q.question, // <-- ADD
        totalBoxes,
        // Shuffle options if this is a multiple-select question
        options:
          q.type === "multiple-select" && Array.isArray(q.options)
            ? shuffleArray(q.options)
            : q.options,
      };
    });
    // Pinned questions go in their chosen position; the rest are shuffled
    const pinnedQs = dataWithIds
      .filter((q) => q.pinned != null)
      .sort((a, b) => a.pinned - b.pinned);
    const shuffled = shuffleArray(dataWithIds.filter((q) => q.pinned == null));
    pinnedQs.forEach((q) => {
      shuffled.splice(Math.min(q.pinned - 1, shuffled.length), 0, q);
    });
    setShuffledQuestions(shuffled);

    setSelectedQuestionMap((prevMap) => {
      const nextMap = { ...prevMap };
      shuffled.forEach((q) => {
        if (nextMap[q.id] === undefined) {
          nextMap[q.id] = true;
        }
      });
      return nextMap;
    });

    setIsSelectingQuestions(false);
    setShowQuickSelect(false);
    setUserAnswers({});
    setSubmitted(false);
  };

  useEffect(() => {
    handleRandomise();
  }, [quizType]);

  const updateAnswer = (qid, value) => {
    setUserAnswers((prev) => ({ ...prev, [qid]: value }));
    setSubmitted(false);
  };

  const checkCorrectness = (item) => {
    const input = userAnswers[item.id];
    if (!input) return false;

    if (item.type === "written") {
      const cleanInput = (typeof input === "string" ? input : "")
        .trim()
        .toLowerCase();
      return item.answers.some((a) => a.trim().toLowerCase() === cleanInput);
    }

    if (item.type === "long-response") {
      return null;
    }

    if (item.type === "written-cs") {
      const cleanInput = (typeof input === "string" ? input : "").trim();
      return item.answers.some((a) => a.trim() === cleanInput);
    }

    if (item.type === "multiple-select") {
      if (!Array.isArray(input)) return false;
      return (
        item.answers.length === input.length &&
        item.answers.every((a) => input.includes(a))
      );
    }

    if (item.type === "written-unordered") {
      const cleanInputs = Object.values(input)
        .map((v) => v.trim().toLowerCase())
        .filter((v) => v !== "");

      if (cleanInputs.length !== item.answers.length) return false;

      return item.answers.every((ansGroup) =>
        ansGroup.some((variation) =>
          cleanInputs.includes(variation.trim().toLowerCase()),
        ),
      );
    }

    if (item.type === "written-unordered-cs") {
      const cleanInputs = Object.values(input)
        .map((v) => v.trim())
        .filter((v) => v !== "");

      if (cleanInputs.length !== item.answers.length) return false;

      return item.answers.every((ansGroup) =>
        ansGroup.some((variation) => cleanInputs.includes(variation.trim())),
      );
    }

    if (item.type === "written-ordered") {
      const cleanInputs = Object.values(input)
        .map((v) => v.trim().toLowerCase())
        .filter((v) => v !== "");

      if (cleanInputs.length !== item.answers.length) return false;

      return item.answers.every((acceptableAnswers, index) => {
        const userVal = (input[index] || "").trim().toLowerCase();
        return acceptableAnswers.some(
          (ans) => ans.trim().toLowerCase() === userVal,
        );
      });
    }

    if (item.type === "written-ordered-cs") {
      const cleanInputs = Object.values(input)
        .map((v) => v.trim())
        .filter((v) => v !== "");

      const cleanAnswers = item.answers.map((a) => a.trim());

      if (cleanInputs.length !== cleanAnswers.length) return false;

      return cleanAnswers.every((ans, index) => {
        const userVal = (input[index] || "").trim();
        return userVal === ans;
      });
    }

    if (item.type === "fill-in-space" || item.type === "fill-in-space-cs") {
      const isCaseSensitive = item.type === "fill-in-space-cs";

      const targetAnswers = getFillInBlankAnswers(item);
      const blanksCorrect = targetAnswers.every((ansGroup, index) => {
        const rawUserVal =
          (userAnswers[item.id] && userAnswers[item.id][index]) || "";
        const userVal = isCaseSensitive
          ? rawUserVal.trim()
          : rawUserVal.trim().toLowerCase();

        const acceptedList = Array.isArray(ansGroup) ? ansGroup : [ansGroup];

        return acceptedList.some((ans) => {
          const cleanAns = isCaseSensitive
            ? ans.trim()
            : ans.trim().toLowerCase();
          return userVal === cleanAns;
        });
      });

      const choiceDataList = getFillInChoiceData(item);
      const choicesCorrect = choiceDataList.every((choiceData, index) => {
        const userVal =
          (userAnswers[item.id] && userAnswers[item.id][`choice_${index}`]) ||
          "";

        const cleanUserVal = isCaseSensitive
          ? userVal.trim()
          : userVal.trim().toLowerCase();
        const cleanCorrect = isCaseSensitive
          ? choiceData.correctAnswer.trim()
          : choiceData.correctAnswer.trim().toLowerCase();

        return cleanUserVal === cleanCorrect && cleanUserVal !== "";
      });

      return blanksCorrect && choicesCorrect;
    }
  };

  const formatExpectedAnswers = (item) => {
    const choiceDataList = getFillInChoiceData(item);
    const blankAnswers = getFillInBlankAnswers(item);
    let results = [];

    // Collect fill-in blank answers if they exist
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

    // Collect drop-down choice answers if they exist
    if (choiceDataList.length > 0) {
      choiceDataList.forEach((choiceData, index) => {
        results.push(`Choice ${index + 1}: ${choiceData.correctAnswer}`);
      });
    }

    // If we gathered combined answers for fill-in-space types, return them
    if (results.length > 0) {
      return results;
    }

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

    return [item.answers.join(", ")];
  };

  const handleToggleSelectQuestions = () => {
    if (isSelectingQuestions) {
      setIsSelectingQuestions(false);
      setShowQuickSelect(false);
      setFilterActive(true);
    } else {
      setIsSelectingQuestions(true);
      setFilterActive(false);
    }
  };

  const displayedQuestions = shuffledQuestions.filter((item) => {
    if (isSelectingQuestions) return true;
    if (filterActive) return selectedQuestionMap[item.id];
    return true;
  });

  return (
    <div className="main-div">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <button onClick={onBack}>← Back</button>
        <div style={{ display: "flex", gap: "8px" }}>
          {isSelectingQuestions && (
            <button
              onClick={() => setShowQuickSelect((prev) => !prev)}
              style={{
                padding: "8px 16px",
                backgroundColor: showQuickSelect ? "#2563eb" : "#f1f5f9",
                color: showQuickSelect ? "#fff" : "#1e293b",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "650",
              }}
            >
              Quick Select
            </button>
          )}

          <button
            onClick={handleToggleSelectQuestions}
            style={{
              padding: "8px 16px",
              backgroundColor: isSelectingQuestions ? "#2563eb" : "#f1f5f9",
              color: isSelectingQuestions ? "#fff" : "#1e293b",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "650",
            }}
          >
            {isSelectingQuestions
              ? "Done / Hide Unselected"
              : "Select Questions"}
          </button>
        </div>
      </div>

      {isSelectingQuestions && showQuickSelect && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            padding: "12px",
            marginBottom: "20px",
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            backgroundColor: "#f8fafc",
          }}
        >
          {[...shuffledQuestions]
            .sort((a, b) => a.originalNumber - b.originalNumber)
            .map((q) => {
              const on = selectedQuestionMap[q.id] ?? true;
              return (
                <button
                  key={q.id}
                  onClick={() =>
                    setSelectedQuestionMap((prev) => ({
                      ...prev,
                      [q.id]: !(prev[q.id] ?? true),
                    }))
                  }
                  style={{
                    minWidth: "38px",
                    padding: "6px 8px",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    cursor: "pointer",
                    fontWeight: "600",
                    backgroundColor: on ? "#2563eb" : "#fff",
                    color: on ? "#fff" : "#64748b",
                    opacity: on ? 1 : 0.7,
                  }}
                >
                  {q.originalNumber}
                </button>
              );
            })}
        </div>
      )}

      <h1>Nursing Quiz</h1>

      {displayedQuestions.map((item) => {
        const isCorrect = checkCorrectness(item);
        const isSelected = selectedQuestionMap[item.id] ?? true;

        return (
          <div
            key={item.id}
            className="question-div"
            style={{
              marginBottom: "24px",
              position: "relative",
              padding: isSelectingQuestions ? "20px 20px 20px 52px" : "20px",
              border: isSelectingQuestions
                ? "2px solid #3b82f6"
                : "1px solid #e2e8f0",
              borderRadius: "10px",
              backgroundColor: "#fff",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
              opacity: isSelectingQuestions && !isSelected ? 0.5 : 1,
              transition: "opacity 0.2s ease, border-color 0.2s ease",
            }}
          >
            {isSelectingQuestions && (
              <div
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "22px",
                }}
              >
                <label
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      setSelectedQuestionMap((prev) => ({
                        ...prev,
                        [item.id]: e.target.checked,
                      }));
                    }}
                    style={{
                      width: "20px",
                      height: "20px",
                      accentColor: "#2563eb",
                      cursor: "pointer",
                    }}
                  />
                </label>
              </div>
            )}

            <h2>
              <span style={{ marginRight: "8px" }}>{item.originalNumber}.</span>
              {renderTextFormatting(
                item.question,
                item,
                (targetWord, blankIdx, keyIdx, isWithoutFirstLetter) => {
                  const primaryWord = targetWord.split(",")[0].trim();
                  const placeholder = isWithoutFirstLetter
                    ? "..."
                    : `${primaryWord.charAt(0)}...`;
                  const currentVal =
                    (userAnswers[item.id] && userAnswers[item.id][blankIdx]) ||
                    "";

                  return (
                    <span
                      key={keyIdx}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        margin: "0 4px",
                      }}
                    >
                      <input
                        type="text"
                        value={currentVal}
                        placeholder={placeholder}
                        onChange={(e) => {
                          const current = userAnswers[item.id] || {};
                          updateAnswer(item.id, {
                            ...current,
                            [blankIdx]: e.target.value,
                          });
                        }}
                        style={{
                          width: `${Math.max(primaryWord.length * 10, 60)}px`,
                          padding: "2px 6px",
                          fontSize: "0.9em",
                          borderRadius: "4px",
                          border: "1px solid #cbd5e1",
                        }}
                      />
                    </span>
                  );
                },
                (rawContent, choiceIdx, keyIdx) => {
                  const parts = rawContent
                    .split(",")
                    .map((a) => a.trim())
                    .filter(Boolean);
                  const options = parts.slice(1);
                  const currentVal =
                    (userAnswers[item.id] &&
                      userAnswers[item.id][`choice_${choiceIdx}`]) ||
                    "";

                  return (
                    <select
                      key={keyIdx}
                      value={currentVal}
                      onChange={(e) => {
                        const current = userAnswers[item.id] || {};
                        updateAnswer(item.id, {
                          ...current,
                          [`choice_${choiceIdx}`]: e.target.value,
                        });
                      }}
                      style={{
                        margin: "0 4px",
                        padding: "4px 8px",
                        fontSize: "0.9em",
                        borderRadius: "4px",
                        border: "1px solid #cbd5e1",
                        backgroundColor: "#fff",
                      }}
                    >
                      <option value="" disabled>
                        -- Select option --
                      </option>
                      {options.map((opt, optIndex) => (
                        <option key={optIndex} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  );
                },
              )}
            </h2>

            {item.image && (
              <div
                className="question-image-container"
                style={{ marginBottom: "15px" }}
              >
                <img
                  src={item.image}
                  alt="Question illustration"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "350px",
                    height: "auto",
                    borderRadius: "6px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  }}
                />
              </div>
            )}

            {(item.type === "written" || item.type === "written-cs") && (
              <textarea
                type="text"
                placeholder="Type your answer here..."
                value={userAnswers[item.id] || ""}
                onChange={(e) => updateAnswer(item.id, e.target.value)}
                style={{ width: "100%", padding: "10px" }}
              />
            )}

            {item.type === "long-response" && (
              <textarea
                type="text"
                placeholder="Type your answer here..."
                value={userAnswers[item.id] || ""}
                onChange={(e) => updateAnswer(item.id, e.target.value)}
                rows={4}
                style={{ width: "100%", padding: "10px", resize: "vertical" }}
              />
            )}

            {item.type === "multiple-select" && (
              <div className="options-grid">
                {item.options.map((opt) => (
                  <label
                    key={opt}
                    style={{ display: "block", margin: "5px 0" }}
                  >
                    <input
                      type="checkbox"
                      checked={(userAnswers[item.id] || []).includes(opt)}
                      onChange={(e) => {
                        const current = userAnswers[item.id] || [];
                        const next = e.target.checked
                          ? [...current, opt]
                          : current.filter((o) => o !== opt);
                        updateAnswer(item.id, next);
                      }}
                    />{" "}
                    {opt}
                  </label>
                ))}
              </div>
            )}

            {(item.type === "written-unordered" ||
              item.type === "written-unordered-cs" ||
              item.type === "written-ordered" ||
              item.type === "written-ordered-cs") && (
              <div className="input-group">
                {Array.from({
                  length: item.totalBoxes || item.answers.length,
                }).map((_, i) => (
                  <input
                    key={i}
                    type="text"
                    placeholder={`Answer ${
                      item.numberedBoxes === "yes" ? i + 1 : ""
                    }`}
                    value={
                      (userAnswers[item.id] && userAnswers[item.id][i]) || ""
                    }
                    onChange={(e) => {
                      const current = userAnswers[item.id] || {};
                      updateAnswer(item.id, {
                        ...current,
                        [i]: e.target.value,
                      });
                    }}
                    style={{
                      display: "block",
                      marginBottom: "8px",
                      width: "100%",
                      padding: "8px",
                    }}
                  />
                ))}
                {(item.type === "written-ordered" ||
                  item.type === "written-ordered-cs") && (
                  <small style={{ color: "#666" }}>*Order matters</small>
                )}
              </div>
            )}

            {submitted && (
              <div
                className={`feedback ${isCorrect ? "correct" : "incorrect"}`}
                style={{
                  marginTop: "10px",
                  padding: "15px",
                  borderRadius: "8px",
                  border: `1px solid ${
                    isCorrect === null
                      ? "#bee3f8"
                      : isCorrect
                        ? "#c6f6d5"
                        : "#fed7d7"
                  }`,
                  backgroundColor:
                    isCorrect === null
                      ? "#f0f9ff"
                      : isCorrect
                        ? "#f0fff4"
                        : "#fff5f5",
                  color:
                    isCorrect === null
                      ? "#0369a1"
                      : isCorrect
                        ? "#2f855a"
                        : "#c53030",
                }}
              >
                <strong>
                  {isCorrect === null
                    ? "ⓘ Sample Answer"
                    : isCorrect
                      ? "✓ CORRECT"
                      : "✕ INCORRECT"}
                </strong>

                {item.type === "long-response" && (
                  <div style={{ marginTop: "8px" }}>
                    {item.answers.map((ans, idx) => (
                      <div key={idx}>{renderTextFormatting(ans, item)}</div>
                    ))}
                  </div>
                )}

                {isCorrect === false && item.type !== "long-response" && (
                  <div>
                    <span
                      style={{
                        fontWeight: "bold",
                        display: "block",
                        marginBottom: "5px",
                        marginTop: "8px",
                      }}
                    >
                      Expected
                      {item.type && item.type.endsWith("-cs")
                        ? " (case sensitive):"
                        : ":"}
                    </span>
                    {formatExpectedAnswers(item).map((line, index) => (
                      <p
                        key={index}
                        style={{
                          margin: "2px 0",
                          fontSize: "0.95em",
                          paddingLeft: "5px",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {renderTextFormatting(line, index)}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      <button
        className="btn-submit"
        onClick={() => setSubmitted(true)}
        style={{ marginTop: "20px", padding: "10px 20px", cursor: "pointer" }}
      >
        Submit Quiz
      </button>
      <button
        className="btn-reset"
        onClick={handleRandomise}
        style={{ marginLeft: "10px" }}
      >
        Reset & Randomise
      </button>

      {compiledReferences.length > 0 && (
        <div
          className="quiz-references-section"
          style={{
            marginTop: "40px",
            paddingTop: "20px",
            borderTop: "2px solid #e2e8f0",
          }}
        >
          <h3 style={{ marginBottom: "12px", color: "#334155" }}>References</h3>
          {compiledReferences.map((ref) => (
            <div
              key={ref.key}
              id={`ref-${ref.numId}`}
              style={{
                paddingLeft: "2em",
                textIndent: "-2em",
                margin: "8px 0",
                lineHeight: "1.5",
                wordBreak: "break-word",
              }}
            >
              {renderTextFormatting(ref.formattedRawText)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Quiz;
