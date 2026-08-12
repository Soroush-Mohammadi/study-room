import { useRef, useState } from "react";

const STATUS_LABELS = {
  idle: "",
  uploading: "Uploading…",
  transcribing: "Transcribing… this can take a bit for longer audio.",
  error: "",
};

export default function UploadPanel({
  onFileSelected,
  onTranscribe,
  fileName,
  status,
  errorMessage,
}) {
  const fileInputRef = useRef(null);
  const [hasFile, setHasFile] = useState(false);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setHasFile(true);
    onFileSelected(file);
  }

  const isBusy = status === "uploading" || status === "transcribing";

  return (
    <div className="panel">
      <label htmlFor="audioFile">Audio file</label>
      <input
        ref={fileInputRef}
        id="audioFile"
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
      />

      <div className="row">
        <button
          type="button"
          onClick={onTranscribe}
          disabled={!hasFile || isBusy}
        >
          {isBusy ? "Transcribing…" : "Transcribe"}
        </button>
        {isBusy && <span className="spinner" aria-hidden="true" />}
        <span className="status-inline">{STATUS_LABELS[status]}</span>
      </div>

      <div className="status">
        {errorMessage ? (
          <span className="error-text">{errorMessage}</span>
        ) : fileName ? (
          `Loaded: ${fileName}`
        ) : (
          "Choose an audio file, then click Transcribe."
        )}
      </div>
    </div>
  );
}
