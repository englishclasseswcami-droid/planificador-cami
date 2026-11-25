import { addDays } from "./dates";
import type { Format, Idea, Post, Status } from "./types";

type SeedPost = Post;
type SeedIdea = Idea;

const PLAN_START = "2026-11-30";

type PlanPiece = {
  pilar: string;
  gancho: string;
  descripcion: string;
  laminas?: string[];
  cta: string;
  notas: string;
};

const PLAN: PlanPiece[] = [
  {
    pilar: "Errores comunes y pronunciación",
    gancho:
      "Tres palabras de reunión con la fuerza en una sílaba que casi siempre se corre: record, present, conflict.",
    descripcion:
      "Video corto. Mostrá RECORD como sustantivo, con la fuerza en la primera sílaba, y re-CORD como verbo, con la fuerza en la segunda. Seguí con PRE-sent y pre-SENT. Cerrá con CON-flict, fuerza en la primera, que es la forma de la palabra cuando hablás de un conflicto. En cada una: decila, marcá la sílaba con un golpe en la mesa y dejá un segundo para que quien mira la repita.",
    cta: "Guardá este video y repetilo antes de tu próxima reunión.",
    notas: "Subtítulos en inglés con la sílaba fuerte en mayúscula.",
  },
  {
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Seis frases para pedir que te repitan un dato, con la reunión todavía en marcha.",
    descripcion:
      "Carrusel de una frase por lámina, en grande. Arriba, en chico, la situación. Fondo claro.",
    laminas: [
      "1. Portada: Pedir que te repitan",
      "2. No escuchaste un dato: Sorry, I missed that. Could you say it again?",
      "3. Querés el número otra vez: Could you repeat the figure, please?",
      "4. Fueron muy rápido: I want to make sure I got that. One more time?",
      "5. En una entrevista: Could you rephrase the question?",
      "6. Para practicar: Elegí una y usala en una reunión de esta semana.",
    ],
    cta: "Comentá cuál vas a usar primero.",
    notas: "Texto grande. Una frase por lámina.",
  },
  {
    pilar: "Bloqueo y confianza al hablar",
    gancho:
      "Se te vacía la cabeza cuando te preguntan. Estas tres frases te dejan un momento para ordenar la respuesta.",
    descripcion:
      "Decí las tres frases puente, despacio, con subtítulo: That's a good question. Let me think for a second. / I want to answer that clearly. Give me a moment. / Let me start with the main point. Después mostrá la pregunta What's the status of the project? y respondé con la tercera frase más una continuación corta: We're on time, and the draft goes out Thursday.",
    cta: "Anotá una frase puente y dejala al lado de la compu.",
    notas: "Sin música fuerte. Voz a volumen parejo.",
  },
  {
    pilar: "Situaciones reales de alumnos",
    gancho:
      "El cliente pregunta algo que no estaba en tus notas. Podés arrancar repitiendo la pregunta con tus palabras.",
    descripcion:
      "Situación, sin nombres ni empresas: una llamada, la pregunta se va de tema y aparece un silencio. Mostrá esta entrada: Let me make sure I understand. You're asking about whether we can deliver this by Friday. Después dejá la estructura vacía en pantalla: Let me make sure I understand. You're asking about ___.",
    cta: "Guardalo para la próxima llamada con un cliente.",
    notas: "Sin datos que identifiquen a una persona.",
  },
  {
    pilar: "Inglés en noticias actuales",
    gancho: "Cuatro formas de decir en voz alta una frase que leíste en una noticia de negocios.",
    descripcion:
      "Carrusel para leer en voz alta. Los ejemplos son neutros. El día que lo publiques, si querés, cambiá un ejemplo por una oración real de un titular de esa semana.",
    laminas: [
      "1. Portada: Leer una noticia en voz alta",
      "2. According to the company, sales rose in the last quarter.",
      "3. The firm said it would open two new offices.",
      "4. Un porcentaje se dice con percent: Sales rose 10 percent.",
      "5. Analysts expect costs to fall next year.",
      "6. Abrí un titular de hoy, copiá una de estas estructuras y decila una vez.",
    ],
    cta: "Si querés, dejá en comentarios el titular que leíste.",
    notas: "percent lleva la fuerza al final: per-CENT.",
  },
  {
    pilar: "Errores comunes y pronunciación",
    gancho: "Finished, opened y decided no cierran con el mismo sonido.",
    descripcion:
      "Mostrá tres oraciones de trabajo. We finished the report: finished termina en el sonido /t/. We opened the discussion: opened termina en /d/. We decided to wait: decided suma una sílaba, /ɪd/. En decided, marcá con los dedos que hay una sílaba de más.",
    cta: "Repetí las tres oraciones en voz alta antes de seguir.",
    notas: "Primer plano, luz de ventana, subtítulos.",
  },
  {
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Tell me about yourself se puede responder en cuatro datos, en menos de un minuto.",
    descripcion:
      "Mostrá cuatro líneas numeradas y decí un modelo genérico de alguien que trabaja en operaciones. Decí en voz alta que cada línea se reemplaza con datos propios. 1) I work in operations at a regional company. 2) I coordinate the weekly planning with the sales team. 3) Right now I'm organizing the handoff between two teams. 4) I'm interested in roles where that planning covers more than one country.",
    cta: "Armá tus cuatro líneas y decilas una vez en voz alta.",
    notas: "El ejemplo queda escrito en pantalla, como modelo para completar.",
  },
  {
    pilar: "Errores comunes y pronunciación",
    gancho: "Seis palabras de oficina que se parecen al español y se usan distinto.",
    descripcion:
      "Una palabra por lámina: la palabra, una oración corta en inglés y, en chico, el sentido con el que entra en una reunión.",
    laminas: [
      "1. Portada: Se parecen al español",
      "2. actual — The actual deadline is Friday. Sentido en la reunión: el dato real.",
      "3. embarrassed — I was embarrassed when I blanked. Sentido: vergüenza.",
      "4. sensible — That's a sensible plan. Sentido: razonable.",
      "5. compromise — We reached a compromise on the timeline. Sentido: un acuerdo intermedio.",
      "6. attend — I can't attend the call. Sentido: estar en la reunión.",
      "7. eventually — Eventually we agreed. Sentido: al final.",
    ],
    cta: "Elegí una y fijate cómo la venías usando.",
    notas: "La oración en inglés va grande.",
  },
  {
    pilar: "Bloqueo y confianza al hablar",
    gancho: "Antes de contestar, una pausa corta te deja armar la frase en inglés.",
    descripcion:
      "Grabalo sentada, como en una videollamada. Escuchás Can you walk us through the numbers? Tomás aire, marcás con los dedos uno y dos, y recién ahí hablás: Sure. I'll start with this month, then the comparison. La respuesta va a velocidad media.",
    cta: "En tu próxima reunión, usá esa pausa en la primera pregunta.",
    notas: "Fondo simple. Se ve la cara y una mano.",
  },
  {
    pilar: "Situaciones reales de alumnos",
    gancho: "Una diapositiva, una oración. Así se puede hablar de un cierre de proyecto con la frase corta.",
    descripcion:
      "Situación de una presentación interna. Mostrá dos diapositivas genéricas, armadas para el video, sin datos de una empresa real. En la primera: This slide shows the three delays in the project, and who owns each one. Silencio breve. En la segunda: This slide shows the next step for each delay. Invitá a escribir una oración por diapositiva en el material de cada quien.",
    cta: "Abrí una presentación tuya y escribí una oración por diapositiva.",
    notas: "21 de diciembre. Video corto, para dejar programado si hace falta.",
  },
  {
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Cinco frases para los últimos dos minutos de una reunión.",
    descripcion:
      "En las láminas 3 y 4 se ve que el cierre nombra a la persona y la acción. Texto negro sobre fondo claro.",
    laminas: [
      "1. Portada: Los últimos dos minutos",
      "2. Let me recap what we agreed.",
      "3. You are going to send the draft by Thursday.",
      "4. I will confirm the numbers tomorrow.",
      "5. Did I miss anything?",
      "6. Thanks, everyone. I'll send a short recap.",
    ],
    cta: "Copiá estas frases en una nota del celular.",
    notas: "Una frase por lámina.",
  },
  {
    pilar: "Errores comunes y pronunciación",
    gancho: "This y these, live y leave, sit y seat. La vocal cambia la palabra.",
    descripcion:
      "Tres pares, cada uno con una oración de trabajo. This report is ready. / These reports are ready. I live near the office. / I leave at six. Let's sit and review it. / Your seat is next to the screen. Sostené un poco más la vocal larga: these, leave, seat. Video de 20 a 30 segundos.",
    cta: "Grabate diciendo los tres pares y escuchate una vez.",
    notas: "25 de diciembre. Conviene dejarlo programado.",
  },
  {
    pilar: "Bloqueo y confianza al hablar",
    gancho: "Cuando hablan rápido, estas dos frases te devuelven un turno.",
    descripcion:
      "Decí las dos frases a velocidad media: I'd like to add something here. Before we move on, one point from my side. Después un ejemplo de ese point: The client asked for the file in PDF. Repetí la estructura: una frase para entrar y un punto concreto.",
    cta: "Dejá una de las dos frases en un papel, a la altura de la cámara.",
    notas: "Para las reuniones en las que el silencio tarda en aparecer.",
  },
  {
    pilar: "Inglés en noticias actuales",
    gancho: "Cómo decir un número en inglés: porcentajes, años y cifras grandes.",
    descripcion:
      "El día de la publicación podés cambiar el ejemplo de la lámina 2 por un dato real de esa semana. La estructura queda igual.",
    laminas: [
      "1. Portada: Números en voz alta",
      "2. 12% se dice twelve percent. Unemployment fell to twelve percent.",
      "3. 2026 se dice twenty twenty-six.",
      "4. 3.5 million se dice three point five million.",
      "5. Para comparar: up from last year. Down from last year.",
      "6. Elegí un número de una noticia de esta semana y decilo tres veces.",
    ],
    cta: "Elegí un número y decilo tres veces en voz alta.",
    notas: "Percent, con la fuerza al final.",
  },
  {
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Te preguntan por un punto fuerte. Respondé con un ejemplo chico, de una semana de trabajo.",
    descripcion:
      "Mostrá la estructura: el punto, un ejemplo, qué hiciste. Modelo para reemplazar con un caso propio: I'm careful with the details that change a decision. Last month I checked the dates in a proposal and found two that didn't match, so we corrected them before the client meeting. Decí en cámara que el ejemplo se cambia por uno propio, reciente y verificable.",
    cta: "Escribí un ejemplo tuyo en tres líneas y decilo una vez.",
    notas: "1 de enero. Dejalo programado. El ejemplo del video es un modelo.",
  },
  {
    pilar: "Situaciones reales de alumnos",
    gancho: "El lunes, tu jefe te pide el estado del proyecto. Podés ordenarlo en tres oraciones.",
    descripcion:
      "Situación de un uno a uno corto. Estructura: dónde está, qué falta, qué necesitás. Modelo: The draft is ready. We're missing the legal review. I need a decision on the date for that review. Después mostrá los huecos: ___ is ready. We're missing ___. I need ___.",
    cta: "Completá las tres líneas con tu proyecto de esta semana.",
    notas: "Texto en pantalla con las tres oraciones. Vertical.",
  },
  {
    pilar: "Errores comunes y pronunciación",
    gancho: "Ocho palabras de oficina, con la sílaba fuerte escrita en mayúscula.",
    descripcion: "Una palabra por lámina. Abajo, una oración corta de trabajo.",
    laminas: [
      "1. Portada: La sílaba fuerte",
      "2. COM-fort-able. This chair is comfortable.",
      "3. de-VEL-op-ment. The development is on track.",
      "4. a-VAIL-a-ble. I'm available on Thursday.",
      "5. IN-ter-est-ing. That's an interesting point.",
      "6. CAL-en-dar. Let's check the calendar.",
      "7. ho-TEL. The client is at the hotel.",
      "8. a-NAL-y-sis. The analysis is in the file.",
      "9. de-CI-sion. We need a decision today.",
    ],
    cta: "Elegí tres que uses esta semana y decilas con la sílaba marcada.",
    notas: "comfortable se escucha en tres golpes: COM-fter-bul.",
  },
  {
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Cuando no estás de acuerdo, alcanza una frase y un motivo concreto.",
    descripcion:
      "Dos modelos, dichos con calma y con el volumen parejo. I see it differently. The client asked for a shorter version. I'm not sure that works, because the team is already at capacity this week. En cada uno, primero la frase y después el motivo. Dejá un segundo entre las dos partes.",
    cta: "Practicá una de las dos con un motivo real de tu trabajo, en voz baja.",
    notas: "Tono de reunión. Volumen parejo de punta a punta.",
  },
];

