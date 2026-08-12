import { useMemo, useRef, useEffect } from "react";

export default function Transcript({ words, activeIndex, onWordClick }) {
  const activeRef = useRef(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeIndex]);

  const wordElements = useMemo(
    () =>
      words.map((w, i) => {
        const isActive = i === activeIndex;
        const isPast = activeIndex >= 0 && i < activeIndex;
        return (
          <span
            key={i}
            ref={isActive ? activeRef : null}
            className={`word${isActive ? " active" : ""}${isPast ? " past" : ""}`}
            onClick={() => onWordClick(w, i)}
          >
            {w.text}{" "}
          </span>
        );
      }),
    [words, activeIndex, onWordClick]
  );

  if (words.length === 0) {
    return (
      <div className="transcript-empty">
        Your transcript will appear here once you upload and transcribe an
        audio file.
      </div>
    );
  }

  return <div className="transcript">{wordElements}</div>;
}
