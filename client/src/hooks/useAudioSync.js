import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Tracks which word is "active" for a given <audio> element as it plays.
 *
 * Uses a requestAnimationFrame loop rather than the native 'timeupdate'
 * event, since timeupdate fires only a few times a second — too sparse
 * for word-level sync to feel smooth.
 *
 * @param {React.RefObject<HTMLAudioElement>} audioRef
 * @param {Array<{text: string, start: number, end: number}>} words - ms timestamps
 * @returns {{ activeIndex: number, seekToWord: (index: number) => void }}
 */
export function useAudioSync(audioRef, words) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const rafRef = useRef(null);
  const activeIndexRef = useRef(-1);

  // Binary search for the word whose [start, end) window contains currentTimeMs.
  const findWordIndex = useCallback(
    (currentTimeMs) => {
      let lo = 0;
      let hi = words.length - 1;
      let result = -1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const w = words[mid];
        if (currentTimeMs < w.start) {
          hi = mid - 1;
        } else if (currentTimeMs >= w.end) {
          lo = mid + 1;
        } else {
          result = mid;
          break;
        }
      }
      return result;
    },
    [words]
  );

  useEffect(() => {
    // Reset when a new transcript loads.
    activeIndexRef.current = -1;
    setActiveIndex(-1);
  }, [words]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || words.length === 0) return;

    function tick() {
      if (!audio.paused && !audio.ended) {
        const idx = findWordIndex(audio.currentTime * 1000);
        if (idx !== activeIndexRef.current) {
          activeIndexRef.current = idx;
          setActiveIndex(idx);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [audioRef, words, findWordIndex]);

  const seekToWord = useCallback(
    (index) => {
      const audio = audioRef.current;
      const word = words[index];
      if (!audio || !word) return;
      audio.currentTime = word.start / 1000;
      audio.play();
    },
    [audioRef, words]
  );

  return { activeIndex, seekToWord };
}
