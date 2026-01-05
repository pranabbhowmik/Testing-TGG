import React, { useRef, useState, useEffect } from "react";

const DraggableTrackPlayer = ({
  isPlaying,
  onPlayPause,
  onStop,
  playbackSpeed,
  setPlaybackSpeed,
  trackData,
  currentIndex,
  setCurrentIndex,
  vehicleName,
  onClose,
}) => {
  const playerRef = useRef(null);
  const headerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 15, y: 15 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const speedOptions = [
    { value: 100, label: "10x" },
    { value: 50, label: "20x" },
    { value: 3.33, label: "300x" },
    { value: 2, label: "500x" },
    { value: 1, label: "1000x" },
  ];

  // Handle slider
  const handleSliderChange = (e) => {
    setCurrentIndex(parseInt(e.target.value, 10));
  };

  const handleSpeedChange = (e) => {
    setPlaybackSpeed(parseFloat(e.target.value));
  };

  // === DRAG LOGIC ===
  const startDrag = (e) => {
    // Ignore if clicking on buttons or close icon
    if (
      e.target.closest("button") ||
      e.target.closest(".btn-close") ||
      e.target.tagName === "SELECT" ||
      e.target.tagName === "INPUT"
    )
      return;

    const rect = playerRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e) => {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;

      const player = playerRef.current;
      const playerWidth = player.offsetWidth;
      const playerHeight = player.offsetHeight;

      // Clamp to viewport
      const maxX = window.innerWidth - playerWidth - 10;
      const maxY = window.innerHeight - playerHeight - 10;

      setPosition({
        x: Math.max(10, Math.min(maxX, newX)),
        y: Math.max(10, Math.min(maxY, newY)),
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    const handleClickCapture = (e) => {
      e.stopPropagation();
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("click", handleClickCapture, true);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("click", handleClickCapture, true);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      ref={playerRef}
      className="track-player-overlay"
      style={{
        position: "fixed",
        top: `${position.y}px`,
        left: `${position.x}px`,
        cursor: isDragging ? "grabbing" : "grab",
        zIndex: 1050,
        userSelect: "none",
        touchAction: "none",
      }}
    >
      {/* Draggable Header */}
      <div
        ref={headerRef}
        className="track-player-header"
        onMouseDown={startDrag}
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
      >
        <h5>Track Player</h5>
        <button onClick={onClose} className="btn-close" aria-label="Close"></button>
      </div>

      {/* Body */}
      <div className="track-player-body">
        <p className="mb-1">
          <strong>{vehicleName || "Unknown Vehicle"}</strong>
        </p>
        {trackData.length > 0 && (
          <p className="text-muted small mb-2">
            {new Date(trackData[currentIndex]?.msg_timestamp).toLocaleString()}
          </p>
        )}

        {/* Progress Slider */}
        <input
          type="range"
          className="form-range"
          min="0"
          max={trackData.length - 1}
          value={currentIndex}
          onChange={handleSliderChange}
          disabled={!trackData.length}
          style={{ width: "100%" }}
        />

        {/* Controls */}
        <div className="d-flex justify-content-between align-items-center mt-2">
          <div className="d-flex gap-1">
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={!trackData.length}
              title="Previous"
            >
              <i className="bx bx-rewind"></i>
            </button>
            <button
              className="btn btn-sm btn-warning"
              onClick={onPlayPause}
              disabled={!trackData.length}
              title={isPlaying ? "Pause" : "Play"}
            >
              <i className={`bx ${isPlaying ? "bx-pause" : "bx-play"}`}></i>
            </button>
            <button
              className="btn btn-sm btn-danger"
              onClick={onStop}
              disabled={!trackData.length}
              title="Stop"
            >
              <i className="bx bx-stop"></i>
            </button>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() =>
                setCurrentIndex((i) => Math.min(trackData.length - 1, i + 1))
              }
              disabled={!trackData.length}
              title="Next"
            >
              <i className="bx bx-fast-forward"></i>
            </button>
          </div>

          {/* Speed Selector */}
          <select
            className="form-select form-select-sm"
            value={playbackSpeed}
            onChange={handleSpeedChange}
            style={{ width: "80px" }}
          >
            {speedOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default DraggableTrackPlayer;