const PAST_DATES: { date: string; format: Format }[] = [
  { date: "2026-11-16", format: "video" },
  { date: "2026-11-16", format: "carrusel" },
  { date: "2026-11-17", format: "video" },
  { date: "2026-11-18", format: "video" },
  { date: "2026-11-18", format: "carrusel" },
  { date: "2026-11-18", format: "video" },
  { date: "2026-11-19", format: "carrusel" },
  { date: "2026-11-23", format: "video" },
];

type IdeaPiece = {
  format: Format;
  pilar: string;
  gancho: string;
  descripcion: string;
  laminas?: string[];
  cta: string;
  notas?: string;
};

const IDEAS: IdeaPiece[] = [
  {
    format: "video",
    pilar: "Errores comunes y pronunciación",
    gancho: "El aire de have y how, y la ausencia de ese aire en who.",
    descripcion:
      "Tres oraciones: I have the file. How does this look? Who is leading the call? Marcá con la mano el aire en have y how, y la boca quieta en who.",
    cta: "Repetí las tres antes de la próxima llamada.",
    notas: "Primer plano de la boca.",
  },
  {
    format: "carrusel",
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Todavía no tenés el dato. Tres formas de decir que lo vas a confirmar.",
    descripcion: "Una frase por lámina, lista para copiar en una nota.",
    laminas: [
      "1. Portada: Todavía no tengo el número",
      "2. Let me check and get back to you.",
      "3. I'll confirm this after the standup.",
      "4. I don't have that number yet. I'll send it today.",
    ],
    cta: "Dejá una de estas en los atajos del teclado.",
  },
  {
    format: "video",
    pilar: "Bloqueo y confianza al hablar",
    gancho: "Se te fue la frase en cámara. Volvé a entrar con una línea corta.",
    descripcion:
      "Mostrá la frase Let me say that again, more clearly. Decila, parás, y repetís la oración de trabajo a velocidad media: The report is ready for review.",
    cta: "Practícala una vez en voz alta.",
  },
  {
    format: "carrusel",
    pilar: "Situaciones reales de alumnos",
    gancho: "Te piden que recorras tu experiencia en orden. Cinco líneas, de la más vieja a la de ahora.",
    descripcion:
      "Modelo genérico, para completar con datos propios. Cada lámina es un momento de una carrera en operaciones, en una sola oración.",
    laminas: [
      "1. Portada: En orden, de atrás hacia hoy",
      "2. I started in customer support.",
      "3. Then I moved to the operations team.",
      "4. For two years I coordinated the weekly planning.",
      "5. Last year I took the handoff between two teams.",
      "6. Right now I prepare the Monday status.",
    ],
    cta: "Reemplazá cada línea con un dato tuyo y leelas en voz alta.",
  },
  {
    format: "video",
    pilar: "Inglés en noticias actuales",
    gancho: "CEO, KPI, ROI y ASAP: cuáles se deletrean cuando las leés en una nota.",
    descripcion:
      "Deletreá CEO, KPI y ROI letra por letra. ASAP podés deletrearla o decirla como palabra; elegí una forma y mantenela. Una oración neutra con cada una: The CEO commented on the quarter. The KPI moved this month. The ROI is in the appendix. We need this ASAP.",
    cta: "Elegí una sigla que uses en el trabajo y decila tres veces.",
  },
  {
    format: "video",
    pilar: "Errores comunes y pronunciación",
    gancho: "asked, called y updated: la terminación -ed se escucha distinto en cada una.",
    descripcion:
      "asked cierra en /t/: I asked for the file. called cierra en /d/: I called the client. updated suma una sílaba: I updated the sheet. Tres oraciones de mail, con subtítulo.",
    cta: "Mandá un mail corto hoy y fijate cuál de las tres usaste.",
  },
  {
    format: "carrusel",
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Cómo presentar a alguien al empezar la reunión, en una sola oración.",
    descripcion: "Tres modelos según el rol. Los nombres son de ejemplo.",
    laminas: [
      "1. Portada: Presentar a alguien",
      "2. This is Ana. She leads the design team.",
      "3. This is Luis. He is joining us from finance.",
      "4. This is Sol. She has the latest numbers.",
    ],
    cta: "Prepará una oración para la próxima persona que entre a tu reunión.",
  },
  {
    format: "video",
    pilar: "Bloqueo y confianza al hablar",
    gancho: "No entendiste una palabra. Preguntá por esa palabra.",
    descripcion:
      "Mostrá la frase What does handoff mean here? Después el hueco: What does ___ mean here? Un ejemplo de respuesta corta que puede dar la otra persona, y seguís la reunión.",
    cta: "Anotá la frase con el hueco en un papel.",
  },
  {
    format: "carrusel",
    pilar: "Situaciones reales de alumnos",
    gancho: "El cliente cambia el pedido a mitad de la llamada. Una frase para repetir lo nuevo.",
    descripcion: "Situación genérica, sin empresa ni nombre. La frase confirma el cambio antes de seguir.",
    laminas: [
      "1. Portada: El pedido cambió en la llamada",
      "2. So, instead of a PDF, you want a link. Is that right?",
      "3. Let me repeat the new date: Thursday at 10.",
      "4. I'll send a short note after this call with what changed.",
    ],
    cta: "Guardá la lámina 2 para la próxima llamada.",
  },
  {
    format: "video",
    pilar: "Inglés en noticias actuales",
    gancho: "Cinco palabras que se repiten cuando una nota habla de empleo.",
    descripcion:
      "hire, lay off, wage, remote, on-site. Una oración neutra con cada una, para leer en voz alta: The company will hire twenty people. The plant will lay off one team. The wage went up in January. The role is remote. Two days are on-site.",
    cta: "Leé las cinco oraciones seguidas, una sola vez.",
    notas: "El día de la grabación podés sumar una oración de una nota de esa semana.",
  },
  {
    format: "carrusel",
    pilar: "Errores comunes y pronunciación",
    gancho: "say, tell, speak y talk en cuatro frases de trabajo.",
    descripcion: "Cada verbo entra en un lugar distinto. Una lámina, una oración.",
    laminas: [
      "1. Portada: say, tell, speak, talk",
      "2. say — Let me say the main point.",
      "3. tell — I'll tell the client today.",
      "4. speak — She will speak at the meeting.",
      "5. talk — Let's talk through the plan.",
    ],
    cta: "Elegí la frase que más se parece a tu próxima reunión.",
  },
  {
    format: "video",
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Hay mucha gente en la llamada. Pedí la palabra con una frase corta.",
    descripcion:
      "Dos opciones, dichas una vez cada una: Can I jump in for a second? I'd like to answer that. Después un punto concreto de ejemplo: The file is already in the folder.",
    cta: "Dejá una de las dos escrita al lado de la cámara.",
  },
  {
    format: "video",
    pilar: "Bloqueo y confianza al hablar",
    gancho: "Veinte segundos para entrar a una sala: nombre, rol, para qué estás hoy.",
    descripcion:
      "Mostrá la estructura en tres partes, con huecos para completar: I'm ___. I ___. Today I'm here to ___. Un ejemplo genérico, dicho despacio: I'm Mateo. I coordinate the weekly planning. Today I'm here to walk through the status. Aclará que el nombre y el rol se cambian por los de quien habla.",
    cta: "Grabate las tres partes con tus datos y escuchá si llegás a los veinte segundos.",
    notas: "El ejemplo usa un nombre genérico, Mateo, como modelo.",
  },
  {
    format: "carrusel",
    pilar: "Situaciones reales de alumnos",
    gancho: "Te piden un comentario sobre el trabajo de un compañero. Tres frases sobre un entregable.",
    descripcion: "Comentarios concretos, sobre un archivo, con un detalle que se puede verificar.",
    laminas: [
      "1. Portada: Un comentario concreto",
      "2. The summary is clear. The date on page two is from last month.",
      "3. I followed the steps. Step three needs the new figure.",
      "4. The opening is easy to say out loud. The last line is very long.",
    ],
    cta: "Escribí un comentario así sobre algo que hayas leído esta semana.",
  },
  {
    format: "video",
    pilar: "Inglés en noticias actuales",
    gancho: "Leé un párrafo corto en voz alta y marcá dónde tomás aire.",
    descripcion:
      "Elegí el día de la grabación un párrafo real de una nota de economía o de clima, de unas 40 palabras. En el video, leelo una vez seguido y una vez con una pausa marcada cada dos líneas. Mostrá el texto en pantalla.",
    cta: "Hacé la segunda lectura, la de las pausas, una vez más después de ver el video.",
    notas: "El párrafo se elige el día de grabación. Tiene que ser una nota real.",
  },
  {
    format: "carrusel",
    pilar: "Errores comunes y pronunciación",
    gancho: "since, for y ago cuando contás hace cuánto hacés algo.",
    descripcion: "Tres estructuras para una entrevista o una reunión de presentación.",
    laminas: [
      "1. Portada: since, for, ago",
      "2. since March — I've been in this role since March.",
      "3. for two years — I've worked with this client for two years.",
      "4. three days ago — We sent the file three days ago.",
    ],
    cta: "Completá las tres con datos de tu trabajo y decilas.",
  },
  {
    format: "video",
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Proponé el siguiente paso con el día incluido.",
    descripcion:
      "Una frase modelo: I suggest we send the summary today and review it on Thursday. Después la estructura: I suggest we ___ today and ___ on ___. Completala con un ejemplo de un informe.",
    cta: "Dejá la frase lista para tu próxima reunión de seguimiento.",
  },
  {
    format: "video",
    pilar: "Bloqueo y confianza al hablar",
    gancho: "La oración se te apaga al final. Practica decirla con la misma voz de punta a punta.",
    descripcion:
      "Elegí una oración de reunión: I'll send the recap after lunch. Decila tres veces. En la tercera, el volumen del final queda igual al del principio. Mostrá una mano quieta a la altura del pecho como referencia.",
    cta: "Hacé las tres repeticiones en voz alta.",
  },
  {
    format: "carrusel",
    pilar: "Situaciones reales de alumnos",
    gancho: "Una presentación de tres minutos: apertura, un ejemplo, un pedido.",
    descripcion: "Textos modelo para cada parte. La situación es una actualización interna de un proyecto.",
    laminas: [
      "1. Portada: Tres minutos",
      "2. Apertura: Today I want to show where the project is.",
      "3. Ejemplo: On Tuesday the client asked for the file in PDF.",
      "4. Pedido: I need a decision on the review date.",
      "5. Cierre: I'll send these three lines after the meeting.",
    ],
    cta: "Completá las tres partes con tu proyecto y decilas con un timer de tres minutos.",
  },
  {
    format: "video",
    pilar: "Frases para reuniones y entrevistas",
    gancho: "Te preguntan si tenés preguntas. Llevá tres, sobre el equipo, la semana y las prioridades.",
    descripcion:
      "Tres preguntas concretas: What does a typical week look like for this team? How does the team decide what goes first? Who would I work with in the first month? Decilas una por una, con una pausa entre cada una.",
    cta: "Anotá las tres en el celular antes de una entrevista.",
    notas: "Son preguntas para llevar, no un guion cerrado.",
  },
];

