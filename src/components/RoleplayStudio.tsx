import React, { useState, useEffect, useRef } from 'react';
import { RoleplayPersona, ChatMessage, PracticeSession } from '../types';
import { 
  Mic, MicOff, Volume2, VolumeX, Send, ShieldAlert, Sparkles, 
  Flame, Award, AlertCircle, Eye, EyeOff, Loader2, Play, Pause, Square, ChevronRight
} from 'lucide-react';

interface RoleplayStudioProps {
  persona: RoleplayPersona;
  onFinishSession: (session: PracticeSession) => void;
  onCancel: () => void;
}

export const RoleplayStudio: React.FC<RoleplayStudioProps> = ({
  persona,
  onFinishSession,
  onCancel,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [showInternalThoughts, setShowInternalThoughts] = useState(true);
  const [currentTension, setCurrentTension] = useState(50);
  const [currentPersuasion, setCurrentPersuasion] = useState(20);
  const [currentStance, setCurrentStance] = useState(persona.initialStance);
  const [latestCoachingTip, setLatestCoachingTip] = useState<string | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [isEnding, setIsEnding] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer setup
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setDurationSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiThinking]);

  // Initial greeting from counterpart
  useEffect(() => {
    // Add initial prompt opening message from persona
    const initialMsg: ChatMessage = {
      id: 'init-1',
      sender: 'assistant',
      text: persona.suggestedOpeningLine || `Hello. What is it you wanted to discuss?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      internalThought: `I'm going into this meeting expecting to defend our current baseline. Let's see if they have real substance.`,
      tensionScore: 50,
      persuasionScore: 20,
      stance: persona.initialStance,
      tacticalFeedback: `Tip: State your high-level objective clearly without immediate hesitation or apology.`
    };
    setMessages([initialMsg]);
    playTTS(initialMsg.text);
  }, [persona]);

  // Web Speech API initialization for voice input
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInputMessage(transcript);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. You can type your responses or use Chrome.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setInputMessage('');
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const playTTS = async (text: string) => {
    if (!audioEnabled) return;

    // Stop current audio if playing
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }

    try {
      setIsAiSpeaking(true);
      const res = await fetch('/api/roleplay/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceName: persona.voiceName,
        }),
      });

      if (!res.ok) {
        // Fallback to Browser SpeechSynthesis if server TTS unavailable
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.onend = () => setIsAiSpeaking(false);
          utterance.onerror = () => setIsAiSpeaking(false);
          window.speechSynthesis.speak(utterance);
        } else {
          setIsAiSpeaking(false);
        }
        return;
      }

      const { audioBase64, mimeType } = await res.json();
      const audioUrl = `data:${mimeType || 'audio/wav'};base64,${audioBase64}`;
      const audio = new Audio(audioUrl);
      currentAudioRef.current = audio;

      audio.onended = () => setIsAiSpeaking(false);
      audio.onerror = () => setIsAiSpeaking(false);
      await audio.play();
    } catch (err) {
      console.warn('TTS playback error:', err);
      setIsAiSpeaking(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isAiThinking) return;

    const userText = inputMessage.trim();
    setInputMessage('');

    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsAiThinking(true);

    try {
      const res = await fetch('/api/roleplay/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona,
          history: [...messages, userMsg],
          userMessage: userText,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to get persona response.');
      }

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: 'msg-' + (Date.now() + 1),
        sender: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        internalThought: data.internalThought,
        tensionScore: data.tensionScore,
        persuasionScore: data.persuasionScore,
        stance: data.stance,
        tacticalFeedback: data.tacticalFeedback,
        voiceToneHint: data.voiceToneHint,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setCurrentTension(data.tensionScore ?? 50);
      setCurrentPersuasion(data.persuasionScore ?? 20);
      if (data.stance) setCurrentStance(data.stance);
      if (data.tacticalFeedback) setLatestCoachingTip(data.tacticalFeedback);

      // Trigger TTS playback
      playTTS(data.reply);
    } catch (err: any) {
      console.error('Chat error:', err);
    } finally {
      setIsAiThinking(false);
    }
  };

  const handleFinishAndEvaluate = async () => {
    if (isEnding) return;
    setIsEnding(true);

    // Stop current audio playback
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
    }

    try {
      const res = await fetch('/api/roleplay/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona,
          messages,
          durationSeconds,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate diagnostic report.');
      }

      const report = await res.json();

      const practiceSession: PracticeSession = {
        id: 'session-' + Date.now(),
        scenario: persona,
        startTime: new Date().toISOString(),
        durationSeconds,
        messages,
        report,
        creditsUsed: 1,
      };

      onFinishSession(practiceSession);
    } catch (err) {
      console.error(err);
      alert('Could not generate feedback report. Finishing session...');
      onCancel();
    } finally {
      setIsEnding(false);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-7xl mx-auto p-2 sm:p-4 gap-4">
      {/* Top Session Dashboard Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Counterpart Profile Brief */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={persona.avatarUrl}
              alt={persona.name}
              className="w-12 h-12 rounded-xl object-cover border-2 border-indigo-500/50 shadow-md"
            />
            {isAiSpeaking && (
              <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-slate-900">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100">{persona.name}</h2>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                {currentStance}
              </span>
            </div>
            <p className="text-xs text-slate-400">{persona.title} • {persona.companyOrContext}</p>
          </div>
        </div>

        {/* Real-time Meters: Tension vs Persuasion */}
        <div className="flex items-center gap-6 bg-slate-950/70 px-4 py-2 rounded-xl border border-slate-800">
          <div className="flex flex-col gap-1 w-28 sm:w-36">
            <div className="flex justify-between text-[10px] font-semibold">
              <span className="text-rose-400 flex items-center gap-1">
                <Flame className="w-3 h-3" /> Tension
              </span>
              <span className="text-slate-400">{currentTension}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-rose-500 h-full transition-all duration-500"
                style={{ width: `${currentTension}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1 w-28 sm:w-36">
            <div className="flex justify-between text-[10px] font-semibold">
              <span className="text-emerald-400 flex items-center gap-1">
                <Award className="w-3 h-3" /> Agreement
              </span>
              <span className="text-slate-400">{currentPersuasion}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
                style={{ width: `${currentPersuasion}%` }}
              />
            </div>
          </div>
        </div>

        {/* Controls: Audio, Thought Toggle & Timer */}
        <div className="flex items-center gap-3">
          <div className="text-xs font-mono font-bold text-slate-300 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
            {formatTimer(durationSeconds)}
          </div>

          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`p-2 rounded-xl border transition-colors ${
              audioEnabled
                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title={audioEnabled ? 'Voice Output Active' : 'Voice Output Muted'}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setShowInternalThoughts(!showInternalThoughts)}
            className={`p-2 rounded-xl border transition-colors ${
              showInternalThoughts
                ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title="Toggle Counterpart Unsaid Thoughts"
          >
            {showInternalThoughts ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>

          <button
            onClick={handleFinishAndEvaluate}
            disabled={isEnding || messages.length < 2}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all"
          >
            {isEnding ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Session...</span>
              </>
            ) : (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Finish & Generate Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Roleplay Split View */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 overflow-hidden">
        {/* Left Side: Live Tactical Coaching & Persona Intel */}
        <div className="hidden lg:flex flex-col gap-4 col-span-1 overflow-y-auto pr-1">
          {/* Target Goal Reminder */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-indigo-400" /> Target Goal
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800">
              {persona.targetUserGoal}
            </p>
          </div>

          {/* Real-Time Executive Tactical Tip */}
          <div className="bg-gradient-to-br from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-indigo-400" /> Live Coach Feedback
            </div>
            <p className="text-xs text-slate-200 leading-relaxed italic">
              {latestCoachingTip || "Say your piece calmly. Keep an eye on value anchoring and tone composure."}
            </p>
          </div>

          {/* Persona Hidden Motivations */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">
              Counterpart Latent Pressures
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {persona.hiddenConcerns.map((concern, idx) => (
                <li key={idx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px] leading-snug flex items-start gap-2">
                  <span className="text-amber-400 font-mono font-bold">{idx + 1}.</span>
                  <span>{concern}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Side: Conversation Transcript & Voice Input */}
        <div className="lg:col-span-3 flex flex-col bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold text-slate-400">
                    {msg.sender === 'user' ? 'YOU' : persona.name}
                  </span>
                  <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-md ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/80'
                  }`}
                >
                  <p>{msg.text}</p>
                </div>

                {/* Counterpart Unsaid Internal Thought */}
                {msg.sender === 'assistant' && showInternalThoughts && msg.internalThought && (
                  <div className="mt-1.5 max-w-[85%] bg-purple-950/40 border border-purple-500/20 rounded-xl p-2.5 text-[11px] text-purple-300 italic flex items-start gap-2">
                    <span className="font-bold text-purple-400 not-italic shrink-0">Unsaid:</span>
                    <span>"{msg.internalThought}"</span>
                  </div>
                )}
              </div>
            ))}

            {isAiThinking && (
              <div className="flex flex-col items-start">
                <div className="bg-slate-800/80 text-slate-300 rounded-2xl p-3.5 text-xs flex items-center gap-2 border border-slate-700">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>{persona.name} is considering their response...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Voice & Text Input Box */}
          <div className="p-3 bg-slate-950 border-t border-slate-800">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleRecording}
                className={`p-3 rounded-xl border transition-all ${
                  isRecording
                    ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
                title={isRecording ? 'Click to stop recording' : 'Click to speak (Voice mode)'}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={
                  isRecording
                    ? 'Listening to your voice...'
                    : `Type or speak your message to ${persona.name}...`
                }
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />

              <button
                type="submit"
                disabled={!inputMessage.trim() || isAiThinking}
                className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold disabled:opacity-50 transition-all shadow-md"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 px-1">
              <span>Press Mic icon to toggle continuous speech recognition</span>
              <span>Gemini 3.5 Roleplay Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
