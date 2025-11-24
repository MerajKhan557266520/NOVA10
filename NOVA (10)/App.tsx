import React, { useState, useEffect } from 'react';
import { AppState } from './types';
import HoloAvatar from './components/HoloAvatar';
import { geminiLiveService } from './services/geminiService';

const MASTER_NAME = "MR. KHAN";

function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [appState, setAppState] = useState<AppState>(AppState.LOCKED);
  const [audioLevel, setAudioLevel] = useState(0);
  const [subtitle, setSubtitle] = useState("");
  const [statusMsg, setStatusMsg] = useState("AWAITING BIOMETRIC KEY");
  
  // Real-time Business Ticker Data
  const [marketTicker, setMarketTicker] = useState("NASDAQ +1.24%  ///  BTC $94,800  ///  GOLD $2,150  ///  OIL $78.40  ///  SPX 500 +0.8%  ///  GLOBAL: UN TRADE SUMMIT ONGOING");

  useEffect(() => {
    // Service Bindings
    geminiLiveService.onAudioLevel = (level) => {
      setAudioLevel(level);
      // Threshold logic for "Speaking" state
      if (level > 10 && appState === AppState.AUTHORIZED) {
        setAppState(AppState.SPEAKING);
      } else if (level < 5 && appState === AppState.SPEAKING) {
        setAppState(AppState.AUTHORIZED);
      }
    };
    
    geminiLiveService.onMessage = (text, isUser) => {
      if (!isUser) {
        setSubtitle(text); // Display Nova's speech
      }
    };

    geminiLiveService.onError = (err) => {
        setStatusMsg("SIGNAL INTERRUPTED");
        setAppState(AppState.LOCKED);
    };

    geminiLiveService.onStatusChange = (msg) => {
        setStatusMsg(msg);
    };

  }, [appState]);

  const initSystem = async () => {
    setStatusMsg("AUTHENTICATING MASTER...");
    
    try {
        await geminiLiveService.initializeAudio();
        setIsInitialized(true);
        setAppState(AppState.CONNECTING);
        
        await geminiLiveService.connect(() => {
            setAppState(AppState.AUTHORIZED);
            setStatusMsg("NOVA :: ONLINE");
        });
    } catch (e: any) {
        setStatusMsg("ERROR: " + e.message);
    }
  };

  // 1. LANDING SCREEN (The Awakening)
  if (!isInitialized) {
    return (
      <div className="h-screen w-screen bg-black flex flex-col items-center justify-center font-rajdhani overflow-hidden selection:bg-pink-500 selection:text-white">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#3b0764_0%,_#000_90%)] opacity-60"></div>
         
         <div className="z-10 text-center flex flex-col items-center animate-[fadeIn_1.5s_ease-out]">
            <div className="mb-6 text-[10px] text-pink-500/80 font-mono tracking-[0.5em] uppercase">Private System // {MASTER_NAME}</div>
            
            <h1 className="text-8xl md:text-9xl font-orbitron text-transparent bg-clip-text bg-gradient-to-b from-white via-pink-200 to-pink-600 tracking-tighter drop-shadow-[0_0_50px_rgba(236,72,153,0.5)]">
                NOVA
            </h1>
            
            <p className="mt-4 text-pink-200/50 text-sm tracking-widest font-light">
                HOLOGRAPHIC INTELLIGENCE INTERFACE
            </p>

            <button 
                onClick={initSystem}
                className="mt-16 group relative px-12 py-4 bg-transparent border border-pink-500/20 rounded-full overflow-hidden transition-all duration-500 hover:border-pink-500 hover:shadow-[0_0_30px_rgba(236,72,153,0.4)]"
            >
                <div className="absolute inset-0 bg-pink-500/10 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
                <span className="relative font-orbitron text-pink-100 tracking-[0.2em] text-xs group-hover:text-white transition-colors">
                    ESTABLISH LINK
                </span>
            </button>
         </div>
      </div>
    );
  }

  // 2. MAIN INTERFACE (The Hologram Room)
  return (
    <div className="h-screen w-screen bg-[#020202] text-white font-rajdhani overflow-hidden flex flex-col relative selection:bg-pink-500">
      
      {/* BACKGROUND ELEMENTS */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,_#1f102e_0%,_#000_80%)] pointer-events-none"></div>
      <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pointer-events-none"></div>

      {/* TOP HUD */}
      <header className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-50">
          <div className="animate-[fadeIn_1s_ease-out]">
              <div className="text-[9px] text-pink-500/70 font-mono tracking-[0.3em] mb-1">DESIGNATED USER</div>
              <div className="text-xl font-orbitron text-white tracking-widest drop-shadow-md">{MASTER_NAME}</div>
          </div>
          
          <div className="text-right animate-[fadeIn_1s_ease-out]">
              <div className="text-[9px] text-cyan-500/70 font-mono tracking-[0.3em] mb-1">SYSTEM STATE</div>
              <div className="text-sm font-bold text-cyan-300 animate-pulse tracking-wide">{statusMsg}</div>
          </div>
      </header>

      {/* MAIN HOLOGRAPHIC STAGE */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 w-full">
        
        {/* THE AVATAR COMPONENT */}
        <div className="w-full max-w-lg transition-all duration-1000 ease-in-out">
            <HoloAvatar state={appState} audioLevel={audioLevel} />
        </div>

        {/* LIVE CAPTIONS (Subtle, elegant) */}
        {subtitle && (
            <div className="absolute bottom-32 w-full text-center px-4">
                <p className="text-pink-50/90 text-lg md:text-2xl font-light tracking-wide max-w-3xl mx-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] animate-[fadeIn_0.5s_ease-out]">
                    "{subtitle}"
                </p>
            </div>
        )}
      </main>

      {/* BOTTOM TICKER (The Business Layer) */}
      <footer className="absolute bottom-0 w-full bg-gradient-to-r from-black via-black/80 to-black border-t border-white/10 py-3 z-50">
         <div className="flex items-center gap-6 px-6 overflow-hidden whitespace-nowrap">
             <span className="text-[9px] text-pink-500 font-bold tracking-[0.2em] uppercase shrink-0">Global Intel</span>
             <div className="text-xs text-gray-400 font-mono tracking-wider animate-[slideLeft_25s_linear_infinite]">
                 {marketTicker}  ///  TECH: AI ACT PASSED IN EU  ///  ENERGY: NUCLEAR FUSION BREAKTHROUGH  ///  MR. KHAN: SCHEDULE CLEAR  ///  SYSTEM: OPTIMIZED
             </div>
         </div>
      </footer>

    </div>
  );
}

export default App;