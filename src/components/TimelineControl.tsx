import React, { useCallback, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { Button, Slider } from 'glisse';

const ICON_RESET = <RotateCcw className="w-3.5 h-3.5" />;
const ICON_PREV = <SkipBack className="w-3.5 h-3.5" />;
const ICON_NEXT = <SkipForward className="w-3.5 h-3.5" />;
const ICON_PLAY = <Play className="w-4 h-4 fill-current ml-0.5" />;
const ICON_PAUSE = <Pause className="w-4 h-4 fill-current" />;

interface TimelinePlaybackButtonsProps {
  isPlaying: boolean;
  atStart: boolean;
  atEnd: boolean;
  hasSnapshots: boolean;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
}

const TimelinePlaybackButtons = React.memo<TimelinePlaybackButtonsProps>(({
  isPlaying,
  atStart,
  atEnd,
  hasSnapshots,
  onPlayPause,
  onPrev,
  onNext,
  onReset
}) => (
  <div className="flex items-center gap-2 flex-shrink-0">
    <Button
      variant="glass"
      icon={ICON_RESET}
      onClick={onReset}
      aria-label="Reset"
      className="w-9 h-9 p-0 btn-icon-sm ios-glass-control ios-button"
    />

    <Button
      variant="glass"
      icon={ICON_PREV}
      onClick={onPrev}
      disabled={atStart}
      aria-label="Previous Step"
      className="w-9 h-9 p-0 btn-icon-sm ios-glass-control ios-button"
    />

    <Button
      variant="filled"
      tint="#2563eb"
      icon={isPlaying ? ICON_PAUSE : ICON_PLAY}
      onClick={onPlayPause}
      disabled={!hasSnapshots}
      aria-label={isPlaying ? "Pause" : "Play"}
      className="w-10 h-10 p-0 btn-icon-md ios-glass-control ios-button"
    />

    <Button
      variant="glass"
      icon={ICON_NEXT}
      onClick={onNext}
      disabled={atEnd}
      aria-label="Next Step"
      className="w-9 h-9 p-0 btn-icon-sm ios-glass-control ios-button"
    />
  </div>
));

interface TimelineControlProps {
  currentIndex: number;
  totalSnapshots: number;
  isPlaying: boolean;
  onPlayPause: () => void;
  onScrub: (index: number) => void;
  onReset: () => void;
  description: string;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export const TimelineControl: React.FC<TimelineControlProps> = React.memo(({
  currentIndex,
  totalSnapshots,
  isPlaying,
  onPlayPause,
  onScrub,
  onReset,
  description,
  speed,
  onSpeedChange
}) => {
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;
  const totalSnapshotsRef = useRef(totalSnapshots);
  totalSnapshotsRef.current = totalSnapshots;

  // Speed calculation: 1 (slow, 200ms) to 100 (fast, 5ms)
  const sliderValue = Math.round(100 - ((speed - 5) / (200 - 5)) * 99);
  const hasSnapshots = totalSnapshots > 0;

  const handleSpeedSliderChange = useCallback((val: number) => {
    const newDelayMs = Math.round(200 - ((val - 1) / 99) * (200 - 5));
    onSpeedChange(newDelayMs);
  }, [onSpeedChange]);

  const handlePrev = useCallback(() => {
    onScrub(Math.max(0, currentIndexRef.current - 1));
  }, [onScrub]);

  const handleNext = useCallback(() => {
    onScrub(Math.min(totalSnapshotsRef.current - 1, currentIndexRef.current + 1));
  }, [onScrub]);

  const pendingScrubRef = useRef<number | null>(null);
  const scrubRafRef = useRef<number>(0);

  const handleSmoothScrub = useCallback((val: number) => {
    pendingScrubRef.current = val;
    if (!scrubRafRef.current) {
      scrubRafRef.current = window.requestAnimationFrame(() => {
        scrubRafRef.current = 0;
        if (pendingScrubRef.current !== null) {
          onScrub(pendingScrubRef.current);
          pendingScrubRef.current = null;
        }
      });
    }
  }, [onScrub]);

  useEffect(() => {
    return () => {
      if (scrubRafRef.current) {
        window.cancelAnimationFrame(scrubRafRef.current);
      }
    };
  }, []);

  return (
    <footer className="lg-glass rounded-2xl min-h-16 md:h-16 w-full flex-shrink-0 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-5 py-2.5 md:py-0 z-30 relative overflow-x-clip">
      {/* Left: Step Count & Live Status */}
      <div className="w-full md:w-auto md:flex-1 md:min-w-0 md:max-w-md flex items-center gap-3 overflow-hidden">
        <div className="min-w-36 whitespace-nowrap text-center flex-shrink-0 px-3 py-1 rounded-full glass-pill text-xs font-mono ios-tabular font-semibold text-slate-100">
          Step {totalSnapshots > 0 ? currentIndex + 1 : 0} / {totalSnapshots}
        </div>
        <div className="flex-1 min-w-0 text-xs text-slate-200 font-mono truncate font-medium" title={description}>
          {description || "Ready"}
        </div>
      </div>

      {/* Center: Glisse Playback Controls & Scrubber Slider */}
      <div className="w-full md:w-auto md:flex-1 min-w-0 max-w-2xl flex items-center gap-3 md:gap-4 md:px-2">
        <TimelinePlaybackButtons
          isPlaying={isPlaying}
          atStart={currentIndex === 0}
          atEnd={currentIndex >= totalSnapshots - 1}
          hasSnapshots={hasSnapshots}
          onPlayPause={onPlayPause}
          onPrev={handlePrev}
          onNext={handleNext}
          onReset={onReset}
        />

        {/* Glisse Liquid Glass Timeline Scrubber */}
        <div className="flex-1 min-w-0 flex items-center">
          <Slider
            min={0}
            max={Math.max(0, totalSnapshots - 1)}
            value={currentIndex}
            onValueChange={handleSmoothScrub}
            disabled={!hasSnapshots}
            aria-label="Timeline step scrubber"
            className="w-full"
          />
        </div>
      </div>

      {/* Right: Glisse Liquid Glass Speed Slider */}
      <div className="w-full md:w-52 lg:w-56 flex-shrink-0 flex items-center gap-2.5 justify-between md:justify-end">
        <span className="text-xs font-semibold text-slate-200">Speed</span>
        <div className="flex-1 md:flex-none md:w-28">
          <Slider
            min={1}
            max={100}
            value={sliderValue}
            onValueChange={handleSpeedSliderChange}
            aria-label="Playback speed"
            className="w-full"
          />
        </div>
        <span className="text-xs font-mono text-slate-100 w-10 text-right font-bold">
          {sliderValue >= 75 ? 'Fast' : sliderValue >= 35 ? 'Norm' : 'Slow'}
        </span>
      </div>
    </footer>
  );
});