function stamp(id: string, index: number, dateForClock: string) {
  const createdAt = new Date(Date.parse(`${dateForClock}T15:00:00.000Z`) + index * 1000).toISOString();
  return { id, createdAt, updatedAt: createdAt };
}

export function buildSeedPosts(): SeedPost[] {
  const planned: SeedPost[] = PLAN.map((piece, index) => {
    const week = Math.floor(index / 3);
    const slot = index % 3;
    const monday = addDays(PLAN_START, week * 7);
    const date = addDays(monday, slot === 0 ? 0 : slot === 1 ? 2 : 4);
    const format: Format = slot === 1 ? "carrusel" : "video";
    return {
      ...stamp(`seed-plan-${String(index + 1).padStart(2, "0")}`, index, date),
      date,
      format,
      pilar: piece.pilar,
      gancho: piece.gancho,
      descripcion: piece.descripcion,
      laminas: (piece.laminas ?? []).join("\n"),
      cta: piece.cta,
      notas: piece.notas,
      status: "idea" satisfies Status,
    };
  });

  const past: SeedPost[] = PAST_DATES.map((item, index) => ({
    ...stamp(`seed-past-${String(index + 1).padStart(2, "0")}`, index, item.date),
    date: item.date,
    format: item.format,
    pilar: "Completar",
    gancho: "Completar",
    descripcion: "Completar",
    laminas: "",
    cta: "",
    notas: "",
    status: "publicado_ambas" satisfies Status,
  }));

  return [...past, ...planned];
}

export function buildSeedIdeas(): SeedIdea[] {
  const base = Date.parse("2026-11-20T15:00:00.000Z");
  return IDEAS.map((idea, index) => {
    const createdAt = new Date(base + (IDEAS.length - index) * 1000).toISOString();
    return {
      id: `seed-idea-${String(index + 1).padStart(2, "0")}`,
      format: idea.format,
      pilar: idea.pilar,
      gancho: idea.gancho,
      descripcion: idea.descripcion,
      laminas: (idea.laminas ?? []).join("\n"),
      cta: idea.cta,
      notas: idea.notas ?? "",
      createdAt,
      updatedAt: createdAt,
    };
  });
}

export const PLAN_START_DATE = PLAN_START;
