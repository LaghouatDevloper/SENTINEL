import React, { useRef, useEffect, useState, useCallback } from "react";
import { Camera, RefreshCw, AlertTriangle, Play, Pause } from "lucide-react";

interface LiveMonitorProps {
  onCapture: (imageData: string) => void;
  isAnalyzing: boolean;
}

export const LiveMonitor: React.FC<LiveMonitorProps> = ({
  onCapture,
  isAnalyzing,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [autoScan, setAutoScan] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamActive(true);
        setError(null);
      }
    } catch (err) {
      console.error("Camera Access Error:", err);
      setError("Camera feed inaccessible. Check permissions.");
    }
  };

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const context = canvasRef.current.getContext("2d");
    if (context) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(
        videoRef.current,
        0,
        0,
        canvasRef.current.width,
        canvasRef.current.height
      );
      const imageData = canvasRef.current.toDataURL("image/jpeg", 0.8);
      onCapture(imageData);
    }
  }, [onCapture]);

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup stream
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    // Fix: Use 'any' to avoid NodeJS namespace error in browser environment
    let intervalId: any;
    if (autoScan && streamActive && !isAnalyzing) {
      intervalId = setInterval(() => {
        captureFrame();
      }, 5000); // Auto-scan every 5 seconds to prevent rate limits while simulating "live"
    }
    return () => clearInterval(intervalId);
  }, [autoScan, streamActive, isAnalyzing, captureFrame]);

  return (
    <div className="relative w-full h-full bg-black rounded-lg overflow-hidden border-2 border-slate-700 shadow-2xl">
      {error ? (
        <div className="flex flex-col items-center justify-center h-full text-sentinel-alert space-y-4 p-8">
          <AlertTriangle size={48} />
          <p className="text-xl font-mono text-center">{error}</p>
          <button
            onClick={startCamera}
            className="px-4 py-2 bg-slate-800 rounded hover:bg-slate-700 transition"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover opacity-80"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Overlay UI */}
          <div className="absolute inset-0 pointer-events-none border-2 border-sentinel-accent/20 m-4 rounded-sm">
            {/* Corner Markers */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-sentinel-accent"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-sentinel-accent"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-sentinel-accent"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-sentinel-accent"></div>
            
            {/* Center Reticle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 border border-sentinel-accent/50 rounded-full flex items-center justify-center">
                <div className="w-1 h-1 bg-sentinel-alert rounded-full"></div>
            </div>
            
            {/* Scanning Line Animation */}
            {isAnalyzing && (
                 <div className="absolute top-0 left-0 w-full h-1 bg-sentinel-accent/50 shadow-[0_0_15px_rgba(14,165,233,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
            )}
          </div>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-auto">
            <button
              onClick={() => setAutoScan(!autoScan)}
              className={`flex items-center gap-2 px-4 py-2 rounded font-bold uppercase tracking-wider text-xs backdrop-blur-md border ${
                autoScan
                  ? "bg-sentinel-accent/20 border-sentinel-accent text-sentinel-accent"
                  : "bg-slate-900/80 border-slate-600 text-slate-400"
              }`}
            >
              {autoScan ? <Pause size={16} /> : <Play size={16} />}
              {autoScan ? "Auto-Sentry Active" : "Auto-Sentry Standby"}
            </button>
            
            <button
              onClick={captureFrame}
              disabled={isAnalyzing || autoScan}
              className="flex items-center gap-2 px-6 py-2 bg-sentinel-alert hover:bg-red-600 text-white rounded font-bold uppercase tracking-wider text-xs shadow-[0_0_15px_rgba(239,68,68,0.5)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Camera size={16} />
              {isAnalyzing ? "Processing..." : "Manual Scan"}
            </button>
          </div>
          
          <div className="absolute top-4 right-4 flex items-center gap-2 px-2 py-1 bg-black/50 backdrop-blur rounded text-xs font-mono text-sentinel-safe">
             <div className="w-2 h-2 rounded-full bg-sentinel-safe animate-pulse"></div>
             LIVE FEED :: 1080p
          </div>
        </>
      )}
    </div>
  );
};