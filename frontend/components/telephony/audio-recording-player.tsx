"use client";

import React, { useRef, useState, useEffect } from "react";
import { Play, Pause, Volume2, Download, RefreshCw } from "lucide-react";

interface AudioRecordingPlayerProps {
  recordingUrl: string;
  duration?: number; // duration in seconds
  compact?: boolean;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export const AudioRecordingPlayer: React.FC<AudioRecordingPlayerProps> = ({
  recordingUrl,
  duration = 0,
  compact = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration);
  const [loading, setLoading] = useState(false);

  // Ensure URL ends with .mp3 if from Twilio
  const mp3Url = recordingUrl.endsWith(".mp3") ? recordingUrl : `${recordingUrl}.mp3`;

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      setLoading(true);
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
          setIsPlaying(false);
        });
    }
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (audioRef.current && (!totalDuration || totalDuration === 0)) {
      setTotalDuration(audioRef.current.duration);
    }
    setLoading(false);
  };

  const onEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  if (!recordingUrl) return null;

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-[3px] border border-charcoal-200 bg-pure-white px-2.5 py-1.5 shadow-2xs ${
        compact ? "max-w-xs" : "w-full max-w-sm"
      }`}
    >
      <audio
        ref={audioRef}
        src={mp3Url}
        preload="metadata"
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={onEnded}
      />

      <button
        type="button"
        onClick={togglePlay}
        className="size-6 shrink-0 rounded-full bg-spruce-900 text-pure-white flex items-center justify-center hover:bg-spruce-800 transition-colors shadow-2xs cursor-pointer"
        title={isPlaying ? "Pause" : "Play Recording"}
      >
        {loading ? (
          <RefreshCw className="size-3 animate-spin" />
        ) : isPlaying ? (
          <Pause className="size-3" />
        ) : (
          <Play className="size-3 ml-0.5" />
        )}
      </button>

      {/* Scrub Bar & Timers */}
      <div className="flex-1 flex flex-col justify-center min-w-0">
        <input
          type="range"
          min={0}
          max={totalDuration || 1}
          step={0.1}
          value={currentTime}
          onChange={onSeek}
          className="w-full h-1 bg-charcoal-200 rounded-lg appearance-none cursor-pointer accent-spruce-900"
        />
        <div className="flex items-center justify-between text-[9.5px] font-mono text-spruce-mist mt-0.5">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(totalDuration)}</span>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0 pl-1 border-l border-charcoal-100">
        <a
          href={mp3Url}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="p-1 text-spruce-mist hover:text-spruce-900 transition-colors"
          title="Download audio recording"
        >
          <Download className="size-3" />
        </a>
      </div>
    </div>
  );
};
