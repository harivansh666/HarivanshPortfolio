"use client";

import { useState, useEffect } from "react";

interface TypewriterTextProps {
  words: string[];
  className?: string;
  cursorClassName?: string;
}

export default function TypewriterText({
  words,
  className = "",
  cursorClassName = "",
}: TypewriterTextProps) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const word = words[currentWordIndex];
    const delay = isDeleting ? 50 : currentText === word ? 2000 : 80;

    const timer = setTimeout(() => {
      if (!isDeleting && currentText === word) {
        setIsDeleting(true);
        return;
      }
      if (isDeleting && currentText === "") {
        setIsDeleting(false);
        setCurrentWordIndex((i) => (i + 1) % words.length);
        return;
      }
      setCurrentText((prev) =>
        isDeleting ? prev.slice(0, -1) : word.slice(0, prev.length + 1)
      );
    }, delay);

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentWordIndex, words]);

  return (
    <span className={className}>
      {currentText}
      <span
        className={`inline-block w-[2px] h-[0.9em] ml-1 align-middle animate-pulse ${cursorClassName}`}
        style={{ background: "currentColor" }}
      />
    </span>
  );
}
