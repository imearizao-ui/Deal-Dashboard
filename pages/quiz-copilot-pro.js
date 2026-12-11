import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';

const QUIZ_ID = 'copilot-pro';
const TIME = 20;
const MEDALS = ['🥇', '🥈', '🥉'];

const QUESTIONS = [
  { q: 'Con la licencia de M365 Copilot, Copilot aparece…',
    o: ['Dentro de Word, Excel, Outlook y Teams, con acceso a tus archivos', 'Solo en el chat con escudo, como antes', 'Únicamente en el móvil', 'En la impresora de la oficina'],
    a: 0, exp: 'Ese es el cambio: deja de ser solo el chat y vive dentro de cada app, leyendo tus archivos y correos — siempre respetando tus permisos.' },
  { q: 'Lo primero que haces al estrenar la licencia es…',
    o: ['Pegar tu perfil en Configuración → Personalización', 'Pedirle un chiste', 'Desactivarlo por si acaso', 'Cambiar el fondo de pantalla'],
    a: 0, exp: 'El perfil que llevamos semanas puliendo deja de ser un Word: quién eres + Parte C van a Personalización y aplican a todas tus conversaciones.' },
  { q: 'El Recap de Teams te da…',
    o: ['Resumen, temas y acciones de la reunión, automáticos', 'Un vídeo con filtros divertidos', 'Solo la lista de asistentes', 'Nada si no pagas aparte'],
    a: 0, exp: 'Con la transcripción activada, la pestaña Resumen genera el acta sola: temas, menciones y acciones por persona. Adiós al proceso manual del 27 de noviembre.' },
  { q: 'Para que el Recap funcione, en cada reunión hay que…',
    o: ['Iniciar la transcripción al empezar', 'Hablar más alto', 'Tomar notas a mano igualmente', 'Grabar con el móvil'],
    a: 0, exp: 'Sin transcripción no hay texto del que resumir. Desde hoy: Grabar y transcribir → Iniciar transcripción, en todas las reuniones.' },
  { q: 'Agent Builder, ahora con licencia, puede…',
    o: ['Usar carpetas de SharePoint como conocimiento, sincronizado y con permisos', 'Solo leer archivos subidos a mano, como antes', 'Comprar cosas por ti', 'Funcionar sin instrucciones'],
    a: 0, exp: 'La limitación del quiz 3 desaparece: el agente lee la carpeta viva de SharePoint — si el archivo cambia, el agente lo ve, y cada uno solo ve lo que sus permisos permiten.' },
  { q: 'La mejor fuente de conocimiento para tu agente de área es…',
    o: ['Las carpetas del punto 6 de tu perfil (dónde vive mi información)', 'Toda la Wikipedia', 'Un pantallazo de tu escritorio', 'Lo que recuerdes de memoria'],
    a: 0, exp: 'Por eso pedíamos rutas exactas y no "en el SharePoint a secas": cada ruta del punto 6 es ahora una fuente conectable al agente.' },
  { q: '¿Qué partes del perfil se convierten en las instrucciones de tu agente?',
    o: ['Parte A (quién soy y qué hago) + Parte C (formato y límites)', 'Solo el nombre', 'La tabla de tareas repetitivas y nada más', 'Ninguna: el agente se configura solo'],
    a: 0, exp: 'El puesto, las fuentes, el formato de salida y los límites — el agente es tu perfil hecho asistente. El perfil vivo = agente vivo.' },
  { q: 'Para automatizar un proceso, lo primero es…',
    o: ['Tenerlo documentado paso a paso, con inputs y outputs', 'Pedir más licencias', 'Automatizarlo y ya veremos', 'Esperar a enero'],
    a: 0, exp: 'La regla del curso: solo se automatiza lo documentado. "Mis procesos paso a paso" y el punto 5 del perfil son el backlog de automatización.' },
  { q: 'Guardar las facturas que llegan por correo en la carpeta del proveedor: ¿flujo o agente?',
    o: ['Flujo: pasos fijos, mismo input mismo resultado', 'Agente: necesita razonar mucho', 'Ninguno, mejor a mano', 'Los dos a la vez siempre'],
    a: 0, exp: 'Tarea determinista = flujo de Power Automate. El agente es para lo que requiere razonar y redactar (resumir, responder, analizar).' },
  { q: 'Antes de poner una automatización que toca inversores en producción…',
    o: ['Pruebas de aceptación + paso de aprobación humana en el circuito', 'Se lanza y se reza', 'Basta con que funcione una vez', 'Se le pregunta a la IA si está segura'],
    a: 0, exp: 'La regla de la casa no cambia con la licencia: las 3 pruebas de siempre y el paso de Aprobaciones antes de cualquier envío externo.' },
  { q: '🔥 BONUS · Copilot en Excel sobre la copia del Rent Roll ahora puede…',
    o: ['Analizarlo directamente, sin pegar nada: columnas, resaltados y gráficos', 'Solo cambiar colores', 'Enviárselo a los inversores él solo', 'Nada sin conexión a internet de pago'],
    a: 0, bonus: true,
    exp: 'Con la licencia, Copilot vive dentro de Excel y trabaja sobre el archivo abierto (formato de tabla primero, como siempre). Lo que en noviembre era copiar y pegar, ahora es directo.' },
  { q: '🔥 BONUS · ¿Por qué empezamos a automatizar por el área de administración?',
    o: ['Procesos mejor documentados + más horas repetitivas = mayor retorno', 'Porque es la más fácil de todas', 'Por orden alfabético', 'Porque lo dice Microsoft'],
    a: 0, bonus: true,
    exp: 'El criterio es siempre documentación × horas: tesorería y conciliación suman ~13 h/mes perfectamente documentadas paso a paso. Se empieza donde el retorno es mayor y el riesgo menor.' },
  { q: '🔥 BONUS · La relación entre tu perfil y tu agente de área es…',
    o: ['El perfil son las instrucciones del agente: si el perfil mejora, el agente mejora', 'Ninguna, son cosas separadas', 'El agente borra el perfil al crearse', 'El perfil solo sirve para el quiz'],
    a: 0, bonus: true,
    exp: 'Todo conecta: perfil → personalización + instrucciones del agente; punto 6 → conocimiento; punto 5 → backlog de flujos; límites → reglas del agente. Por eso se actualiza cada semana.' },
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

export default function QuizCopilotPro() {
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
      <Head><title>Quiz · Copilot con licencia</title></Head>

      {screen === 'intro' && (
        <div className="card">
          <div className="big">🚀</div>
          <h1>Quiz · Copilot con licencia 🚀</h1>
          <p className="sub">10 preguntas de Copilot con licencia + 3 BONUS 🔥 · {TIME} segundos cada una · rápido da puntos extra y las bonus valen más</p>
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
