import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';

const QUIZ_ID = 'final';
const TIME = 20;
const MEDALS = ['🥇', '🥈', '🥉'];

const TOTAL = 14; // 13 preguntas + la final de ordenar

const ORDER_STEPS = [
  'Documentar el proceso paso a paso (inputs y outputs)',
  'Cronometrar la línea base: cuánto tarda hoy',
  'Decidir la herramienta: ¿flujo, agente o combinación?',
  'Escribir las instrucciones a partir de tu perfil',
  'Conectar el conocimiento: las carpetas de SharePoint',
  'Añadir la aprobación humana donde haya envío externo',
  'Pasar las 3 pruebas de aceptación',
  'Corregir instrucciones y repetir las pruebas que fallen',
  'Ponerlo en producción con el equipo',
  'Medir el ahorro contra la línea base y presentarlo',
];

const QUESTIONS = [
  { q: 'Para crear un agente, los pasos son…',
    o: ['M365 Copilot → Agentes → Crear: pegar instrucciones (tu perfil) y añadir conocimiento (carpetas SharePoint)', 'Mandar un correo a Microsoft pidiéndolo', 'Instalar un programa aparte', 'Solo puede hacerlo el equipo de IT'],
    a: 0, exp: 'Lo hicisteis dos veces: instrucciones = Partes A y C del perfil; conocimiento = las carpetas del punto 6. Y antes de usarlo: las 3 pruebas de aceptación.' },
  { q: 'La regla de oro de los datos, desde el día 1:',
    o: ['Datos de clientes e inversores solo en el entorno corporativo', 'Cualquier app vale si es rápida', 'Se pueden pegar en cuentas personales si borras el chat', 'Solo importa con importes grandes'],
    a: 0, exp: 'El escudo / el tenant de Armatura: los datos no salen ni entrenan modelos. En cuentas personales gratuitas, jamás.' },
  { q: 'Para que Copilot trabaje sobre un archivo concreto en Word u Outlook…',
    o: ['Escribes "/" en el panel y eliges el archivo de la lista', 'Copias y pegas todo el contenido', 'Le describes el archivo de memoria', 'Imposible, solo lee lo que escribas'],
    a: 0, exp: 'La referencia con "/" del reto 2: Copilot trabaja sobre ESE archivo de SharePoint/OneDrive, sin pegar nada. La mecánica que separa el uso básico del avanzado.' },
  { q: 'Tu «perfil para Copilot» sirve para…',
    o: ['Darle tu contexto una vez: personalización de tus chats e instrucciones de tu agente', 'Presumir de currículum', 'Nada, era por rellenar un Word', 'Que Microsoft te conozca mejor'],
    a: 0, exp: 'El documento más rentable del curso: quién eres + cómo quieres las respuestas + tus límites — hoy es configuración de Copilot y el ADN de tu agente de área.' },
  { q: 'Las tres piezas de un agente bien hecho:',
    o: ['Instrucciones, conocimiento y límites', 'Nombre, icono y suerte', 'Licencia, logo y fe', 'Velocidad, emojis y café'],
    a: 0, exp: 'Qué debe hacer, con qué datos y qué hacer cuando no sabe. Si falta una, es un chat con otro nombre.' },
  { q: 'Le preguntas a tu agente por un dato que NO está en su conocimiento. Un buen agente…',
    o: ['Dice que no lo tiene — nunca inventa', 'Responde con lo más parecido sin avisar', 'Se inventa una cifra razonable', 'Te cambia de tema'],
    a: 0, exp: 'La prueba del Edificio Estrella — ahora con datos reales de inversores, más importante que nunca. Si inventa, suspende.' },
  { q: 'Las tres piezas de un flujo de Power Automate:',
    o: ['Desencadenador, condiciones y acciones', 'Excel, Word y PowerPoint', 'Botón, enchufe y cable', 'Principio, nudo y desenlace'],
    a: 0, exp: 'El timbre (trigger), mirar quién es (condición), abrir o no (acción). Automatizado, instantáneo o programado según qué lo dispara.' },
  { q: 'Un flujo de aprobación…',
    o: ['Se detiene y espera el OK de una persona antes de continuar', 'Aprueba él solo si tarda mucho', 'Es un trámite de Microsoft', 'Solo funciona con jefes'],
    a: 0, exp: 'La regla «nada sale a inversores sin revisión» convertida en un paso del proceso — con registro de quién aprobó y cuándo.' },
  { q: 'En un análisis multipaso de Excel (como el del Rent Roll), el último paso es siempre…',
    o: ['Verificar la cifra clave a mano contra la fuente antes de usarla', 'Copiarla directamente al informe', 'Preguntarle a Copilot si está seguro', 'No hay último paso, la IA no falla'],
    a: 0, exp: 'El reto 1 en una frase: encadenar peticiones funciona, pero la cifra final se comprueba con tu propia fórmula. La verificación no se automatiza — se hace.' },
  { q: 'Antes de automatizar un proceso, hay que…',
    o: ['Documentarlo paso a paso y medir cuánto tarda hoy', 'Automatizarlo y ya veremos', 'Comprar más licencias', 'Preguntar a la IA si le apetece'],
    a: 0, exp: 'Solo se automatiza lo documentado — y sin línea base medida no hay ahorro que presentar en las demos de enero.' },
  { q: '🔥 BONUS · Guardar facturas en su carpeta vs redactar el acta desde la transcripción:',
    o: ['Flujo para lo primero (pasos fijos), agente/Copilot para lo segundo (razona y redacta)', 'Agente para todo, es más listo', 'Flujo para todo, es más barato', 'Las dos cosas a mano, por seguridad'],
    a: 0, bonus: true,
    exp: 'La pregunta de diseño clave: determinista → flujo; razonar y redactar → agente. Los mejores procesos combinan ambos — un flujo que llama a la IA y termina en aprobación humana.' },
  { q: '🔥 BONUS · El conector premium que nos persigue desde el quiz 2:',
    o: ['«Rellenar plantilla de Word» — icono de diamante, licencia aparte', 'El de Outlook', 'El de Teams', 'El de la impresora'],
    a: 0, bonus: true,
    exp: 'Tercera aparición y las que le quedan: es la pieza del agente de contratos de mandato, pendiente con el equipo de IT. Diamante = premium.' },
  { q: '🔥 BONUS · La escalera completa del trimestre, en orden:',
    o: ['Prompts → perfiles → agentes ficticios → flujos → Copilot con licencia → pilotos en producción', 'Licencias → quejas → vacaciones', 'Agentes → prompts → perfiles → siesta', 'Excel → Excel → más Excel'],
    a: 0, bonus: true,
    exp: 'Siete semanas: cada pieza era la base de la siguiente. En enero: el piloto de cada área en producción, con su métrica. De cero a agentes con datos reales.' },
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

export default function QuizFinal() {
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
  const [seq, setSeq] = useState([]);
  const [orderDone, setOrderDone] = useState(false);
  const [orderCorrect, setOrderCorrect] = useState(0);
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
    if (order[qi] && order[qi].orderQ) return;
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
    const base = QUESTIONS.map((item) => ({
      q: item.q, exp: item.exp, bonus: !!item.bonus,
      opts: shuffle(item.o.map((t, i) => ({ t, correct: i === item.a }))),
    }));
    base.push({ orderQ: true, q: 'EL GRAN FINAL 🏆 · Ordena los 10 pasos para llevar un proceso de papel a producción (toca en orden; vale 30 pts por paso bien colocado)', steps: shuffle(ORDER_STEPS.map((t, i) => ({ t, c: i }))) });
    setOrder(base);
    setSeq([]); setOrderDone(false); setOrderCorrect(0);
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

  function finishOrder() {
    const cur0 = order[qi];
    const correct = seq.filter((stepIdx, pos) => cur0.steps[stepIdx].c === pos).length;
    setOrderCorrect(correct);
    setScore((sc) => sc + correct * 30);
    if (correct >= 8) setHits((h) => h + 1);
    setOrderDone(true);
  }

  const cur = order[qi];

  return (
    <div className="wrap">
      <Head><title>Quiz final · Formación en IA</title></Head>

      {screen === 'intro' && (
        <div className="card">
          <div className="big">🎓</div>
          <h1>El Quiz Final 🏆</h1>
          <p className="sub">10 preguntas de TODO el trimestre + 3 BONUS 🔥 + el GRAN FINAL de ordenar los 10 pasos (300 pts) · el último del año · {TIME} segundos cada una · rápido da puntos extra y las bonus valen más</p>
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
            <span className={timeLeft <= 5 ? 'timer low' : 'timer'}>{cur.orderQ ? 'Sin tiempo ∞' : '⏱ ' + timeLeft + 's'}</span>
            <span>⭐ {score}</span>
          </div>
          <h2>{cur.q}</h2>
          {cur.orderQ ? (
          <div className="opts">
            {cur.steps.map((st, i) => {
              const pos = seq.indexOf(i);
              let cls = 'opt';
              if (orderDone) cls += (pos >= 0 && cur.steps[i].c === pos) ? ' right' : ' wrong';
              else if (pos >= 0) cls += ' sel';
              return (
                <button key={i} className={cls} onClick={() => { if (orderDone) return; setSeq(pos >= 0 ? seq.filter(x => x !== i) : [...seq, i]); }}>
                  <b>{pos >= 0 ? (pos + 1) + 'º · ' : ''}</b>{st.t}
                </button>
              );
            })}
            {!orderDone && <button className="go" disabled={seq.length !== cur.steps.length} onClick={finishOrder}>Corregir ✔</button>}
            {orderDone && (
              <div className="exp">
                <p><b>{orderCorrect} de 10 en su sitio · +{orderCorrect * 30} puntos.</b> Orden correcto: {cur.steps.slice().sort((a, b) => a.c - b.c).map((x, j) => (j + 1) + '. ' + x.t).join(' · ')}</p>
                <button className="go" onClick={next}>Ver marcador 🏆</button>
              </div>
            )}
          </div>
          ) : (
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
          )}
          {!cur.orderQ && picked !== null && (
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
          <h1>{spectator ? 'Marcador en directo' : `${hits} de ${TOTAL} · ${score} puntos`}</h1>
          <p className="sub">Marcador en directo — se actualiza según va terminando la gente</p>
          <table>
            <thead><tr><th></th><th>Nombre</th><th>Puntos</th><th>Aciertos</th></tr></thead>
            <tbody>
              {board.map((r, i) => (
                <tr key={r.nick + i} className={r.nick.trim().toLowerCase() === nick.trim().toLowerCase() ? 'me' : ''}>
                  <td>{MEDALS[i] || i + 1}</td><td>{r.nick}</td><td>{r.score}</td><td>{r.hits}/{TOTAL}</td>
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
        .opt.sel { border-color: #8f6df8; background: #2a2140; }
        .exp { margin-top: 16px; background: #262031; border-radius: 12px; padding: 16px; font-size: 15px; line-height: 1.5; color: #d8d3e0; }
        table { width: 100%; margin-top: 18px; border-collapse: collapse; font-size: 16px; }
        th { text-align: left; color: #b9b3c4; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; padding: 6px 8px; }
        td { padding: 10px 8px; border-top: 1px solid #2c2537; }
        tr.me td { background: #2a2140; border-radius: 6px; font-weight: 700; }
      `}</style>
    </div>
  );
}
