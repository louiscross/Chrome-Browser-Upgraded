import React, { useState, useEffect } from 'react';
import { Play, FastForward, Rewind, Volume2, PictureInPicture } from 'lucide-react';

interface VideoControllerProps {
  readonly videoElement: HTMLVideoElement;
}

export const VideoController: React.FC<VideoControllerProps> = ({ videoElement }) => {
  const [speed, setSpeed] = useState<number>(videoElement.playbackRate || 1.0);
  const [gainBoost, setGainBoost] = useState<number>(1.0);
  const [gainNode, setGainNode] = useState<GainNode | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false);

  // Initialize Web Audio Gain Node for volume boost
  useEffect(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(videoElement);
      const gain = ctx.createGain();
      gain.gain.value = 1.0;

      source.connect(gain);
      gain.connect(ctx.destination);
      setGainNode(gain);
    } catch {
      // AudioContext might already be bound or cross-origin restricted
    }
  }, [videoElement]);

  const handleSpeedChange = (newSpeed: number) => {
    const clamped = Math.min(Math.max(Number(newSpeed.toFixed(2)), 0.25), 5.0);
    videoElement.playbackRate = clamped;
    setSpeed(clamped);
  };

  const handleGainChange = (newGain: number) => {
    const clamped = Math.min(Math.max(newGain, 1.0), 3.0);
    setGainBoost(clamped);
    if (gainNode) {
      gainNode.gain.value = clamped;
    }
  };

  const handleTogglePiP = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoElement.requestPictureInPicture();
      }
    } catch (e) {
      console.warn('PiP error:', e);
    }
  };

  const skipTime = (seconds: number) => {
    videoElement.currentTime = Math.max(0, videoElement.currentTime + seconds);
  };

  return (
    <div
      className="absolute top-3 left-3 z-50 transition-all duration-200 opacity-90 hover:opacity-100 font-sans"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {!isVisible ? (
        <button
          onClick={() => setIsVisible(true)}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-slate-900/80 hover:bg-slate-900 backdrop-blur border border-white/10 rounded-full shadow-lg transition"
        >
          <Play className="w-3 h-3 text-sky-400" />
          <span>{speed}x</span>
        </button>
      ) : (
        <div className="flex items-center gap-2 p-2 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-2xl text-white text-xs">
          <button
            onClick={() => skipTime(-5)}
            title="Rewind 5s"
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition"
          >
            <Rewind className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-1 bg-slate-800/80 px-1.5 py-1 rounded-lg">
            <button
              onClick={() => handleSpeedChange(speed - 0.25)}
              className="px-1.5 py-0.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white font-mono"
            >
              -
            </button>
            <span className="font-mono font-bold w-9 text-center text-sky-400">
              {speed.toFixed(2)}x
            </span>
            <button
              onClick={() => handleSpeedChange(speed + 0.25)}
              className="px-1.5 py-0.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white font-mono"
            >
              +
            </button>
          </div>

          <button
            onClick={() => skipTime(5)}
            title="Forward 5s"
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition"
          >
            <FastForward className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-700" />

          {/* Volume Gain Boost */}
          <div className="flex items-center gap-1 text-slate-300" title={`Volume Boost: ${Math.round(gainBoost * 100)}%`}>
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <input
              type="range"
              min="1.0"
              max="3.0"
              step="0.2"
              value={gainBoost}
              onChange={(e) => handleGainChange(parseFloat(e.target.value))}
              className="w-12 h-1 accent-emerald-500 cursor-pointer bg-slate-700 rounded"
            />
            <span className="text-[10px] font-mono text-emerald-400">
              {Math.round(gainBoost * 100)}%
            </span>
          </div>

          <div className="h-4 w-px bg-slate-700" />

          <button
            onClick={handleTogglePiP}
            title="Picture in Picture"
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-sky-400 transition"
          >
            <PictureInPicture className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
