import { useRef, useState, useEffect, useCallback } from 'react';
import { useAuth, UserButton } from '@clerk/clerk-react';
import axios from 'axios';
import CameraFeed from '../components/CameraFeed';
import {
  Chart as ChartJS,
  ArcElement,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  ArcElement, LineElement, PointElement,
  LinearScale, CategoryScale, Tooltip, Legend, Filler
);

/* ─── Voice synthesis ─────────────────────────────────────────────── */
const speak = (text, rate = 0.95, pitch = 1) => {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate; u.pitch = pitch; u.volume = 1;
  // Prefer a natural voice if available
  const voices = speechSynthesis.getVoices();
  const preferred = voices.find(v => /google us english|samantha|karen/i.test(v.name));
  if (preferred) u.voice = preferred;
  speechSynthesis.speak(u);
};

/* ─── CSS injected once ───────────────────────────────────────────── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&family=Exo+2:wght@300;400;600&display=swap');

  :root {
    --bg0: #09090f;
    --bg1: #0d0d16;
    --bg2: #12121e;
    --bg3: #1a1a2a;
    --border: rgba(255,200,60,0.12);
    --border-hi: rgba(255,200,60,0.35);
    --amber: #f5a623;
    --amber-dim: #a86e12;
    --amber-glow: rgba(245,166,35,0.18);
    --green: #39e07a;
    --green-dim: #1a6637;
    --green-glow: rgba(57,224,122,0.15);
    --red: #ff4d6d;
    --red-dim: #7a1a2a;
    --red-glow: rgba(255,77,109,0.15);
    --blue: #38bdf8;
    --text-pri: #e8e4d8;
    --text-sec: #8a8070;
    --text-dim: #4a4540;
    --font-display: 'Rajdhani', sans-serif;
    --font-mono: 'Share Tech Mono', monospace;
    --font-body: 'Exo 2', sans-serif;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--bg0); color: var(--text-pri); font-family: var(--font-body); }

  /* Scan grid overlay */
  .scan-grid {
    background-image:
      linear-gradient(rgba(245,166,35,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(245,166,35,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  /* Corner brackets */
  .bracket::before, .bracket::after {
    content: ''; position: absolute; width: 14px; height: 14px;
    border-color: var(--amber); border-style: solid;
  }
  .bracket::before { top: 0; left: 0; border-width: 1.5px 0 0 1.5px; }
  .bracket::after  { bottom: 0; right: 0; border-width: 0 1.5px 1.5px 0; }

  /* Animated scanner line */
  @keyframes scanLine {
    0%   { top: 0%;    opacity: 1; }
    90%  { opacity: 1; }
    100% { top: 100%;  opacity: 0; }
  }
  .scan-line {
    position: absolute; left: 0; right: 0; height: 2px; pointer-events: none;
    background: linear-gradient(90deg, transparent, var(--amber), transparent);
    box-shadow: 0 0 12px var(--amber);
    animation: scanLine 2.4s ease-in-out infinite;
  }
  .scan-line.paused { animation-play-state: paused; opacity: 0; }

  /* Status ring pulse */
  @keyframes ringPulse {
    0%,100% { box-shadow: 0 0 0 0 currentColor; }
    50%      { box-shadow: 0 0 0 8px transparent; }
  }

  /* Voice listening wave */
  @keyframes wave {
    0%,100% { transform: scaleY(0.3); }
    50%      { transform: scaleY(1); }
  }

  /* Flicker in */
  @keyframes flicker {
    0%,100% { opacity: 1; } 50% { opacity: 0.85; }
  }

  /* Fade up */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* LED blink */
  @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.2; } }

  .panel {
    background: var(--bg2);
    border: 1px solid var(--border);
    border-radius: 4px;
    position: relative;
  }
  .panel-label {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.15em;
    color: var(--text-dim);
    text-transform: uppercase;
    padding: 6px 12px;
    border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 6px;
  }
  .panel-label .led {
    width: 6px; height: 6px; border-radius: 50%;
    display: inline-block;
  }
  .led-amber { background: var(--amber); box-shadow: 0 0 6px var(--amber); animation: blink 2s ease-in-out infinite; }
  .led-green { background: var(--green); box-shadow: 0 0 6px var(--green); }
  .led-red   { background: var(--red);   box-shadow: 0 0 6px var(--red);   }
  .led-gray  { background: var(--text-dim); }

  /* Scan button */
  .scan-btn {
    width: 100%; padding: 16px;
    font-family: var(--font-display);
    font-size: 20px; font-weight: 700;
    letter-spacing: 0.2em;
    color: var(--bg0);
    background: var(--amber);
    border: none; border-radius: 4px;
    cursor: pointer; position: relative; overflow: hidden;
    transition: all 0.2s;
    text-transform: uppercase;
  }
  .scan-btn:hover:not(:disabled) {
    background: #ffb733;
    box-shadow: 0 0 24px var(--amber-glow), 0 0 48px var(--amber-glow);
  }
  .scan-btn:disabled { opacity: 0.5; cursor: not-allowed; background: var(--amber-dim); color: #555; }
  .scan-btn::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%);
    transform: translateX(-100%); transition: transform 0.4s;
  }
  .scan-btn:hover:not(:disabled)::after { transform: translateX(100%); }

  /* Voice btn */
  .voice-btn {
    padding: 10px 18px;
    font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.1em;
    border: 1px solid var(--border-hi); border-radius: 4px;
    background: transparent; color: var(--amber); cursor: pointer;
    transition: all 0.2s; text-transform: uppercase; display: flex; align-items: center; gap: 8px;
  }
  .voice-btn:hover { background: var(--amber-glow); }
  .voice-btn.listening { border-color: var(--green); color: var(--green); background: var(--green-glow); animation: flicker 1.5s ease-in-out infinite; }

  /* Status display */
  .status-value {
    font-family: var(--font-display); font-size: 48px; font-weight: 700; line-height: 1;
    letter-spacing: 0.05em;
  }
  .status-pass { color: var(--green); text-shadow: 0 0 20px var(--green-glow); }
  .status-fail { color: var(--red);   text-shadow: 0 0 20px var(--red-glow);   }
  .status-idle { color: var(--text-sec); }
  .status-proc { color: var(--amber); text-shadow: 0 0 20px var(--amber-glow); animation: flicker 0.8s ease-in-out infinite; }

  /* Confidence bar */
  .conf-track {
    height: 6px; background: var(--bg3); border-radius: 2px; overflow: hidden; position: relative;
  }
  .conf-fill {
    height: 100%; border-radius: 2px;
    background: linear-gradient(90deg, var(--amber-dim), var(--amber));
    box-shadow: 0 0 8px var(--amber);
    transition: width 0.8s cubic-bezier(0.16,1,0.3,1);
  }

  /* Log row */
  .log-row {
    display: flex; align-items: center; gap: 8px;
    padding: 7px 12px;
    border-bottom: 1px solid var(--border);
    font-family: var(--font-mono); font-size: 11px;
    animation: fadeUp 0.3s ease;
  }
  .log-row:last-child { border-bottom: none; }
  .log-badge {
    padding: 1px 6px; border-radius: 2px; font-weight: 700; font-size: 10px; flex-shrink: 0;
  }
  .badge-pass { background: var(--green-dim); color: var(--green); }
  .badge-fail { background: var(--red-dim);   color: var(--red);   }

  /* Voice waveform bars */
  .wave-bar {
    width: 3px; background: var(--green); border-radius: 2px; transform-origin: bottom;
  }
  .wave-bar:nth-child(1) { animation: wave 0.6s ease-in-out infinite 0.0s; }
  .wave-bar:nth-child(2) { animation: wave 0.6s ease-in-out infinite 0.1s; }
  .wave-bar:nth-child(3) { animation: wave 0.6s ease-in-out infinite 0.2s; }
  .wave-bar:nth-child(4) { animation: wave 0.6s ease-in-out infinite 0.3s; }
  .wave-bar:nth-child(5) { animation: wave 0.6s ease-in-out infinite 0.15s; }

  /* Flash overlay */
  @keyframes flashFrame { 0%,100% { opacity:0; } 15% { opacity: 0.7; } }
  .flash-overlay {
    position: absolute; inset: 0; background: white; border-radius: 4px;
    pointer-events: none; opacity: 0;
    animation: flashFrame 0.3s ease;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg1); }
  ::-webkit-scrollbar-thumb { background: var(--border-hi); border-radius: 2px; }

  /* Number counter */
  .big-num {
    font-family: var(--font-display); font-size: 40px; font-weight: 700; line-height: 1;
    color: var(--amber);
  }

  /* Reticle corners */
  .reticle {
    position: absolute; inset: 0; pointer-events: none;
    display: flex; align-items: center; justify-content: center;
  }
  .reticle-box {
    width: 180px; height: 180px; position: relative;
  }
  .reticle-box::before, .reticle-box::after,
  .reticle-box span::before, .reticle-box span::after {
    content: ''; position: absolute; width: 20px; height: 20px; border-color: var(--amber); border-style: solid;
  }
  .reticle-box::before  { top: 0;    left: 0;  border-width: 2px 0 0 2px; }
  .reticle-box::after   { top: 0;    right: 0; border-width: 2px 2px 0 0; }
  .reticle-box span::before { bottom: 0; left: 0;  border-width: 0 0 2px 2px; }
  .reticle-box span::after  { bottom: 0; right: 0; border-width: 0 2px 2px 0; }
