import { useRef, useState, useCallback, useEffect } from "react";
import UploadPanel from "./components/UploadPanel.jsx";
import AudioPlayer from "./components/AudioPlayer.jsx";
import MobileMenu from "./components/MobileMenu.jsx";
import Transcript from "./components/Transcript.jsx";
import WordCount from "./components/WordCount.jsx";
import WordListPage from "./components/WordListPage.jsx";
import { useAudioSync } from "./hooks/useAudioSync.js";
import { transcribeAudio } from "./api.js";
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


  const handleWordClick = useCallback((word) => {
    const cleaned = word.text.trim();
    if (!cleaned) return;
    setWordList((prev) => {
      const alreadyAdded = prev.some(
        (existing) => existing.toLowerCase() === cleaned.toLowerCase()
      );
      if (alreadyAdded) return prev;
      return [...prev, cleaned];
    });
  }, []);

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
      {!toggleWordListMenu && (
        <div>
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
      )}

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
