import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';

const QUIZ_ID = 'power-automate';
const TIME = 20;
const MEDALS = ['🥇', '🥈', '🥉'];

const QUESTIONS = [
  { q: 'Power Automate sirve para…',
    o: ['Automatizar acciones entre apps: «si pasa X, haz Y»', 'Hacer presentaciones más bonitas', 'Sustituir a Excel para siempre', 'Chatear con una IA'],
    a: 0, exp: 'Conecta Outlook, SharePoint, Teams y Excel y ejecuta acciones solo, siguiendo una regla que escribes una vez. El becario que nunca duerme.' },
  { q: 'Todo flujo empieza con…',
    o: ['Un desencadenador (trigger)', 'Una reunión de equipo', 'Un presupuesto', 'Una licencia premium'],
    a: 0, exp: 'El desencadenador es lo que arranca el flujo: llega un correo, se modifica una lista, llega una hora. Sin trigger no hay flujo.' },
  { q: 'Las tres piezas de un flujo son…',
    o: ['Desencadenador, condiciones y acciones', 'Excel, Word y PowerPoint', 'Copiar, pegar y rezar', 'Trigger, bugs y suerte'],
    a: 0, exp: 'Qué lo arranca, qué filtros aplica y qué hace. Como el timbre de casa: suena (trigger), miras quién es (condición), abres o no (acción).' },
  { q: '¿Cuál de estos es un buen desencadenador?',
    o: ['«Cuando llega un correo con un adjunto»', '«Cuando me apetezca»', '«Cuando el ordenador esté contento»', '«Cada vez que pienso en facturas»'],
    a: 0, exp: 'Los triggers son eventos concretos y detectables: llega un correo, se añade un elemento a una lista, son las 9:00 del lunes.' },
  { q: 'Los tres tipos de flujo en la nube son…',
    o: ['Automatizado (evento), instantáneo (botón) y programado (reloj)', 'Rápido, lento y medio', 'Gratis, caro y carísimo', 'Fácil, difícil e imposible'],
    a: 0, exp: 'Automatizado: lo dispara un evento. Instantáneo: lo disparas tú con un botón. Programado: lo dispara el reloj (cada lunes a las 9).' },
  { q: 'Un flujo de aprobación sirve para…',
    o: ['Pedir el OK de una persona antes de que el flujo continúe', 'Aprobar el presupuesto anual de Microsoft', 'Saltarse la revisión humana', 'Darle likes a los correos'],
    a: 0, exp: 'El flujo se detiene y espera: la persona aprueba o rechaza desde Teams o Outlook, con un clic y comentario. La revisión humana, hecha proceso.' },
  { q: 'En un flujo de aprobación, si el aprobador rechaza…',
    o: ['El flujo avisa y no continúa con el envío', 'El flujo lo envía igualmente', 'Se borra todo el flujo', 'Se aprueba solo a los 5 minutos'],
    a: 0, exp: 'Rechazado = el flujo toma la rama de rechazo: avisa, registra el comentario y no ejecuta la acción final. Nada sale sin el OK.' },
  { q: 'Tu flujo nuevo no hace lo que esperabas. ¿Dónde miras?',
    o: ['En el historial de ejecuciones, paso a paso', 'En la papelera de reciclaje', 'En Google, a ver si alguien sabe', 'No se puede saber, es magia'],
    a: 0, exp: 'Cada ejecución queda registrada: qué paso corrió, con qué datos y cuál falló (en rojo). Probar y revisar el historial es parte de crear el flujo.' },
  { q: '¿Cuáles de estos conectores vienen incluidos con M365?',
    o: ['Outlook, SharePoint, Teams y Excel', 'Solo Outlook, el resto se paga', 'Ninguno, todo es premium', 'Los de la competencia'],
    a: 0, exp: 'Los conectores estándar (Outlook, SharePoint, Teams, Excel, OneDrive, Aprobaciones…) vienen incluidos. Con eso se hacen nuestros 3 primeros flujos.' },
  { q: 'Nuestro primer flujo del curso será…',
    o: ['Recordatorios de la lista «Acciones de reuniones» de SharePoint', 'Un robot que haga el café', 'Responder a inversores sin revisión', 'Un flujo que cree más flujos'],
    a: 0, exp: 'Cuando una acción esté cerca de vencer, aviso automático al responsable por Teams. Está en el plan del curso — y usa solo conectores incluidos.' },
  { q: '🔥 BONUS · La acción «Rellenar plantilla de Word» en un flujo…',
    o: ['Es un conector premium: necesita licencia aparte', 'Viene incluida con cualquier cuenta', 'No existe', 'Solo funciona los viernes'],
    a: 0, bonus: true,
    exp: 'La vieja conocida del quiz 2: conector premium (diamante). Es la pieza del futuro agente de contratos — ya está en la lista de la reunión con IT.' },
  { q: '🔥 BONUS · ¿Flujo o agente? La diferencia clave:',
    o: ['El flujo sigue pasos fijos; el agente razona con instrucciones y conocimiento', 'Son exactamente lo mismo', 'El flujo es más inteligente', 'El agente es más barato'],
    a: 0, bonus: true,
    exp: 'Flujo = determinista: mismo input, mismo resultado (ideal para guardar facturas, avisos). Agente = razona y redacta (ideal para resumir, responder, analizar). Los mejores procesos combinan ambos.' },
  { q: '🔥 BONUS · ¿Cómo convierte un flujo nuestra regla «nada sale a inversores sin revisión» en algo infalible?',
    o: ['Poniendo un paso de aprobación humana antes de la acción de envío', 'Enviando más despacio', 'Con un cartel en la oficina', 'Confiando en la buena memoria'],
    a: 0, bonus: true,
    exp: 'El paso de Aprobaciones bloquea el flujo hasta el OK de la persona — con registro de quién aprobó y cuándo. La regla de la casa deja de depender de acordarse.' },
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function dedupeBoard(rows) {
  const best = new Map();
  for (const r of rows) {
    const k = (r.nick || '').trim().toLowerCase();
    const prev = best.get(k);
    if (!prev || r.score > prev.score || (r.score === prev.score && r.ms < prev.ms)) best.set(k, r);
  }
  return Array.from(best.values()).sort((x, y) => y.score - x.score || x.ms - y.ms);
}

export default function QuizPowerAutomate() {
  const [screen, setScreen] = useState('intro');
  const [nick, setNick] = useState('');
  const [order, setOrder] = useState([]);
  const [qi, setQi] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [board, setBoard] = useState([]);
  const [boardNote, setBoardNote] = useState('');
  const [spectator, setSpectator] = useState(false);
  const startRef = useRef(0);
  const timerRef = useRef(null);

  async function fetchBoard() {
    try {
      const r = await fetch(`/api/quiz-scores?quiz=${QUIZ_ID}`);
      const j = await r.json();
      if (j.scores) { setBoard(dedupeBoard(j.scores)); setBoardNote(''); }
    } catch (e) { setBoardNote('No se pudo cargar el marcador.'); }
  }

  useEffect(() => { fetchBoard(); }, []);

  useEffect(() => {
    if (screen !== 'end') return;
    const id = setInterval(fetchBoard, 5000);
    return () => clearInterval(id);
  }, [screen]);

  useEffect(() => {
    if (screen !== 'quiz' || picked !== null) return;
    setTimeLeft(TIME);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current); setPicked(-1); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [screen, qi]);

  function start() {
    const n = nick.trim();
    if (!n) return;
    try { localStorage.setItem('quiz_nick', n); } catch (e) {}
    setOrder(QUESTIONS.map((item) => ({
      q: item.q, exp: item.exp, bonus: !!item.bonus,
      opts: shuffle(item.o.map((t, i) => ({ t, correct: i === item.a }))),
    })));
    setQi(0); setScore(0); setHits(0); setPicked(null);
    setSpectator(false);
    startRef.current = Date.now();
    setScreen('quiz');
  }

  useEffect(() => {
    try { const n = localStorage.getItem('quiz_nick'); if (n) setNick(n); } catch (e) {}
  }, []);

  function pick(i) {
    if (picked !== null) return;
    clearInterval(timerRef.current);
    setPicked(i);
    if (order[qi].opts[i].correct) {
      setScore((s) => s + (order[qi].bonus ? 150 + Math.round(timeLeft * 3) : 100 + Math.round(timeLeft * 2)));
      setHits((h) => h + 1);
    }
  }

  async function next() {
    if (qi + 1 < order.length) { setQi(qi + 1); setPicked(null); return; }
    const ms = Date.now() - startRef.current;
    setScreen('end');
    try {
      const r = await fetch('/api/quiz-scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quiz: QUIZ_ID, nick: nick.trim(), score, hits, ms }),
      });
      if (!r.ok) throw new Error('save failed');
      fetchBoard();
    } catch (e) { setBoardNote('⚠️ Tu puntuación NO se pudo guardar — apúntala y dilo en voz alta.'); }
  }

  const cur = order[qi];

  return (
    <div className="wrap">
      <Head><title>Quiz · Power Automate</title></Head>

      {screen === 'intro' && (
        <div className="card">
          <div className="big">⚡</div>
          <h1>Quiz · Power Automate ⚡</h1>
          <p className="sub">10 preguntas de Power Automate + 3 BONUS 🔥 · {TIME} segundos cada una · rápido da puntos extra y las bonus valen más</p>
          <input value={nick} onChange={(e) => setNick(e.target.value)} maxLength={30}
            placeholder="Tu nombre (o nombre de guerra)" onKeyDown={(e) => e.key === 'Enter' && start()} />
          <button className="go" onClick={start} disabled={!nick.trim()}>¡A jugar!</button>
          <button className="watch" onClick={() => { setSpectator(true); fetchBoard(); setScreen('end'); }}>Solo ver el marcador 👀</button>
          {board.length > 0 && (
            <p className="teaser">Ya han jugado {board.length}: {board.slice(0, 3).map((r, i) => `${MEDALS[i] || ''} ${r.nick} (${r.score})`).join(' · ')}</p>
          )}
        </div>
      )}

      {screen === 'quiz' && cur && (
        <div className="card">
          <div className="top">
            <span>Pregunta {qi + 1} / {order.length}</span>
            <span className={timeLeft <= 5 ? 'timer low' : 'timer'}>⏱ {timeLeft}s</span>
            <span>⭐ {score}</span>
          </div>
          <h2>{cur.q}</h2>
          <div className="opts">
            {cur.opts.map((o, i) => {
              let cls = 'opt';
              if (picked !== null) {
                if (o.correct) cls += ' right';
                else if (picked === i) cls += ' wrong';
                else cls += ' dim';
              }
              return <button key={i} className={cls} onClick={() => pick(i)}>{o.t}</button>;
            })}
          </div>
          {picked !== null && (
            <div className="exp">
              <p><b>{picked >= 0 && cur.opts[picked].correct ? '¡Eso es!' : picked === -1 ? '¡Tiempo!' : 'No era esa…'}</b> {cur.exp}</p>
              <button className="go" onClick={next}>{qi + 1 < order.length ? 'Siguiente →' : 'Ver marcador 🏆'}</button>
            </div>
          )}
        </div>
      )}

      {screen === 'end' && (
        <div className="card">
          <div className="big">🏆</div>
          <h1>{spectator ? 'Marcador en directo' : `${hits} de ${QUESTIONS.length} · ${score} puntos`}</h1>
          <p className="sub">Marcador en directo — se actualiza según va terminando la gente</p>
          <table>
            <thead><tr><th></th><th>Nombre</th><th>Puntos</th><th>Aciertos</th></tr></thead>
            <tbody>
              {board.map((r, i) => (
                <tr key={r.nick + i} className={r.nick.trim().toLowerCase() === nick.trim().toLowerCase() ? 'me' : ''}>
                  <td>{MEDALS[i] || i + 1}</td><td>{r.nick}</td><td>{r.score}</td><td>{r.hits}/{QUESTIONS.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {boardNote && <p className="note">{boardNote}</p>}
          {!spectator && <button className="go" onClick={start}>Jugar otra vez</button>}
        </div>
      )}

      <style jsx global>{`
        html, body { margin: 0; padding: 0; background: #141118; }
      `}</style>
      <style jsx>{`
        .wrap { min-height: 100vh; background: #141118; color: #f4f1ea; display: flex; align-items: center; justify-content: center; padding: 24px 16px; font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; }
        .card { width: 100%; max-width: 680px; background: #1e1926; border-radius: 20px; padding: 32px 28px; box-shadow: 0 8px 40px rgba(0,0,0,0.5); }
        h1 { font-size: 28px; margin: 8px 0; }
        h2 { font-size: 24px; line-height: 1.35; margin: 18px 0; }
        .big { font-size: 56px; }
        .sub { color: #b9b3c4; font-size: 16px; }
        .teaser { color: #b9b3c4; font-size: 14px; margin-top: 18px; }
        .note { color: #ffb4a2; font-size: 14px; }
        input { width: 100%; box-sizing: border-box; margin-top: 16px; padding: 14px 16px; border-radius: 12px; border: 1px solid #3a3346; background: #141118; color: #f4f1ea; font-size: 17px; }
        .go { margin-top: 16px; width: 100%; padding: 14px; border: none; border-radius: 12px; background: #ffd23f; color: #141118; font-size: 18px; font-weight: 700; cursor: pointer; }
        .go:disabled { opacity: 0.4; cursor: default; }
        .watch { margin-top: 10px; width: 100%; padding: 12px; border: 1px solid #3a3346; border-radius: 12px; background: transparent; color: #b9b3c4; font-size: 16px; cursor: pointer; }
        .top { display: flex; justify-content: space-between; color: #b9b3c4; font-size: 15px; font-weight: 600; }
        .timer.low { color: #ff6b6b; }
        .opts { display: flex; flex-direction: column; gap: 10px; }
        .opt { text-align: left; padding: 14px 16px; border-radius: 12px; border: 1px solid #3a3346; background: #262031; color: #f4f1ea; font-size: 16px; cursor: pointer; }
        .opt.right { background: #1f4d2e; border-color: #3dbb6a; }
        .opt.wrong { background: #55222a; border-color: #d35858; }
        .opt.dim { opacity: 0.45; }
        .exp { margin-top: 16px; background: #262031; border-radius: 12px; padding: 16px; font-size: 15px; line-height: 1.5; color: #d8d3e0; }
        table { width: 100%; margin-top: 18px; border-collapse: collapse; font-size: 16px; }
        th { text-align: left; color: #b9b3c4; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; padding: 6px 8px; }
        td { padding: 10px 8px; border-top: 1px solid #2c2537; }
        tr.me td { background: #2a2140; border-radius: 6px; font-weight: 700; }
      `}</style>
    </div>
  );
}
