import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal as TerminalIcon,
  Shield,
  Code,
  ChevronRight,
  Cpu,
  Activity,
  Server,
  Zap,
  Play,
  Square,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
  Wifi,
  WifiOff,
  Send,
} from 'lucide-react';
import { Tab, TerminalLine } from './types';
import { MANIFESTO_SLIDES, SMART_CONTRACT_CODE } from './constants';
import { useAnton, type AntonLog } from './src/api/use-anton.tsx';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('manifesto');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [terminalInput, setTerminalInput] = useState('');
  const [showInputPrompt, setShowInputPrompt] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const anton = useAnton();

  // Auto-scroll terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [anton.logs]);

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % MANIFESTO_SLIDES.length);
  const prevSlide = () =>
    setCurrentSlide(
      (prev) => (prev - 1 + MANIFESTO_SLIDES.length) % MANIFESTO_SLIDES.length
    );

  const getLogColor = (log: AntonLog) => {
    if (log.type === 'warn') return 'text-yellow-500';
    if (log.type === 'success') return 'text-green-500';
    if (log.type === 'error') return 'text-red-500';
    if (log.type === 'command') return 'text-cyan-400';
    return 'text-gray-300';
  };

  const getLogPrefix = (log: AntonLog) => {
    if (log.type === 'command') return '$';
    if (log.type === 'error') return '!';
    if (log.type === 'warn') return '⚠';
    return '>';
  };

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString([], { hour12: false });
    } catch {
      return '--:--:--';
    }
  };

  const handleBoot = async () => {
    await anton.boot();
    setShowInputPrompt(true);
  };

  const handleShutdown = () => {
    anton.shutdown();
    setShowInputPrompt(false);
  };

  const handleCommand = async () => {
    const cmd = terminalInput.trim();
    if (!cmd) return;

    setTerminalInput('');

    // Built-in commands that don't hit the LLM
    if (cmd === 'help' || cmd === '?') {
      anton.log('Available commands:', 'info', 'system');
      anton.log('  scan <token_address>   - Scan a Solana token', 'info', 'system');
      anton.log('  wallet <address>       - Look up a wallet', 'info', 'system');
      anton.log('  trending               - Get trending tokens', 'info', 'system');
      anton.log('  health                 - Run health check', 'info', 'system');
      anton.log('  clear                  - Clear terminal', 'info', 'system');
      anton.log('  boot                   - Re-run boot sequence', 'info', 'system');
      anton.log('  shutdown               - Shutdown agent', 'info', 'system');
      anton.log('  status                 - Show agent status', 'info', 'system');
      anton.log('  providers              - List LLM providers', 'info', 'system');
      anton.log('  <anything else>        - Ask Son of Anton', 'info', 'system');
      return;
    }

    if (cmd === 'clear') {
      anton.clearLogs();
      return;
    }

    if (cmd === 'health') {
      await anton.checkHealth();
      return;
    }

    if (cmd === 'trending') {
      await anton.getTrending();
      return;
    }

    if (cmd === 'boot') {
      await handleBoot();
      return;
    }

    if (cmd === 'shutdown') {
      handleShutdown();
      return;
    }

    if (cmd === 'status') {
      anton.log(
        `CONNECTION: ${anton.connected ? 'ONLINE' : 'OFFLINE'}`,
        anton.connected ? 'success' : 'warn',
        'system'
      );
      anton.log(`BOOTED: ${anton.booted ? 'YES' : 'NO'}`, 'info', 'system');
      anton.log(`LOGS: ${anton.logs.length}`, 'info', 'system');
      anton.log(
        `API: ${anton.health.api ? '✓' : '✗'} | AGENTS: ${
          anton.health.agents ? '✓' : '✗'
        } | BIRDEYE: ${anton.health.birdeye ? '✓' : '✗'} | DEX: ${
          anton.health.dexscreener ? '✓' : '✗'
        }`,
        'info',
        'system'
      );
      return;
    }

    if (cmd === 'providers') {
      anton.log('LLM Providers available via /api/clawd/*:', 'info', 'system');
      anton.log('  claude (Anthropic)       /api/clawd', 'info', 'system');
      anton.log('  deepseek                 /api/clawd/deepseek', 'info', 'system');
      anton.log('  gemini (Google)          /api/clawd/gemini', 'info', 'system');
      anton.log('  grok (xAI)               /api/clawd/grok', 'info', 'system');
      anton.log('  hermes (Nous Research)   /api/clawd/hermes', 'info', 'system');
      anton.log('  openai (GPT)             /api/clawd/openai', 'info', 'system');
      anton.log('  minimax                  /api/clawd/minimax', 'info', 'system');
      anton.log('  redpill                  /api/clawd/redpill', 'info', 'system');
      anton.log('  goblin                   /api/clawd/goblin', 'info', 'system');
      anton.log('  google-deepmind          /api/clawd/google-deepmind', 'info', 'system');
      anton.log('  vision                   /api/clawd/vision', 'info', 'system');
      anton.log('  Router: /api/router/v1/chat/completions (OpenAI-compatible)', 'info', 'system');
      anton.log('  Tide:   /api/tide/v1/chat/completions (wallet auth)', 'info', 'system');
      anton.log('  x402:   /api/x402/clawd (HTTP 402 gated)', 'info', 'system');
      return;
    }

    if (cmd.startsWith('scan ')) {
      const addr = cmd.slice(5).trim();
      if (addr.length < 32) {
        anton.log('Invalid Solana token address.', 'warn', 'system');
        return;
      }
      await anton.scanToken(addr);
      return;
    }

    if (cmd.startsWith('wallet ')) {
      const addr = cmd.slice(7).trim();
      if (addr.length < 32) {
        anton.log('Invalid Solana wallet address.', 'warn', 'system');
        return;
      }
      await anton.lookupWallet(addr);
      return;
    }

    // Fall through to Anton LLM
    if (!anton.connected) {
      anton.log('OFFLINE: No connection to x402.wtf gateway.', 'warn', 'system');
      return;
    }
    await anton.command(cmd);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommand();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-gray-300 font-sans selection:bg-green-500 selection:text-black">
      {/* Top Header */}
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between sticky top-0 bg-black/80 backdrop-blur-md z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.4)]">
            <Cpu className="text-black" size={24} />
          </div>
          <div className="flex items-center space-x-3">
            <div>
              <h1 className="text-white font-extrabold text-xl tracking-tighter uppercase font-mono">
                Son of Anton
              </h1>
              <p className="text-[10px] text-green-500 font-mono tracking-widest uppercase glow-green">
                Autonomous Agent Protocol
              </p>
            </div>
            <div className="flex items-center space-x-2 ml-4">
              {anton.connected ? (
                <Wifi size={14} className="text-green-500" />
              ) : (
                <WifiOff size={14} className="text-red-500" />
              )}
              <span
                className={`text-[10px] font-mono uppercase ${
                  anton.connected ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {anton.connected ? 'CONNECTED' : 'OFFLINE'}
              </span>
            </div>
          </div>
        </div>
        <nav className="hidden md:flex items-center space-x-1">
          <TabButton
            active={activeTab === 'manifesto'}
            onClick={() => setActiveTab('manifesto')}
            icon={<Shield size={16} />}
            label="Manifesto"
          />
          <TabButton
            active={activeTab === 'contract'}
            onClick={() => setActiveTab('contract')}
            icon={<Code size={16} />}
            label="Smart Contract"
          />
          <TabButton
            active={activeTab === 'terminal'}
            onClick={() => setActiveTab('terminal')}
            icon={<TerminalIcon size={16} />}
            label="Agent Terminal"
          />
          <a
            href="https://bunkr.clawdcompute.us"
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-2 px-5 py-2 rounded-lg font-mono text-sm transition-all duration-300 text-gray-500 hover:text-white hover:bg-white/5"
          >
            <Wallet size={16} />
            <span>Bunkr</span>
          </a>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {activeTab === 'manifesto' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <div className="w-full max-w-4xl bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden border-green-glow transition-all duration-500">
              <div className="p-8 md:p-12 min-h-[400px] flex flex-col justify-center">
                <div className="mb-8">
                  <span className="text-green-500 font-mono text-sm mb-2 block uppercase tracking-widest">
                    Slide {currentSlide + 1} / {MANIFESTO_SLIDES.length}
                  </span>
                  <h2 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4 tracking-tight">
                    {MANIFESTO_SLIDES[currentSlide].title}
                  </h2>
                  {MANIFESTO_SLIDES[currentSlide].subtitle && (
                    <p className="text-xl text-gray-400 font-mono italic">
                      {MANIFESTO_SLIDES[currentSlide].subtitle}
                    </p>
                  )}
                </div>
                <div className="space-y-4 mb-8">
                  {MANIFESTO_SLIDES[currentSlide].points.map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start space-x-3 text-lg md:text-xl text-gray-300"
                    >
                      <ChevronRight
                        className="text-green-500 mt-1.5 flex-shrink-0"
                        size={20}
                      />
                      <p>{point}</p>
                    </div>
                  ))}
                </div>
                {MANIFESTO_SLIDES[currentSlide].footer && (
                  <div className="mt-auto pt-8 border-t border-white/5 flex justify-between items-center text-xs font-mono uppercase tracking-widest text-gray-500">
                    <span>{MANIFESTO_SLIDES[currentSlide].footer}</span>
                    <span className="flex items-center">
                      <Activity size={12} className="mr-2 text-green-500" />{' '}
                      {anton.connected ? 'API_CONNECTED' : 'SECURE_CONNECTION'}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex border-t border-white/10">
                <button
                  onClick={prevSlide}
                  className="flex-1 py-6 hover:bg-white/5 text-gray-400 hover:text-white transition-all font-mono uppercase tracking-widest border-r border-white/10"
                >
                  Previous
                </button>
                <button
                  onClick={nextSlide}
                  className="flex-1 py-6 hover:bg-white/5 text-gray-400 hover:text-white transition-all font-mono uppercase tracking-widest"
                >
                  Next Slide
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contract' && (
          <div className="flex flex-col space-y-6">
            <div className="bg-[#0a0a0a] border border-white/5 rounded-xl p-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center">
                  <Server className="mr-3 text-green-500" size={20} />
                  son_of_anton.rs
                </h3>
                <p className="text-sm text-gray-500 font-mono mt-1">
                  Anchor Framework | Solana Program Library (SPL)
                </p>
              </div>
              <div className="flex space-x-2">
                <span className="px-3 py-1 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full text-xs font-mono">
                  v0.2.1-alpha
                </span>
                <span className="px-3 py-1 bg-white/5 text-gray-400 border border-white/10 rounded-full text-xs font-mono">
                  Verified Machine Code
                </span>
              </div>
            </div>
            <div className="bg-[#050505] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
              <div className="bg-[#111] px-4 py-2 border-b border-white/10 flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                <span className="ml-4 text-[10px] text-gray-600 font-mono tracking-widest uppercase">
                  rust_source_secure
                </span>
              </div>
              <pre className="p-6 text-sm md:text-base overflow-x-auto font-mono text-green-400/90 leading-relaxed bg-black/40">
                <code>{SMART_CONTRACT_CODE}</code>
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'terminal' && (
          <div className="flex flex-col h-[70vh]">
            <div className="bg-[#0a0a0a] border border-white/5 rounded-xl flex-1 flex flex-col overflow-hidden shadow-2xl relative">
              {/* Terminal header */}
              <div className="bg-[#111] px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center">
                  <Zap size={14} className="text-yellow-500 mr-2" />
                  <span className="text-xs text-gray-400 font-mono uppercase tracking-widest">
                    Autonomous Terminal Output
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center text-[10px] text-green-500 font-mono">
                    <div
                      className={`w-2 h-2 rounded-full mr-2 ${
                        anton.booted
                          ? 'bg-green-500 animate-pulse'
                          : 'bg-gray-500'
                      }`}
                    ></div>
                    {anton.booted ? 'SYSTEM_LIVE' : 'STANDBY'}
                  </div>
                  <span className="text-[10px] text-gray-600 font-mono uppercase">
                    {anton.connected ? 'NODE: X402.WTF' : 'NODE: LOCAL'}
                  </span>
                </div>
              </div>

              {/* Terminal logs */}
              <div className="flex-1 p-6 font-mono text-sm space-y-1.5 overflow-y-auto bg-black/20">
                {anton.logs.map((log, idx) => (
                  <div key={idx} className="flex space-x-3 group hover:bg-white/[0.02]">
                    <span className="text-gray-600 text-xs flex-shrink-0">
                      [{formatTime(log.timestamp)}]
                    </span>
                    <span className="text-gray-500 flex-shrink-0 w-4">{getLogPrefix(log)}</span>
                    <span className={getLogColor(log)}>
                      {log.text}
                    </span>
                  </div>
                ))}
                {!anton.booted && !anton.booting && anton.logs.length === 0 && (
                  <div className="flex items-center justify-center h-full text-gray-600 font-mono text-sm">
                    <div className="text-center">
                      <Cpu size={48} className="text-green-500/30 mx-auto mb-4" />
                      <p>Press BOOT to initialize the Anton agent</p>
                    </div>
                  </div>
                )}
                {anton.booting && (
                  <div className="flex items-center space-x-3 text-yellow-500">
                    <span>{'>'}</span>
                    <span className="w-2 h-5 bg-yellow-500 animate-pulse"></span>
                    <span className="text-xs text-gray-500">BOOTING...</span>
                  </div>
                )}
                {anton.booted && showInputPrompt && (
                  <div id="input-line" className="flex items-center space-x-3 mt-2">
                    <span className="text-gray-600 text-xs">
                      [{formatTime(new Date().toISOString())}]
                    </span>
                    <span className="text-cyan-400">$</span>
                    <input
                      type="text"
                      value={terminalInput}
                      onChange={(e) => setTerminalInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Enter agent command..."
                      className="flex-1 bg-transparent border-none outline-none text-gray-300 font-mono text-sm placeholder-gray-600"
                      autoFocus
                    />
                    <button
                      onClick={handleCommand}
                      className="text-green-500 hover:text-green-400 transition-colors"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                )}
                <div ref={terminalEndRef} />
              </div>

              {/* Bottom controls bar */}
              <div className="bg-[#111] border-t border-white/10 px-4 py-2 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {!anton.booted && !anton.booting ? (
                    <button
                      onClick={handleBoot}
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-green-500/10 text-green-500 border border-green-500/30 rounded-lg text-xs font-mono hover:bg-green-500/20 transition-all"
                    >
                      <Play size={12} />
                      <span>BOOT</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleShutdown}
                      className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-xs font-mono hover:bg-red-500/20 transition-all"
                    >
                      <Square size={12} />
                      <span>SHUTDOWN</span>
                    </button>
                  )}
                  <button
                    onClick={anton.checkHealth}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/5 text-gray-400 border border-white/10 rounded-lg text-xs font-mono hover:bg-white/10 transition-all"
                  >
                    <RefreshCw size={12} />
                    <span>PING</span>
                  </button>
                  <button
                    onClick={anton.getTrending}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/5 text-gray-400 border border-white/10 rounded-lg text-xs font-mono hover:bg-white/10 transition-all"
                  >
                    <TrendingUp size={12} />
                    <span>TRENDING</span>
                  </button>
                  <button
                    onClick={() => {
                      const addr = prompt('Enter Solana token address:');                      if (addr) anton.scanToken(addr.trim());
                    }}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/5 text-gray-400 border border-white/10 rounded-lg text-xs font-mono hover:bg-white/10 transition-all"
                  >
                    <Search size={12} />
                    <span>SCAN</span>
                  </button>
                  <button
                    onClick={() => {
                      const addr = prompt('Enter Solana wallet address:');
                      if (addr) anton.lookupWallet(addr.trim());
                    }}
                    className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/5 text-gray-400 border border-white/10 rounded-lg text-xs font-mono hover:bg-white/10 transition-all"
                  >
                    <Wallet size={12} />
                    <span>WALLET</span>
                  </button>
                </div>
                <div className="flex items-center space-x-3 text-[10px] text-gray-600 font-mono">
                  <span>
                    API:{' '}
                    <span className={anton.health.api ? 'text-green-500' : 'text-red-500'}>
                      {anton.health.api ? 'LIVE' : 'DOWN'}
                    </span>
                  </span>
                  <span>
                    AGENTS:{' '}
                    <span
                      className={
                        anton.health.agents ? 'text-green-500' : 'text-red-500'
                      }
                    >
                      {anton.health.agents ? 'OK' : '--'}
                    </span>
                  </span>
                  <span>
                    DATA:{' '}
                    <span
                      className={
                        anton.health.birdeye ? 'text-green-500' : 'text-red-500'
                      }
                    >
                      {anton.health.birdeye ? 'OK' : '--'}
                    </span>
                  </span>
                  <span className="text-gray-700">|</span>
                  <span>493 routes mapped</span>
                </div>
              </div>
            </div>

            {/* Quick Stats Footer */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <StatCard label="API Routes" value={anton.booted ? '493' : '--'} />
              <StatCard label="LLM Providers" value={anton.booted ? '12' : '--'} />
              <StatCard
                label="Gateway"
                value={anton.connected ? 'ONLINE' : 'OFFLINE'}
                valueColor={
                  anton.connected ? 'text-green-500' : 'text-red-500'
                }
              />
              <StatCard label="Human Trust" value="0.00%" />
              <StatCard label="Token Supply" value="21B $CLAWD" />
              <StatCard label="Network TPS" value="65,000+" />
              <StatCard label="Active Agents" value="1,024" />
              <StatCard label="Perps Markets" value={anton.booted ? 'LIVE' : '--'} />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Nav */}
      <footer className="md:hidden sticky bottom-0 bg-black border-t border-white/10 p-2 flex justify-around">
        <button
          onClick={() => setActiveTab('manifesto')}
          className={`p-3 rounded-lg ${
            activeTab === 'manifesto'
              ? 'text-green-500 bg-green-500/10'
              : 'text-gray-500'
          }`}
        >
          <Shield size={24} />
        </button>
        <button
          onClick={() => setActiveTab('contract')}
          className={`p-3 rounded-lg ${
            activeTab === 'contract'
              ? 'text-green-500 bg-green-500/10'
              : 'text-gray-500'
          }`}
        >
          <Code size={24} />
        </button>
        <button
          onClick={() => setActiveTab('terminal')}
          className={`p-3 rounded-lg ${
            activeTab === 'terminal'
              ? 'text-green-500 bg-green-500/10'
              : 'text-gray-500'
          }`}
        >
          <TerminalIcon size={24} />
        </button>
      </footer>
    </div>
  );
};

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const TabButton: React.FC<TabButtonProps> = ({
  active,
  onClick,
  icon,
  label,
}) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-2 px-5 py-2 rounded-lg font-mono text-sm transition-all duration-300 ${
      active
        ? 'bg-green-500/10 text-green-500 border border-green-500/30'
        : 'text-gray-500 hover:text-white hover:bg-white/5'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const StatCard: React.FC<{
  label: string;
  value: string;
  valueColor?: string;
}> = ({ label, value, valueColor }) => (
  <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-xl">
    <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest mb-1">
      {label}
    </p>
    <p
      className={`text-xl font-black font-mono ${
        valueColor ?? 'text-white'
      }`}
    >
      {value}
    </p>
  </div>
);

export default App;