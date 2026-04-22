import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { createRoom, joinRoom } from '../socket';
import { useHaptics } from '../hooks/useHaptics';

export default function Lobby() {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wavePhase, setWavePhase] = useState(0);
  const error = useGameStore((s) => s.error);
  const setError = useGameStore((s) => s.setError);
  const room = useGameStore((s) => s.room);
  const haptic = useHaptics();

  useEffect(() => {
    const interval = setInterval(() => {
      setWavePhase((p) => (p + 0.02) % (Math.PI * 2));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    try {
      await createRoom();
      haptic?.trigger('turn');
    } catch (e) {
      console.error('Create room error:', e);
      setError(e instanceof Error ? e.message : 'Не удалось создать комнату');
      haptic?.trigger('miss');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!pin || pin.length !== 6) {
      setError('Введите 6-значный PIN');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await joinRoom(pin);
      if (!result) {
        setError('Неверный PIN или комната не найдена');
        haptic?.trigger('miss');
      } else {
        haptic?.trigger('turn');
      }
    } catch {
      setError('Ошибка подключения');
      haptic?.trigger('miss');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPin = () => {
    if (room?.pin) {
      navigator.clipboard.writeText(room.pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      {/* Ocean background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a192f] via-[#0d2137] to-[#0a192f]" />
      
      {/* Animated waves */}
      <div className="absolute bottom-0 left-0 right-0 h-32 opacity-30">
        <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path
            fill="#1e3a5f"
            fillOpacity="0.5"
            d={`M0,192 C${240 + Math.sin(wavePhase) * 40},192 480,128 720,160 C960,192 1200,224 1440,192 L1440,320 L0,320 Z`}
          />
        </svg>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-24 opacity-40">
        <svg className="absolute bottom-0 w-full" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path
            fill="#2563eb"
            fillOpacity="0.3"
            d={`M0,224 C${320 + Math.sin(wavePhase + 1) * 30},224 640,192 960,208 C1280,224 1344,240 1440,224 L1440,320 L0,320 Z`}
          />
        </svg>
      </div>

      {/* Stars / navigation lights */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/30 rounded-full animate-pulse"
            style={{
              left: `${(i * 17 + 7) % 100}%`,
              top: `${(i * 23 + 5) % 60}%`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-md px-6">
        {!room ? (
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/50 text-white p-8 rounded-3xl shadow-2xl">
            {/* Logo / Title */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/30">
                <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" stroke="currentColor" strokeWidth="2" fill="none" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                Морской бой
              </h1>
              <p className="text-slate-400 text-sm mt-1">3D Битва на воде</p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-4 text-sm text-center">
                {error}
              </div>
            )}

            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:via-blue-400 hover:to-cyan-400 py-4 rounded-xl font-semibold mb-4 transition-all duration-300 disabled:opacity-50 shadow-lg shadow-blue-600/25 active:scale-[0.98]"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Создание...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  Создать комнату
                </span>
              )}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-slate-900 px-4 text-slate-500 text-sm">или войти по PIN</span>
              </div>
            </div>

            <input
              type="text"
              inputMode="numeric"
              pattern="\d*"
              maxLength={6}
              placeholder="Введите PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-4 mb-4 text-center text-2xl tracking-[0.5em] font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition"
            />

            <button
              onClick={handleJoin}
              disabled={loading || pin.length !== 6}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:from-slate-700 disabled:to-slate-600 py-4 rounded-xl font-semibold transition-all duration-300 active:scale-[0.98]"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Подключение...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v-3a3 3 0 00-3-3H6a3 3 0 00-3 3v3" />
                  </svg>
                  Присоединиться
                </span>
              )}
            </button>
          </div>
        ) : (
          /* Room created - show PIN */
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/50 text-white p-8 rounded-3xl shadow-2xl text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-400 shadow-lg shadow-emerald-500/30">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h2 className="text-xl font-semibold text-emerald-400 mb-2">Комната создана!</h2>
            <p className="text-slate-400 text-sm mb-4">Поделитесь PIN с другом</p>
            
            <div 
              onClick={handleCopyPin}
              className="bg-slate-800/50 border border-slate-600 rounded-xl p-4 cursor-pointer hover:border-cyan-500/50 hover:bg-slate-700/50 transition group"
            >
              <p className="text-slate-400 text-xs mb-1">PIN комнаты</p>
              <p className="text-4xl font-mono font-bold tracking-[0.3em] text-cyan-400 group-hover:text-cyan-300">
                {room.pin}
              </p>
              <p className="text-slate-500 text-xs mt-2">
                {copied ? 'Скопировано!' : 'Нажмите для копирования'}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-slate-500">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm">Ожидание игрока...</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom deck plank decoration */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-600 text-xs">
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          Морской бой 3D
        </span>
      </div>
    </div>
  );
}