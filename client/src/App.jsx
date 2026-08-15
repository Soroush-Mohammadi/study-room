import { useRef, useState, useCallback, useEffect } from "react";
import UploadPanel from "./components/UploadPanel.jsx";
import AudioPlayer from "./components/AudioPlayer.jsx";
import MobileMenu from "./components/MobileMenu.jsx";
import Transcript from "./components/Transcript.jsx";
import WordCount from "./components/WordCount.jsx";
import WordListPage from "./components/WordListPage.jsx";
import LanguageSelect from "./components/LanguageSelect.jsx";
import { useAudioSync } from "./hooks/useAudioSync.js";
import { transcribeAudio, translateWord } from "./api.js";
import WordList from "./components/WordList.jsx";

// Sample data so the highlighting behavior is visible before any
// real file is transcribed.
const SAMPLE_WORDS = [
  { text: "This", start: 0, end: 300 },
  { text: "is", start: 300, end: 500 },
  { text: "a", start: 500, end: 600 },
  { text: "sample", start: 600, end: 1000 },
  { text: "transcript.", start: 1000, end: 1600 },
];

export default function App() {
  const audioRef = useRef(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [fileName, setFileName] = useState("");
  const [words, setWords] = useState(SAMPLE_WORDS);
  const [status, setStatus] = useState("idle"); // idle | uploading | transcribing | ready | error
  const [errorMessage, setErrorMessage] = useState("");
  const [wordList, setWordList] = useState([])
  const [toggleWordListMenu, setToggleWordListMenu] = useState(false)
  const [targetLang, setTargetLang] = useState("fa");
  const currentFileRef = useRef(null);

  const { activeIndex, seekToWord } = useAudioSync(audioRef, words);

  // Revoke the previous object URL whenever it's replaced, to avoid leaks.
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const handleFileSelected = useCallback((file) => {
    currentFileRef.current = file;
    setFileName(file.name);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setErrorMessage("");
    setStatus("idle");
  }, []);

  const handleTranscribe = useCallback(async () => {
    const file = currentFileRef.current;
    if (!file) return;

    setStatus("transcribing");
    setErrorMessage("");
    try {
      const data = await transcribeAudio(file);
      setWords(data.words || []);
      setStatus("ready");
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.message ||
        "Something went wrong while transcribing.";
      setErrorMessage(message);
      setStatus("error");
    }
  }, []);


  // Fetches (or re-fetches) the translation for a word already in the
  // list, matching by text so it works whether the word was just added
  // or is being re-translated after a language change.
  const fetchTranslation = useCallback(async (text, lang) => {
    try {
      const translation = await translateWord(text, lang);
      setWordList((prev) =>
        prev.map((entry) =>
          entry.text.toLowerCase() === text.toLowerCase()
            ? { ...entry, translation, isLoading: false, error: false }
            : entry
        )
      );
    } catch (err) {
      setWordList((prev) =>
        prev.map((entry) =>
          entry.text.toLowerCase() === text.toLowerCase()
            ? { ...entry, isLoading: false, error: true }
            : entry
        )
      );
    }
  }, []);

  // Adds the clicked word to the vocab list, skipping it if it's already
  // there (case-insensitive, trimmed) so the same word can't pile up
  // duplicate entries from repeated clicks. Kicks off its translation
  // immediately, shown as a loading state until it resolves.
  const handleWordClick = useCallback(
    (word) => {
      const cleaned = word.text.trim();
      if (!cleaned) return;

      let isNew = false;
      setWordList((prev) => {
        const alreadyAdded = prev.some(
          (existing) => existing.text.toLowerCase() === cleaned.toLowerCase()
        );
        if (alreadyAdded) return prev;
        isNew = true;
        return [
          ...prev,
          { text: cleaned, translation: "", isLoading: true, error: false },
        ];
      });

      if (isNew) fetchTranslation(cleaned, targetLang);
    },
    [targetLang, fetchTranslation]
  );

  // When the target language changes, re-translate every word already
  // in the list against the new language.
  const handleLanguageChange = useCallback(
    (lang) => {
      setTargetLang(lang);
      setWordList((prev) => {
        prev.forEach((entry) => fetchTranslation(entry.text, lang));
        return prev.map((entry) => ({ ...entry, isLoading: true, error: false }));
      });
    },
    [fetchTranslation]
  );

  // disable this line


  /*  const handleWordClick = useCallback(
     (index) => {
       seekToWord(index);
     },
     [seekToWord]
   );
  */
  return (
    <main className="app">
      {/* Always mounted so the <audio> element (and its playback position)
          survives toggling the mobile word-list view. Only its visibility
          changes, via CSS, instead of the whole subtree being unmounted. */}
      <div className={toggleWordListMenu ? "app-content is-hidden" : "app-content"}>
        <h1>Word-Sync Transcript Player</h1>
        <p className="subtitle">
          Upload an audio file, transcribe it, and each word highlights as it's
          spoken.
        </p>

        <UploadPanel
          onFileSelected={handleFileSelected}
          onTranscribe={handleTranscribe}
          fileName={fileName}
          status={status}
          errorMessage={errorMessage}
        />

        <AudioPlayer ref={audioRef} src={audioUrl} />

        {wordList.length > 0 && (
          <LanguageSelect value={targetLang} onChange={handleLanguageChange} />
        )}

        <div className="study-panel">
          <Transcript
            words={words}
            activeIndex={activeIndex}
            onWordClick={handleWordClick}
          />

          {wordList.length > 0 && (
            <WordList words={wordList} />
          )}
        </div>
      </div>

      {toggleWordListMenu && (
        <WordListPage words={wordList} toggleWordList={setToggleWordListMenu} />
      )}
      <div>
        <MobileMenu
          words={wordList}
          toggleWordList={setToggleWordListMenu}
          toggleWordListMenu={toggleWordListMenu}>

          <WordCount words={wordList} />
        </MobileMenu>
      </div>
    </main>
  );
}
