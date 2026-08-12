import { forwardRef } from "react";

const AudioPlayer = forwardRef(function AudioPlayer({ src }, ref) {
  if (!src) return null;
  return (
    <audio ref={ref} src={src} controls className="audio-player">
      Your browser does not support the audio element.
    </audio>
  );
});

export default AudioPlayer;