`;

/* ─── Chart defaults ─────────────────────────────────────────────── */
const CHART_FONT = "'Share Tech Mono', monospace";
ChartJS.defaults.color = '#8a8070';
ChartJS.defaults.font.family = CHART_FONT;

export default function Dashboard() {
  const cameraRef   = useRef(null);
  const flashRef    = useRef(null);
  const recogRef    = useRef(null);
  const { getToken } = useAuth();

  const [status,      setStatus]      = useState('IDLE');
  const [result,      setResult]      = useState(null);
  const [log,         setLog]         = useState([]);
  const [scanning,    setScanning]    = useState(false);
  const [listening,   setListening]   = useState(false);
  const [voiceText,   setVoiceText]   = useState('');
  const [trendData,   setTrendData]   = useState({ labels: [], pass: [], fail: [] });
  const [stats,       setStats]       = useState({ total: 0, passed: 0, failed: 0 });

  /* inject styles once */
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = STYLES;
    document.head.appendChild(el);
    speak("Inspecto online. Voice assistant ready. Say Hey Inspecto to begin.", 0.9);
    return () => document.head.removeChild(el);
  }, []);

  /* load voices async */
  useEffect(() => {
    speechSynthesis.getVoices();
    speechSynthesis.addEventListener('voiceschanged', () => speechSynthesis.getVoices());
  }, []);

  /* ─── Core scan logic ─────────────────────────────────────────── */
  const runScan = useCallback(async () => {
    if (scanning) return;
    setScanning(true);
    setStatus('PROCESSING');

    // flash
    if (flashRef.current) {
      flashRef.current.style.animation = 'none';
      void flashRef.current.offsetWidth;
      flashRef.current.style.animation = 'flashFrame 0.3s ease';
    }

    try {
      const imageBase64 = cameraRef.current?.capture();
      if (!imageBase64) throw new Error('No camera frame');
      const token = await getToken();
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/inspect`,
        { imageBase64 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const isPass = data.status === 'Pass';
      setResult(data);
      setStatus(isPass ? 'PASS' : 'FAIL');

      const now = new Date();
      const timeLabel = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const entry = { ...data, time: timeLabel, id: now.getTime() };

      setLog(prev => [entry, ...prev].slice(0, 20));
      setStats(prev => ({
        total:  prev.total  + 1,
        passed: prev.passed + (isPass ? 1 : 0),
        failed: prev.failed + (isPass ? 0 : 1),
      }));
      setTrendData(prev => {
        const labels = [...prev.labels, timeLabel].slice(-12);
        const pass   = [...prev.pass,   isPass ? 1 : 0].slice(-12);
        const fail   = [...prev.fail,   isPass ? 0 : 1].slice(-12);
        return { labels, pass, fail };
      });

      // Voice result
      const conf = data.confidence || '';
      speak(
        isPass
          ? `Scan complete. Product passed. Confidence ${conf}. ${data.details}`
          : `Alert. Product failed. Defect detected. ${data.details}. Confidence ${conf}.`,
        0.92
      );
    } catch (err) {
      console.error(err);
      setStatus('IDLE');
      speak('Scan error. Please try again.');
    } finally {
      setScanning(false);
    }
  }, [scanning, getToken]);

  /* ─── Voice recognition ───────────────────────────────────────── */
  const toggleVoice = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      speak('Voice recognition is not supported in this browser.');
      return;
    }
    if (listening) {
      recogRef.current?.stop();
      setListening(false);
      setVoiceText('');
      return;
    }

    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = true;
    recog.lang = 'en-US';
    recogRef.current = recog;

    recog.onstart = () => {
      setListening(true);
      speak('Listening. Say Hey Inspecto scan to start scanning.', 1.05);
    };

    recog.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript).join(' ').toLowerCase().trim();
      setVoiceText(transcript);

      if (/hey inspecto.*scan|inspecto.*scan|scan product|scan now/i.test(transcript)) {
        setVoiceText('');
        recog.stop();
        setListening(false);
        speak('Initiating scan.', 1.1);
        setTimeout(runScan, 800);
      }
      if (/inspecto.*status|what.*status|system status/i.test(transcript)) {
        const s = stats;
        speak(`System status: ${s.total} total scans. ${s.passed} passed. ${s.failed} failed.`);
      }
      if (/stop listening|cancel|quiet/i.test(transcript)) {
        recog.stop();
        setListening(false);
        setVoiceText('');
        speak('Voice assistant paused.');
      }
    };

    recog.onerror = () => { setListening(false); setVoiceText(''); };
    recog.onend   = () => { setListening(false); setVoiceText(''); };
    recog.start();
  }, [listening, runScan, stats]);

  /* ─── Computed ───────────────────────────────────────────────── */
  const accuracy = stats.total
    ? Math.round((stats.passed / stats.total) * 100)
    : 0;
  const confNum = result
    ? parseFloat(result.confidence) || 0
    : 0;

  /* ─── Chart data ──────────────────────────────────────────────── */
  const doughnutData = {
    labels: ['Pass', 'Fail'],
    datasets: [{
      data: [stats.passed || 0, stats.failed || 0],
      backgroundColor: ['rgba(57,224,122,0.85)', 'rgba(255,77,109,0.85)'],
      borderColor:     ['#39e07a', '#ff4d6d'],
      borderWidth: 1.5,
      hoverOffset: 6,
    }],
  };
  const doughnutOpts = {
    responsive: true, maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1a1a2a', titleColor: '#f5a623', bodyColor: '#e8e4d8',
        borderColor: 'rgba(245,166,35,0.3)', borderWidth: 1,
        titleFont: { family: CHART_FONT },
        bodyFont:  { family: CHART_FONT },
      },
    },
  };

  const lineData = {
    labels: trendData.labels,
    datasets: [
      {
        label: 'Pass',
        data: trendData.pass,
        borderColor: '#39e07a',
        backgroundColor: 'rgba(57,224,122,0.08)',
        fill: true, tension: 0.4, pointRadius: 3,
        pointBackgroundColor: '#39e07a',
        borderWidth: 1.5,
      },
      {
        label: 'Fail',
        data: trendData.fail,
        borderColor: '#ff4d6d',
        backgroundColor: 'rgba(255,77,109,0.06)',
        fill: true, tension: 0.4, pointRadius: 3,
        pointBackgroundColor: '#ff4d6d',
        borderWidth: 1.5,
      },
    ],
  };
  const lineOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#8a8070', font: { family: CHART_FONT, size: 10 },
          boxWidth: 10, padding: 12,
        },
      },
      tooltip: {
        backgroundColor: '#1a1a2a', titleColor: '#f5a623', bodyColor: '#e8e4d8',
        borderColor: 'rgba(245,166,35,0.3)', borderWidth: 1,
        titleFont: { family: CHART_FONT }, bodyFont: { family: CHART_FONT },
      },
    },
    scales: {
      x: {
        ticks: { color: '#4a4540', font: { family: CHART_FONT, size: 9 }, maxTicksLimit: 6 },
        grid:  { color: 'rgba(245,166,35,0.05)' },
        border:{ color: 'rgba(245,166,35,0.1)' },
      },
      y: {
        ticks: { color: '#4a4540', font: { family: CHART_FONT, size: 9 }, stepSize: 1 },
        grid:  { color: 'rgba(245,166,35,0.05)' },
        border:{ color: 'rgba(245,166,35,0.1)' },
        min: 0, max: 5,
      },
    },
  };

  const statusClass =
    status === 'PASS' ? 'status-pass' :
    status === 'FAIL' ? 'status-fail' :
    status === 'PROCESSING' ? 'status-proc' : 'status-idle';

  /* ─── Render ─────────────────────────────────────────────────── */
  return (
    <div className="scan-grid" style={{
      minHeight: '100vh', background: 'var(--bg0)',
      display: 'flex', flexDirection: 'column', padding: '12px', gap: '12px',
    }}>
      {/* ── Header ── */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)', paddingBottom: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div>
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700,
              letterSpacing: '0.15em', color: 'var(--amber)',
              textShadow: '0 0 24px rgba(245,166,35,0.4)',
            }}>INSPECTO</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
              AI DEFECT DETECTION SYSTEM v2.0
            </div>
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)',
            borderLeft: '1px solid var(--border)', paddingLeft: '16px',
          }}>
            <div>SESSION · {new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</div>
            <div style={{ marginTop: '2px' }}>SCANS · <span style={{ color: 'var(--amber)' }}>{stats.total.toString().padStart(4,'0')}</span></div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', textAlign: 'right', color: 'var(--text-dim)' }}>
            <div>ACCURACY</div>
            <div style={{ fontSize: '18px', color: accuracy >= 80 ? 'var(--green)' : 'var(--amber)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
              {accuracy}%
            </div>
          </div>
          <UserButton appearance={{ elements: { userButtonAvatarBox: { width: 34, height: 34 } } }} />
        </div>
      </header>

      {/* ── Main grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '12px', flex: 1 }}>

        {/* ── Left column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Camera feed */}
          <div className="panel bracket" style={{ flex: 1, minHeight: '340px', overflow: 'hidden' }}>
            <div className="panel-label">
              <span className={`led ${scanning ? 'led-amber' : 'led-gray'}`} />
              LIVE VIEWFINDER · CAM-01
              <span style={{ marginLeft: 'auto', color: scanning ? 'var(--amber)' : 'var(--text-dim)' }}>
                {scanning ? 'ANALYZING' : 'STANDBY'}
              </span>
            </div>
            <div style={{ position: 'relative', height: 'calc(100% - 33px)' }}>
              <CameraFeed ref={cameraRef} />
              {/* Reticle */}
              <div className="reticle">
                <div className="reticle-box"><span /></div>
              </div>
              {/* Scanner line */}
              <div className={`scan-line ${scanning ? '' : 'paused'}`} />
              {/* Flash */}
              <div ref={flashRef} className="flash-overlay" />
            </div>
          </div>

          {/* Controls row */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'stretch' }}>
            <button className="scan-btn" onClick={runScan} disabled={scanning}>
              {scanning ? '⟳ ANALYZING…' : '◎ SCAN PRODUCT'}
            </button>
            <button
              className={`voice-btn ${listening ? 'listening' : ''}`}
              onClick={toggleVoice}
              style={{ flexShrink: 0 }}
            >
              {listening ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '16px' }}>
                    {[1,2,3,4,5].map(i => <div key={i} className="wave-bar" style={{ height: '14px' }} />)}
                  </div>
                  LIVE
                </>
              ) : (
                <>🎙 VOICE</>
              )}
            </button>
          </div>

          {/* Voice transcript */}
          {(listening || voiceText) && (
            <div className="panel" style={{ padding: '10px 12px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-sec)' }}>
                <span style={{ color: 'var(--green)', marginRight: '8px' }}>▸</span>
                {voiceText || 'Waiting for command… say "Hey Inspecto, scan"'}
              </div>
              <div style={{ marginTop: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)' }}>
                COMMANDS: "hey inspecto scan" · "inspecto status" · "stop listening"
              </div>
            </div>
          )}

          {/* Trend chart */}
          <div className="panel">
            <div className="panel-label"><span className="led led-amber" />SCAN TREND · LAST 12</div>
            <div style={{ padding: '10px 12px', height: '140px' }}>
              {trendData.labels.length > 0
                ? <Line data={lineData} options={lineOpts} />
                : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)' }}>
                    NO DATA — RUN SCANS TO POPULATE
                  </div>
              }
            </div>
          </div>
        </div>

        {/* ── Right column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Status */}
          <div className="panel bracket" style={{ padding: '16px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.12em', marginBottom: '10px' }}>
              ◈ SYSTEM STATUS
            </div>
            <div className={`status-value ${statusClass}`}>{status}</div>
            <div style={{ marginTop: '8px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-sec)' }}>
              {status === 'IDLE' && 'Awaiting scan command'}
              {status === 'PROCESSING' && 'Gemini Vision analyzing frame…'}
              {status === 'PASS' && 'Product within tolerance'}
              {status === 'FAIL' && 'Defect detected — review required'}
            </div>
          </div>

          {/* Confidence */}
          <div className="panel" style={{ padding: '14px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-dim)', letterSpacing: '0.12em', marginBottom: '10px' }}>
              ◈ AI CONFIDENCE
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '42px', fontWeight: 700, color: 'var(--amber)', lineHeight: 1 }}>
              {result ? result.confidence : '—'}
            </div>
            <div className="conf-track" style={{ marginTop: '10px' }}>
              <div className="conf-fill" style={{ width: `${confNum}%` }} />
            </div>
            {result && (
              <div style={{ marginTop: '10px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--text-sec)', lineHeight: 1.5 }}>
                {result.details}
              </div>
            )}
          </div>

          {/* Doughnut + stats */}
          <div className="panel" style={{ padding: '14px' }}>
            <div className="panel-label" style={{ margin: '-14px -14px 12px', padding: '6px 12px' }}>
              <span className="led led-green" />PASS/FAIL RATIO
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ width: '100px', height: '100px', flexShrink: 0 }}>
                <Doughnut data={doughnutData} options={doughnutOpts} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>PASSED</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: 'var(--green)', lineHeight: 1 }}>
                    {stats.passed}
                  </div>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>FAILED</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: 'var(--red)', lineHeight: 1 }}>
                    {stats.failed}
                  </div>
                </div>
              </div>
            </div>
            <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { label: 'TOTAL', value: stats.total.toString().padStart(3,'0'), color: 'var(--amber)' },
                { label: 'ACCURACY', value: `${accuracy}%`, color: accuracy >= 80 ? 'var(--green)' : 'var(--amber)' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '3px', padding: '8px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--text-dim)' }}>{label}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Scan log */}
          <div className="panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div className="panel-label">
              <span className="led led-amber" />SCAN LOG · LAST 20
              <span style={{ marginLeft: 'auto' }}>{log.length} ENTRIES</span>
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {log.length === 0 ? (
                <div style={{ padding: '20px 12px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-dim)', textAlign: 'center' }}>
                  NO SCAN HISTORY
                </div>
              ) : (
                log.map(entry => (
                  <div key={entry.id} className="log-row">
                    <span className={`log-badge ${entry.status === 'Pass' ? 'badge-pass' : 'badge-fail'}`}>
                      {entry.status?.toUpperCase()}
                    </span>
                    <span style={{ color: 'var(--text-dim)', flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                      {entry.details}
                    </span>
                    <span style={{ color: 'var(--text-dim)', flexShrink: 0, fontSize: '10px' }}>{entry.time}</span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}