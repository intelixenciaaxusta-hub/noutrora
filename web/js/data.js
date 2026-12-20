// Datos de las 9 Secciones (Rotuladores), Diagramas Visuales, Profundización Total y Glosario Hipertextual
// Regla de diseño (AGENTS.md / DESIGN.md): Cero colores, tamaños o radios literales aquí; todo usa clases semánticas CSS (:root).
// Sintaxis hipertextual: [[id-destino|texto clicable]]

const GLOSSARY = {
  "funciones-ejecutivas": {
    term: "Funciones ejecutivas",
    tagline: "El sistema de dirección, arranque y memoria activa del cerebro.",
    short: "Incluyen memoria de trabajo (retener varios datos a la vez), control inhibitorio (frenar impulsos), flexibilidad cognitiva (cambiar de plan) e iniciación de tareas. Son el «valle» más frecuente en el [[fundamentos|perfil en picos]]."
  },
  "stimming": {
    term: "Stimming (autorregulación sensorial y motora)",
    tagline: "Metrónomo sensorial y motor que equilibra el sistema nervioso.",
    short: "Según Kapp et al. (2019), movimientos rítmicos como aletear, balancearse o girar la muñeca regulan la sobrecarga sensorial, el «ruido mental» y emociones intensas (tanto alegría como ansiedad). Reprimirlo por [[tea|camuflaje social]] no calma: multiplica el agotamiento."
  },
  "burnout": {
    term: "Burnout neurodivergente",
    tagline: "Agotamiento profundo por sostener demandas y camuflaje sin descanso.",
    short: "No es depresión común (aunque puede parecerse): Phung et al. (2021) describen el continuo BIMS (Burnout, Inercia, Meltdown y Shutdown) donde tras acumular demandas y camuflaje cae la tolerancia sensorial y el cuerpo/mente se bloquean («como un ordenador sin RAM»)."
  },
  "doble-empatia": {
    term: "Problema de la doble empatía",
    tagline: "No falta empatía: chocan dos idiomas comunicativos distintos.",
    short: "Formulado por Damian Milton y evaluado en la replicación multicéntrica de Crompton et al. (2025, Nature Human Behaviour, N = 311): las personas autistas transfieren información con igual precisión que las no autistas, pero la sintonía es mayor entre el mismo neurotipo y mejora cuando se conoce el diagnóstico del interlocutor."
  },
  "monotropismo": {
    term: "Monotropismo",
    tagline: "Un túnel de atención profunda enfocado en pocos intereses a la vez.",
    short: "Mientras una mente politrópica reparte poca atención entre muchos canales, el cerebro monotrópico en [[tea|TEA]] concentra casi toda su energía en un foco profundo, haciendo bruscos y costosos los cambios imprevistos."
  },
  "pda": {
    term: "Perfil PDA (Evitación Extrema de la Demanda)",
    tagline: "Bloqueo por ansiedad intensa ante exigencias cotidianas.",
    short: "White et al. (2023, n = 816 adultos) confirman que los rasgos autistas y la ansiedad predicen por igual el perfil PDA (R² = 0,53). Las órdenes rígidas disparan amenaza por pérdida de control; ayudan enfoques de baja demanda y colaboración."
  },
  "hiperfoco": {
    term: "Hiperfoco",
    tagline: "Inmersión total cuando una tarea despierta interés o urgencia.",
    short: "Demuestra que en el [[tdah|TDAH]] no hay «déficit» de atención sino regulación guiada por el estímulo: cuando sube la dopamina, la persona puede concentrarse horas olvidando comer o dormir."
  },
  "ceguera-temporal": {
    term: "Ceguera temporal",
    tagline: "El tiempo se percibe en dos bloques: «ahora» y «no ahora».",
    short: "Dificultad neurocognitiva frecuente en el [[tdah|TDAH]] para sentir el paso de los minutos o estimar cuánto tardará una tarea hasta que la fecha límite se vuelve urgente («ahora»)."
  },
  "rsd": {
    term: "Sensibilidad al rechazo (RSD)",
    tagline: "Dolor emocional agudo ante críticas reales o percibidas.",
    short: "Vinculada a la [[tdah|desregulación emocional del TDAH]]: un gesto frío o un pequeño fallo dispara una respuesta física y emocional inmediata muy intensa, difícil de apagar racionalmente."
  },
  "asincronia": {
    term: "Asincronía del desarrollo",
    tagline: "Edad intelectual, emocional y motriz avanzando a ritmos distintos.",
    short: "En las [[aacc-2e|Altas Capacidades]], una niña o niño de 8 años puede razonar conceptos abstractos de 14, sentir la frustración emocional de 8 y tener la escritura manual de 6."
  },
  "sobreexcitabilidades": {
    term: "Sobreexcitabilidades (Dabrowski)",
    tagline: "Cinco canales de intensidad vital más alta de lo habitual.",
    short: "Intelectual (preguntas incesantes), imaginativa, emocional, sensorial y psicomotora. Muy frecuentes en [[aacc-2e|Altas Capacidades]] y a menudo confundidas con trastornos si no se evalúa el perfil completo."
  },
  "conciencia-fonologica": {
    term: "Conciencia fonológica",
    tagline: "Identificar y manipular los sonidos que componen las palabras.",
    short: "Base cerebral universal para aprender a leer. Su diferencia genética —no la vista— constituye el núcleo de la [[aprendizaje|dislexia]]."
  },
  "ran": {
    term: "Denominación rápida automatizada (RAN)",
    tagline: "Velocidad cerebral para recuperar el nombre de símbolos vistos.",
    short: "Mide cuán rápido conectan las áreas visuales y verbales al nombrar letras, colores o números. Junto a la fonología, predice la fluidez lectora en [[aprendizaje|dislexia]]."
  },
  "tdl": {
    term: "TDL (Trastorno del Desarrollo del Lenguaje)",
    tagline: "Dificultad persistente para adquirir y estructurar el lenguaje oral.",
    short: "Antes llamado TEL: afecta a vocabulario, gramática o comprensión hablada desde la primera infancia. Un tercio de los casos con riesgo familiar de [[aprendizaje|dislexia]] comparte rasgos de TDL."
  },
  "discalculia": {
    term: "Discalculia del desarrollo",
    tagline: "Dificultad específica y persistente en procesamiento numérico y cálculo.",
    short: "Afecta al 5–7 % de escolares con inteligencia normal. Agostini et al. (2022, 46 estudios) demuestran que combina dificultad numérica con cuello de botella en [[funciones-ejecutivas|memoria de trabajo visuoespacial]], flexibilidad cognitiva y reconocimiento rápido de símbolos."
  },
  "impulso-premonitorio": {
    term: "Impulso premonitorio",
    tagline: "Tensión o picor interno que precede a un tic.",
    short: "En el [[tourette-misofonia|Síndrome de Tourette]], antes del tic aparece una presión física creciente (como aguantar un estornudo) que solo cede momentáneamente al ejecutar el movimiento o sonido."
  },
  "interocepcion": {
    term: "Interocepción",
    tagline: "El sentido interno que informa de hambre, sed, dolor o latido.",
    short: "Cuando las señales corporales llegan muy atenuadas o demasiado bruscas, cuesta distinguir entre ansiedad, agotamiento o hambre, alimentando la [[alexitimia-toc|alexitimia]]."
  },
  "pas": {
    term: "Alta Sensibilidad (PAS / SPS)",
    tagline: "Rasgo temperamental de procesamiento sensorial profundo.",
    short: "No es un diagnóstico clínico en DSM/CIE. Muchas personas adultas que se reconocen primero como PAS descubren más tarde un perfil completo de [[tea|TEA camuflado]], [[tdah|TDAH]] o [[aacc-2e|Altas Capacidades]]."
  }
};

const SECTIONS = [
  {
    id: "fundamentos",
    name: "Base común",
    subtitle: "El perfil en picos",
    essence: "Variación natural del cerebro humano: picos especialistas junto a valles en [[funciones-ejecutivas|funciones ejecutivas]].",
    specs: [
      { label: "En población", value: "15–20 %" },
      { label: "Enfoque clínico", value: "Biopsicosocial" },
      { label: "Valle habitual", value: "Ejecutivo" }
    ],
    headline: "Ser neurodivergente no es tener un cerebro «averiado»: es tener un <strong>perfil cognitivo en picos</strong> frente al perfil llano de la mayoría, donde el choque con entornos rígidos genera la barrera.",
    diagramTitle: "Perfil neurotípico («llano») frente a perfil neurodivergente («en picos»)",
    diagramSvg: `
      <svg viewBox="0 0 640 240" class="diagram-svg" role="img" aria-label="Comparativa de barras entre perfil cognitivo llano y perfil en picos">
        <rect x="12" y="16" width="292" height="208" rx="6" class="svg-frame"/>
        <text x="28" y="44" class="svg-meta">PERFIL NEUROTÍPICO · LLANO</text>
        <line x1="28" y1="182" x2="288" y2="182" class="svg-line"/>
        <line x1="28" y1="114" x2="288" y2="114" class="svg-line-dashed"/>
        <rect x="42" y="108" width="42" height="74" class="svg-fill-soft"/>
        <rect x="102" y="100" width="42" height="82" class="svg-fill-soft"/>
        <rect x="162" y="112" width="42" height="70" class="svg-fill-soft"/>
        <rect x="222" y="104" width="42" height="78" class="svg-fill-soft"/>
        <text x="63" y="202" text-anchor="middle" class="svg-meta">Análisis</text>
        <text x="123" y="202" text-anchor="middle" class="svg-meta">Sistemas</text>
        <text x="183" y="202" text-anchor="middle" class="svg-meta">Rutina</text>
        <text x="243" y="202" text-anchor="middle" class="svg-meta">Filtro</text>

        <rect x="336" y="16" width="292" height="208" rx="6" class="svg-frame-strong"/>
        <text x="352" y="44" class="svg-meta">PERFIL NEURODIVERGENTE · EN PICOS</text>
        <line x1="352" y1="182" x2="612" y2="182" class="svg-line"/>
        <line x1="352" y1="114" x2="612" y2="114" class="svg-line-dashed"/>
        <rect x="366" y="64" width="42" height="118" class="svg-fill-ink"/>
        <rect x="426" y="72" width="42" height="110" class="svg-fill-ink"/>
        <rect x="486" y="148" width="42" height="34" class="svg-fill-accent"/>
        <rect x="546" y="154" width="42" height="28" class="svg-fill-accent"/>
        <text x="387" y="202" text-anchor="middle" class="svg-meta">Análisis</text>
        <text x="447" y="202" text-anchor="middle" class="svg-meta">Sistemas</text>
        <text x="507" y="202" text-anchor="middle" class="svg-meta">Rutina</text>
        <text x="567" y="202" text-anchor="middle" class="svg-meta">Filtro</text>
      </svg>
    `,
    myth: "«Si eres capaz de resolver lo difícil, no haces lo fácil por falta de ganas.»",
    reality: "Lo «fácil» (papeleo, ruido, cambios imprevistos) exige [[funciones-ejecutivas|funciones ejecutivas]], justo donde se sitúan los valles del perfil.",
    deepDive: [
      {
        title: "Qué significa exactamente «Perfil en Picos» (Spiky Profile)",
        points: [
          "En psicología psicométrica (escalas Wechsler), una persona neurotípica suele obtener puntuaciones parecidas en todas las áreas (dentro de 1 desviación típica).",
          "En las neurominorías —[[tea|TEA]], [[tdah|TDAH]], [[aacc-2e|AACC/2e]], [[aprendizaje|dislexia]], [[dispraxia|dispraxia]] y [[tourette-misofonia|Tourette]]— existen saltos de 2 o más desviaciones típicas entre fortalezas superiores (comprensión, creatividad, detección de patrones) y valles ejecutivos o sensoriales.",
          "Desde la biología evolutiva, que un 15–20 % de la humanidad conserve estos genes apunta a una ventaja colectiva: cerebros especialistas que complementan a los cerebros generalistas."
        ]
      },
      {
        title: "El modelo biopsicosocial (ni romantizar ni patologizar)",
        points: [
          "Supera el viejo choque entre el modelo puramente médico («hay piezas rotas que curar») y la idea ingenua de que «es un superpoder sin dificultades».",
          "Reconoce diferencias neurobiológicas reales, pero demuestra que la discapacidad emerge del desajuste con entornos modernos hiperestimulantes, sedentarios y burocráticos.",
          "Muchas depresiones y ansiedades en adultos neurodivergentes son reactivas: fruto de años recibiendo el mensaje «esfuérzate más» sin comprender su perfil cognitivo."
        ]
      },
      {
        title: "Puntos de conexión entre todas las condiciones",
        points: [
          "Las etiquetas diagnósticas rara vez vienen aisladas: lo habitual es el solapamiento como en [[audhd|AuDHD]] o la [[aacc-2e|doble excepcionalidad (2e)]].",
          "Tres desafíos transversales aparecen en casi todas: regulación de [[funciones-ejecutivas|funciones ejecutivas]], sensibilidad sensorial y desgaste por [[burnout|camuflaje o sobreesfuerzo]]."
        ]
      },
      {
        title: "Ajustes que transforman el rendimiento diario",
        points: [
          "Diseño universal del entorno: control acústico y lumínico, instrucciones por escrito y flexibilidad horaria o de movimiento.",
          "Evaluar por resultados reales y no por «cuánto aguantas sentado sin moverte o mirando a los ojos».",
          "En estudios laborales (Reino Unido), la mayoría de ajustes eficaces tienen coste mínimo o nulo y reducen drásticamente el agotamiento."
        ]
      }
    ],
    studyIds: ["doyle-2020", "pellicano-2022"]
  },
  {
    id: "tea",
    name: "TEA",
    subtitle: "Espectro y Camuflaje",
    essence: "Procesamiento profundo ([[monotropismo|monotropismo]]), sensibilidad sensorial y alto coste del [[burnout|masking social]].",
    specs: [
      { label: "Camuflaje en muestra", value: "93 %" },
      { label: "Co-ocurrencia TDAH", value: "62,7 %" },
      { label: "Con alexitimia", value: "49,9 %" }
    ],
    headline: "El espectro autista no es una línea de «poco a mucho», sino un perfil multidimensional donde el esfuerzo invisible por parecer neurotípico (<strong>camuflaje o masking</strong>) explica el agotamiento y el diagnóstico tardío.",
    diagramTitle: "Modelo en 3 etapas del camuflaje social autista (Hull et al., 2017)",
    diagramSvg: `
      <svg viewBox="0 0 640 235" class="diagram-svg" role="img" aria-label="Diagrama de las tres etapas del camuflaje en el autismo: motivos, técnicas y costes">
        <rect x="12" y="24" width="184" height="186" rx="6" class="svg-frame"/>
        <text x="26" y="50" class="svg-meta">MOTIVACIÓN</text>
        <line x1="26" y1="62" x2="180" y2="62" class="svg-line-dashed"/>
        <text x="26" y="88" class="svg-title">Encajar y estar a salvo</text>
        <text x="26" y="114" class="svg-meta">• Evitar acoso o rechazo</text>
        <text x="26" y="136" class="svg-meta">• Superar entrevistas</text>
        <text x="26" y="158" class="svg-meta">• Conectar con otros</text>

        <line x1="196" y1="117" x2="228" y2="117" class="svg-line"/>

        <rect x="228" y="24" width="184" height="186" rx="6" class="svg-frame-strong"/>
        <text x="242" y="50" class="svg-meta">CAMUFLAJE ACTIVO</text>
        <line x1="242" y1="62" x2="396" y2="62" class="svg-line-dashed"/>
        <text x="242" y="88" class="svg-title">Masking + Reglas</text>
        <text x="242" y="114" class="svg-meta">• Frenar el stimming</text>
        <text x="242" y="136" class="svg-meta">• Forzar contacto visual</text>
        <text x="242" y="158" class="svg-meta">• Guiones pre-ensayados</text>

        <line x1="412" y1="117" x2="444" y2="117" class="svg-line"/>

        <rect x="444" y="24" width="184" height="186" rx="6" class="svg-frame"/>
        <text x="458" y="50" class="svg-meta">COSTE INTERNO</text>
        <line x1="458" y1="62" x2="612" y2="62" class="svg-line-dashed"/>
        <text x="458" y="88" class="svg-title">Burnout e invisibilidad</text>
        <text x="458" y="114" class="svg-meta">• Agotamiento extremo</text>
        <text x="458" y="136" class="svg-meta">• Diagnóstico tardío</text>
        <text x="458" y="158" class="svg-meta">• Dudar de quién eres</text>
      </svg>
    `,
    myth: "«Si mira a los ojos, tiene empatía y conversa bien, no puede ser autista.»",
    reality: "Muchas personas autistas compensan manualmente lo social con enorme gasto mental y sufren [[doble-empatia|choque de códigos]], no falta de empatía.",
    deepDive: [
      {
        title: "Neurobiología, monotropismo y comunicación",
        points: [
          "El cerebro autista procesa los detalles sensoriales y cognitivos con mayor intensidad local y opera a menudo por [[monotropismo|monotropismo]]: atención profunda concentrada en pocos focos a la vez.",
          "En comunicación social rige el [[doble-empatia|problema de la doble empatía]]: el estudio multicéntrico de Crompton et al. (2025, Nature Human Behaviour, n = 311) confirma que las personas autistas comparten información con idéntica eficacia que las no autistas, con mayor sintonía dentro del mismo neurotipo y cuando existe transparencia sobre el diagnóstico.",
          "Las crisis autistas no son rabietas ni pereza (Phung et al., 2021): el continuo BIMS abarca [[burnout|burnout]] (agotamiento por demandas sostenidas), inercia autista (bloqueo para arrancar tareas), meltdown (desbordamiento nervioso de lucha/huida) y shutdown (apagado protector del habla o movimiento)."
        ]
      },
      {
        title: "Enmascaramiento (Masking vs. Compensación), mujeres y PDA",
        points: [
          "El estudio de Hull et al. (2017) distingue dos estrategias: enmascarar (esconder el [[stimming|stimming]], aguantar luces o ruidos, «actuar un personaje») y compensar (contar segundos mirando a los ojos, llevar guiones preparados y hacer preguntas sobre el otro).",
          "Debido a que los criterios clásicos se diseñaron observando a niños varones, millones de niñas y mujeres autistas que internalizan sus dificultades e imitan normas sociales quedan sin diagnóstico o reciben diagnósticos erróneos previos.",
          "En ciertos perfiles aparece [[pda|evitación extrema de la demanda (PDA)]]: White et al. (2023, n = 816) muestran que rasgos autistas y ansiedad explican el 53 % de su varianza, por lo que las órdenes rígidas empeoran el bloqueo y funcionan mejor enfoques de baja demanda y colaboración."
        ]
      },
      {
        title: "Co-ocurrencias y diferencias clave",
        points: [
          "Más del 60 % coexiste con TDAH conformando un perfil [[audhd|AuDHD]].",
          "Exactamente la mitad (~49,9 %) presenta [[alexitimia-toc|alexitimia]] (dificultad para poner nombre a lo que sienten), y un 25 % de jóvenes en consulta por [[alexitimia-toc|TOC]] está en el espectro autista.",
          "También puede coexistir con [[aacc-2e|Altas Capacidades (2e)]] y [[dispraxia|dispraxia]]."
        ]
      },
      {
        title: "Qué ayuda de verdad (y qué evitar)",
        points: [
          "No forzar jamás a «dejar de hacer [[stimming|stimming]]» si no es autolesivo ni daña a terceros (Kapp et al., 2019): actúa como metrónomo regulador frente a la sobrecarga sensorial y emocional; prohibirlo acelera el [[burnout|burnout autista]].",
          "Anticipar cambios, reducir ruido/iluminación agresiva, permitir tiempos de soledad reparadora tras eventos sociales y comunicarse sin dobles sentidos."
        ]
      }
    ],
    studyIds: ["hull-2017", "kapp-2019", "phung-2021", "white-2023", "crompton-2025", "kinnaird-2019"]
  },
  {
    id: "tdah",
    name: "TDAH",
    subtitle: "Energía y Emoción",
    essence: "Regulación variable de atención ([[hiperfoco|hiperfoco]]), energía mental fluctuante e intensidad emocional.",
    specs: [
      { label: "Detección con emoción", value: "91,5 %" },
      { label: "Energía variable", value: "54 %" },
      { label: "Brecha real por sexo", value: "0 %" }
    ],
    headline: "El TDAH no es ausencia de atención: es un sistema guiado por el interés que combina <strong>funciones ejecutivas</strong>, fluctuación de energía mental y un <strong>volumen emocional intenso</strong> tanto en la frustración como en el entusiasmo.",
    diagramTitle: "Los 3 componentes independientes del TDAH (Sjöwall et al., 2013)",
    diagramSvg: `
      <svg viewBox="0 0 640 230" class="diagram-svg" role="img" aria-label="Tres pilares independientes del TDAH y salto en precisión diagnóstica">
        <rect x="12" y="20" width="192" height="122" rx="6" class="svg-frame"/>
        <text x="26" y="46" class="svg-meta">ORGANIZADOR</text>
        <text x="26" y="72" class="svg-title">Funciones ejecutivas</text>
        <text x="26" y="98" class="svg-meta">Memoria de trabajo,</text>
        <text x="26" y="118" class="svg-meta">inhibición y flexibilidad.</text>

        <rect x="224" y="20" width="192" height="122" rx="6" class="svg-frame"/>
        <text x="238" y="46" class="svg-meta">BATERÍA</text>
        <text x="238" y="72" class="svg-title">Energía variable</text>
        <text x="238" y="98" class="svg-meta">Variabilidad de reacción:</text>
        <text x="238" y="118" class="svg-meta">rapidez ↔ desconexión.</text>

        <rect x="436" y="20" width="192" height="122" rx="6" class="svg-frame-strong"/>
        <text x="450" y="46" class="svg-meta">VOLUMEN</text>
        <text x="450" y="72" class="svg-title">Regulación emocional</text>
        <text x="450" y="98" class="svg-meta">Intensidad en frustración</text>
        <text x="450" y="118" class="svg-meta">y también en euforia.</text>

        <line x1="12" y1="164" x2="628" y2="164" class="svg-line-dashed"/>
        <text x="12" y="196" class="svg-meta">PRECISIÓN CLÍNICA: Solo ejes cognitivos = 64,9 %   →   Sumando regulación emocional = </text>
        <text x="560" y="196" class="svg-stat">91,5 %</text>
      </svg>
    `,
    myth: "«El TDAH es solo para niños movidos; las niñas lo tienen mucho más leve.»",
    reality: "Evaluados con pruebas objetivas, niñas y niños con TDAH muestran idéntico impacto ejecutivo, energético y emocional.",
    deepDive: [
      {
        title: "Neurobiología, genética (70–80 %) y tres motores independientes",
        points: [
          "El TDAH tiene una heredabilidad del 70–80 % (riesgo de 5 a 10 veces mayor en familiares directos) vinculada a vías de dopamina y noradrenalina en redes fronto-estriadas, además de ~22 % de factores de riesgo perinatales (prematuridad, bajo peso al nacer o estrés prenatal). No lo causa la «mala educación» ni las pantallas aisladas.",
          "Sjöwall et al. (2013) demostraron en 204 participantes que el TDAH es heterogéneo: combina [[funciones-ejecutivas|funciones ejecutivas]] (35 %), variabilidad energética (54 %) y regulación emocional independiente (24 % exclusivamente emocional).",
          "En resonancia funcional (55 estudios fMRI) destaca una menor desconexión de la Red por Defecto (DMN) al intentar concentrarse, explicando la parálisis ante tareas monótonas frente al [[hiperfoco|hiperfoco]] en lo estimulante."
        ]
      },
      {
        title: "Presentaciones clínicas, evolución en adultos y mujeres",
        points: [
          "Se expresa en tres presentaciones: Inatenta (despiste, olvidos, dificultad para organizar), Hiperactiva-Impulsiva (inquietud, hablar mucho, actuar sin filtro) y Combinada.",
          "El TDAH no «desaparece» al cumplir 18 años: hasta el 65–80 % mantiene síntomas totales o parciales en la edad adulta, donde la hiperactividad motora infantil se transforma en sensación interna continua de agitación mental.",
          "En consultas infantiles predominan varones (4:1) porque las niñas suelen presentar un perfil inatento silencioso, pero en consultas de adultos la proporción se iguala al 50 % mujeres / 50 % hombres. También son muy frecuentes la [[ceguera-temporal|ceguera temporal]] y la [[rsd|sensibilidad al rechazo (RSD)]]."
        ]
      },
      {
        title: "Diagnóstico clínico real y co-ocurrencias habituales",
        points: [
          "No existe ningún análisis de sangre, test genético ni EEG que por sí solo diagnostique el TDAH: la valoración es estrictamente clínica y multicomponente (historia evolutiva desde la infancia, escalas en al menos dos entornos, evaluación neuropsicológica y descarte de falta de sueño o ansiedad).",
          "Coexiste con enorme frecuencia con [[tea|TEA]] (20–50 %, perfil [[audhd|AuDHD]]), [[aprendizaje|dislexia y escritura]] (25–40 %), [[tourette-misofonia|tics]] (10–20 %), [[dispraxia|dispraxia]] y [[aacc-2e|Altas Capacidades (2e)]]."
        ]
      },
      {
        title: "Tratamiento multimodal y pronóstico protector",
        points: [
          "El abordaje basado en evidencia es un traje a medida multimodal: psicoeducación familiar/personal, entrenamiento en rutinas y organización visual, adaptaciones escolares/laborales y, cuando está indicado por especialista, medicación individualizada (metilfenidato/lisdexanfetamina o no estimulantes como atomoxetina/guanfacina; Cortese et al., 2018, 133 ensayos clínicos).",
          "La medicación mejora el foco, pero no construye hábitos por sí sola: el andamiaje práctico (temporizadores visuales, dividir tareas en micro-pasos y acompañamiento silencioso) es igual de necesario.",
          "Grandes registros poblacionales confirman que el tratamiento adecuado reduce un 43–45 % las lesiones en niños, reduce un 58 % los accidentes graves de tráfico en adultos, previene depresión posterior y protege frente al abuso de sustancias."
        ]
      }
    ],
    studyIds: ["sjowall-2013", "franke-2018", "cortese-2018"]
  },
  {
    id: "aacc-2e",
    name: "Altas Capacidades",
    subtitle: "Doble Excepcionalidad",
    essence: "Pensamiento complejo y [[asincronia|asincrónico]] que al unirse a TEA, TDAH o dislexia se enmascara mutuamente.",
    specs: [
      { label: "Estudios revisados", value: "23" },
      { label: "Corte 2e sugerido", value: "CI ≥ 120" },
      { label: "Rasgos mapeados", value: "80" }
    ],
    headline: "En la <strong>Doble Excepcionalidad (2e)</strong> conviven las Altas Capacidades con otra neurodivergencia: el talento compensa la dificultad y la dificultad frena el talento, dejando a la persona invisible en una falsa «media».",
    diagramTitle: "Los 3 modos de enmascaramiento en la Doble Excepcionalidad (Beckmann y Minnaert, 2018)",
    diagramSvg: `
      <svg viewBox="0 0 640 230" class="diagram-svg" role="img" aria-label="Tres perfiles de ocultamiento en doble excepcionalidad">
        <rect x="12" y="22" width="192" height="184" rx="6" class="svg-frame"/>
        <text x="26" y="48" class="svg-meta">TAPA EL TALENTO</text>
        <line x1="26" y1="60" x2="188" y2="60" class="svg-line-dashed"/>
        <text x="26" y="88" class="svg-title">Solo se ve el fallo</text>
        <text x="26" y="116" class="svg-meta">La dislexia, TDAH o TEA</text>
        <text x="26" y="136" class="svg-meta">baja las notas y oculta</text>
        <text x="26" y="156" class="svg-meta">su alta capacidad real.</text>

        <rect x="224" y="22" width="192" height="184" rx="6" class="svg-frame"/>
        <text x="238" y="48" class="svg-meta">TAPA EL DÉFICIT</text>
        <line x1="238" y1="60" x2="400" y2="60" class="svg-line-dashed"/>
        <text x="238" y="88" class="svg-title">Compensa hasta caer</text>
        <text x="238" y="116" class="svg-meta">Su inteligencia suple el</text>
        <text x="238" y="136" class="svg-meta">problema; si falla, le</text>
        <text x="238" y="156" class="svg-meta">dicen «no te esfuerzas».</text>

        <rect x="436" y="22" width="192" height="184" rx="6" class="svg-frame-strong"/>
        <text x="450" y="48" class="svg-meta">EFECTO MEDIA</text>
        <line x1="450" y1="60" x2="612" y2="60" class="svg-line-dashed"/>
        <text x="450" y="88" class="svg-title">Ambos se anulan</text>
        <text x="450" y="116" class="svg-meta">Rinde «promedio»: ni</text>
        <text x="450" y="136" class="svg-meta">entra en AACC ni recibe</text>
        <text x="450" y="156" class="svg-meta">apoyos. Máxima frustración.</text>
      </svg>
    `,
    myth: "«Una persona con Altas Capacidades saca sobresalientes en todo sin ayuda.»",
    reality: "El potencial no equivale a notas escolares: el aburrimiento repetitivo o una segunda condición oculta provocan bajo rendimiento y frustración.",
    deepDive: [
      {
        title: "Qué son las Altas Capacidades más allá de un número",
        points: [
          "Los modelos científicos actuales (Renzulli, Gagné, Mönks) definen las AACC como potencial multidimensional: alta comprensión y conexión de ideas lejanas, creatividad, curiosidad insaciable y pensamiento arbóreo.",
          "Suelen ir acompañadas de [[asincronia|asincronía del desarrollo]] y de las cinco [[sobreexcitabilidades|sobreexcitabilidades de Dabrowski]] (intelectual, emocional, imaginativa, sensorial y psicomotora)."
        ]
      },
      {
        title: "La dualidad emocional en la Doble Excepcionalidad (2e)",
        points: [
          "La revisión sistemática de 23 estudios (1.481 publicaciones cribadas) identificó 80 características agrupadas en una fuerte dualidad interna.",
          "Fortalezas consistentes: pensamiento creativo, síntesis intuitiva de conceptos dispares, locus de control interno, alta curiosidad y perseverancia cuando hay reto real.",
          "Coste socioemocional cuando no se detecta: frustración intensa (el rasgo negativo más repetido en la literatura), autoconcepto fluctuante al no entender su discrepancia interna, miedo al fracaso y aislamiento social (no encajan del todo ni con pares solo AACC ni con grupos de apoyo estándar)."
        ]
      },
      {
        title: "Combinaciones 2e más frecuentes",
        points: [
          "AACC + [[aprendizaje|dislexia o disgrafía]]: vocabulario oral brillante con enorme fatiga o errores al escribir.",
          "AACC + [[tdah|TDAH]]: mente rapidísima que salta diez pasos por delante pero olvida entregar la tarea básica.",
          "AACC + [[tea|TEA]]: profundización enciclopédica en sistemas complejos junto a agotamiento sensorial y social."
        ]
      },
      {
        title: "Cómo apoyar bien un perfil 2e",
        points: [
          "Doble vía simultánea: alimentar primero el talento con retos complejos (nunca castigar con repetición mecánica básica) y permitir herramientas de compensación (teclado, tiempo extra, esquemas visuales) en su área de dificultad.",
          "En evaluación clínica de 2e se recomienda flexibilizar el punto de corte compuesto (CI ≥ 120 en índices específicos verbales o perceptivos) porque el valle ejecutivo o lector hunde la media global."
        ]
      }
    ],
    studyIds: ["beckmann-2018", "van-viersen-2015"]
  },
  {
    id: "audhd",
    name: "AuDHD",
    subtitle: "TEA + TDAH Juntos",
    essence: "Convivencia en un mismo cerebro de la necesidad autista de orden con la búsqueda TDAH de novedad.",
    specs: [
      { label: "En TEA", value: "62,7 %" },
      { label: "Con ansiedad", value: "44,6 %" },
      { label: "TDAH previo", value: "31,4 %" }
    ],
    headline: "Más de la mitad de las personas en el espectro autista presenta también síntomas clínicos de TDAH (<strong>AuDHD</strong>): dos fuerzas opuestas negociando cada decisión cotidiana.",
    diagramTitle: "Tensión interna y efecto aditivo de la ansiedad en AuDHD (Avni et al., 2018)",
    diagramSvg: `
      <svg viewBox="0 0 640 230" class="diagram-svg" role="img" aria-label="Intersección entre TEA y TDAH y efecto sobre autonomía diaria">
        <rect x="12" y="20" width="240" height="132" rx="6" class="svg-frame"/>
        <text x="26" y="46" class="svg-meta">POLO AUTISTA (TEA)</text>
        <text x="26" y="74" class="svg-title">Previsibilidad y calma</text>
        <text x="26" y="102" class="svg-meta">• Necesita rutina clara</text>
        <text x="26" y="124" class="svg-meta">• Foco profundo (monotropismo)</text>

        <rect x="388" y="20" width="240" height="132" rx="6" class="svg-frame"/>
        <text x="402" y="46" class="svg-meta">POLO TDAH</text>
        <text x="402" y="74" class="svg-title">Estímulo e impulso</text>
        <text x="402" y="102" class="svg-meta">• La rutina aburre rápido</text>
        <text x="402" y="124" class="svg-meta">• Salto constante de ideas</text>

        <rect x="232" y="44" width="176" height="84" rx="6" class="svg-frame-strong"/>
        <text x="320" y="74" text-anchor="middle" class="svg-stat">62,7 %</text>
        <text x="320" y="98" text-anchor="middle" class="svg-meta">CO-OCURRENCIA</text>
        <text x="320" y="114" text-anchor="middle" class="svg-meta">EN MUESTRA TEA</text>

        <line x1="12" y1="172" x2="628" y2="172" class="svg-line-dashed"/>
        <text x="12" y="202" class="svg-meta">HALLAZGO CLAVE: Cuando se suma ansiedad (44,6 %), cae la autonomía diaria a igual inteligencia (CI).</text>
      </svg>
    `,
    myth: "«O eres metódico y autista, o eres impulsivo y tienes TDAH; ambos son incompatibles.»",
    reality: "Hasta 2013 el DSM impedía diagnosticarlos juntos por error; hoy sabemos que su coexistencia es mayoritaria en clínica.",
    deepDive: [
      {
        title: "Cómo interactúan TEA y TDAH por dentro",
        points: [
          "Genera paradojas diarias muy reconocibles: necesitar orden visual para no saturarse sensorialmente, pero no tener energía ejecutiva para recoger; planificar al milímetro y abandonar el plan al perder la novedad.",
          "La impulsividad social del [[tdah|TDAH]] puede llevar a hablar de más en una reunión, y horas después la parte [[tea|autista]] analiza cada frase dicha con intensa ansiedad social."
        ]
      },
      {
        title: "Qué demostró el estudio clínico de Avni et al. (2018)",
        points: [
          "En 260 participantes evaluados con ADOS, ADI-R, WISC y Vineland, el 67,3 % tenía inatención clínica, el 56,5 % hiperactividad/impulsividad y el 44,6 % ansiedad elevada.",
          "Casi un tercio (31,4 %) de quienes aún no sabían que eran autistas habían recibido primero únicamente el diagnóstico de TDAH.",
          "En niñas, la inatención fue significativamente más alta y predijo mayor desgaste en habilidades adaptativas.",
          "Los cuatro grupos (solo TEA, TEA+TDAH, TEA+ansiedad y TEA+TDAH+ansiedad) tenían idéntica capacidad intelectual, pero el grupo triple sufrió el mayor bloqueo en autonomía de la vida diaria."
        ]
      },
      {
        title: "Pistas de diagnóstico diferencial",
        points: [
          "Muchas personas adultas descubren su parte autista justo cuando empiezan tratamiento o estrategias para el TDAH: al calmarse el ruido e impulso del TDAH, emergen con nitidez la sensibilidad sensorial y la necesidad de estructura del [[tea|TEA]]."
        ]
      },
      {
        title: "Ajustes para equilibrar ambos polos",
        points: [
          "«Rutinas flexibles por menús»: mantener una estructura fija que dé calma al polo TEA, pero con 2 o 3 opciones rotativas dentro para dar novedad al polo TDAH.",
          "Tratar y reducir prioritariamente la ansiedad y la sobrecarga sensorial para recuperar energía en las tareas cotidianas."
        ]
      }
    ],
    studyIds: ["avni-2018", "grzadzinski-2016"]
  },
  {
    id: "aprendizaje",
    name: "Dislexia y TDL",
    subtitle: "Sonido y Lenguaje",
    essence: "Diferencia neurobiológica al mapear sonidos del habla con símbolos escritos, conectada al [[tdl|lenguaje oral]].",
    specs: [
      { label: "Riesgo familiar", value: "45 %" },
      { label: "Estudios metaanálisis", value: "95" },
      { label: "Solapamiento TDL", value: "~33 %" }
    ],
    headline: "La <strong>dislexia</strong> no está en los ojos ni resta inteligencia: es una diferencia hereditaria y continua en el procesamiento fonológico del lenguaje que empieza antes de aprender a leer.",
    diagramTitle: "Los 3 predictores universales y el factor protector (Snowling y Melby-Lervåg, 2016)",
    diagramSvg: `
      <svg viewBox="0 0 640 225" class="diagram-svg" role="img" aria-label="Tres bases de decodificación lectora y factor protector del vocabulario oral">
        <rect x="12" y="20" width="186" height="130" rx="6" class="svg-frame-strong"/>
        <text x="26" y="46" class="svg-meta">NÚCLEO SONORO</text>
        <text x="26" y="74" class="svg-title">Fonología</text>
        <text x="26" y="100" class="svg-meta">Conciencia de fonemas</text>
        <text x="26" y="120" class="svg-meta">y memoria verbal corta.</text>

        <line x1="198" y1="85" x2="226" y2="85" class="svg-line"/>

        <rect x="226" y="20" width="186" height="130" rx="6" class="svg-frame"/>
        <text x="240" y="46" class="svg-meta">CONEXIÓN RÁPIDA</text>
        <text x="240" y="74" class="svg-title">Símbolos + RAN</text>
        <text x="240" y="100" class="svg-meta">Conocimiento de letras</text>
        <text x="240" y="120" class="svg-meta">y nombrado rápido.</text>

        <line x1="412" y1="85" x2="440" y2="85" class="svg-line"/>

        <rect x="440" y="20" width="188" height="130" rx="6" class="svg-frame"/>
        <text x="454" y="46" class="svg-meta">FACTOR PROTECTOR</text>
        <text x="454" y="74" class="svg-title">Vocabulario oral</text>
        <text x="454" y="100" class="svg-meta">Permite apoyarse en el</text>
        <text x="454" y="120" class="svg-meta">contexto y comprender.</text>

        <line x1="12" y1="170" x2="628" y2="170" class="svg-line-dashed"/>
        <text x="12" y="198" class="svg-meta">UNIVERSALIDAD: El mismo patrón predictivo se cumple en español, inglés, finés y chino.</text>
      </svg>
    `,
    myth: "«La dislexia consiste en ver las letras al revés por un problema visual.»",
    reality: "Las pruebas visuales no explican la dislexia; el marcador real es la [[conciencia-fonologica|conciencia fonológica]] y la [[ran|velocidad de nombrado (RAN)]].",
    deepDive: [
      {
        title: "Qué revela el metaanálisis longitudinal (95 publicaciones)",
        points: [
          "Seguir desde bebés a niños con antecedentes familiares demostró que un 45 % desarrolla dislexia (frente al 11,6 % sin riesgo familiar), confirmando una base genética continua (endofenotipo fonológico).",
          "Incluso antes de pisar la escuela primaria, en etapa preescolar ya se observan diferencias en memoria fonológica (repetir palabras inventadas), conocimiento de letras y [[ran|denominación rápida (RAN)]].",
          "Contrario a lo que se creía, tras ajustar los criterios estadísticos, la dislexia aparece tanto en idiomas opacos (inglés) como transparentes (español, finés) o logográficos (chino)."
        ]
      },
      {
        title: "La familia del aprendizaje: TDL, Discalculia, Disgrafía e Hiperlexia",
        points: [
          "[[tdl|TDL (Trastorno del Desarrollo del Lenguaje)]]: cerca de un tercio de niños con riesgo familiar de dislexia cumple también criterios de TDL en preescolar.",
          "[[discalculia|Discalculia]] (5–7 % escolar; Agostini et al., 2022, 46 estudios, n = 8.506): memoria a corto plazo normal, pero afectación clara en memoria de trabajo visuoespacial, flexibilidad al cambiar de operación y discriminación visual rápida de símbolos numéricos.",
          "Disgrafía e hiperlexia: la disgrafía afecta la codificación escrita y motora; la hiperlexia (frecuente en [[tea|TEA]]) muestra lectura mecánica muy precoz que requiere apoyo en comprensión pragmática."
        ]
      },
      {
        title: "Co-ocurrencias clave",
        points: [
          "Muy frecuente junto a [[tdah|TDAH]] (compartiendo el cuello de botella en control atencional y memoria de trabajo), [[dispraxia|dispraxia]] (afectando el trazado escrito) y [[aacc-2e|Altas Capacidades (2e)]], donde el alto vocabulario oral camufla durante años el esfuerzo agotador de decodificar texto o cálculo."
        ]
      },
      {
        title: "Qué ayuda según la evidencia",
        points: [
          "En lectura: instrucción fonológica explícita combinada con vocabulario oral, texto a voz y tipografías limpias sin penalizar velocidad mecánica.",
          "En [[discalculia|discalculia]]: apoyos visuales paso a paso, calculadora o tablas visibles para liberar memoria de trabajo, y evaluación centrada en el razonamiento matemático más que en la memorización mecánica bajo presión."
        ]
      }
    ],
    studyIds: ["snowling-2016", "agostini-2022"]
  },
  {
    id: "dispraxia",
    name: "Dispraxia",
    subtitle: "Coordinación Motora",
    essence: "Dificultad cerebro-cuerpo para automatizar y predecir movimientos finos o globales (TDC).",
    specs: [
      { label: "Prevalencia escolar", value: "5–6 %" },
      { label: "Estudios analizados", value: "100" },
      { label: "Tamaños de efecto", value: "1.374" }
    ],
    headline: "La <strong>dispraxia (TDC)</strong> no es debilidad muscular ni descuido: las redes motoras no pasan el movimiento a «piloto automático», obligando a guiar el cuerpo con atención visual continua.",
    diagramTitle: "Integración cognitivo-motora en el TDC (Subara-Zukic et al., 2022)",
    diagramSvg: `
      <svg viewBox="0 0 640 225" class="diagram-svg" role="img" aria-label="Comparativa entre modelo interno predictivo automatizado y control consciente en dispraxia">
        <rect x="12" y="20" width="292" height="140" rx="6" class="svg-frame"/>
        <text x="28" y="46" class="svg-meta">MOVIMIENTO AUTOMATIZADO</text>
        <line x1="28" y1="58" x2="288" y2="58" class="svg-line-dashed"/>
        <text x="28" y="86" class="svg-title">Mapa predictivo rápido</text>
        <text x="28" y="112" class="svg-meta">El cerebelo anticipa el gesto;</text>
        <text x="28" y="132" class="svg-meta">la mente queda libre para hablar.</text>

        <rect x="336" y="20" width="292" height="140" rx="6" class="svg-frame-strong"/>
        <text x="352" y="46" class="svg-meta">DISPRAXIA · TDC (d = 0,79)</text>
        <line x1="352" y1="58" x2="612" y2="58" class="svg-line-dashed"/>
        <text x="352" y="86" class="svg-title">Control visual manual</text>
        <text x="352" y="112" class="svg-meta">Requiere mirar y pensar cada</text>
        <text x="352" y="132" class="svg-meta">paso → alta fatiga cognitiva.</text>

        <line x1="12" y1="180" x2="628" y2="180" class="svg-line-dashed"/>
        <text x="12" y="206" class="svg-meta">ÁREAS MÁS AFECTADAS: Percepción de profundidad · Control oculomotor · Integración cognitivo-motora.</text>
      </svg>
    `,
    myth: "«Solo es un niño o adulto patoso que debería fijarse más por dónde camina.»",
    reality: "100 estudios experimentales y de neuroimagen muestran diferencias en redes fronto-cerebelosas y fronto-parietales de planificación motora.",
    deepDive: [
      {
        title: "Neurociencia del movimiento (1.374 tamaños del efecto)",
        points: [
          "El metaanálisis de Subara-Zukic et al. (2022) confirma el déficit de modelado interno (IMD): al cerebro le cuesta simular por adelantado dónde acabará la mano o el pie antes de terminar el movimiento.",
          "Los efectos más pronunciados aparecen en percepción visual de profundidad, control voluntario de la mirada durante el movimiento y acoplamiento ojo-mano.",
          "También incluye impacto moderado-alto en [[funciones-ejecutivas|funciones ejecutivas]] (control inhibitorio, memoria de trabajo visual y velocidad de procesamiento): por eso hoy se entiende como una condición motora-cognitiva."
        ]
      },
      {
        title: "Cómo se vive en la infancia y en la edad adulta",
        points: [
          "Persiste en la adolescencia y vida adulta en al menos la mitad de los casos.",
          "En el día a día: fatiga o dolor al escribir a mano rápido, dificultad con botones, cordones, llaves, maquillaje o bricolaje, golpearse con marcos de puertas y agotamiento en deportes de pelota o baile.",
          "Al caminar por suelos irregulares o escaleras, las personas con TDC compensan dejando márgenes de seguridad más amplios y mirando más al suelo."
        ]
      },
      {
        title: "Solapamientos frecuentes",
        points: [
          "Coexiste con enorme frecuencia con [[tdah|TDAH]], [[tea|TEA]], [[aprendizaje|dislexia]] y perfiles [[aacc-2e|2e]] (donde la mente va rapidísimo pero la escritura manual no sigue el ritmo)."
        ]
      },
      {
        title: "Ajustes prácticos altamente efectivos",
        points: [
          "Sustituir escritura manual extensa por teclado o dictado por voz sin penalización académica.",
          "Entrenar habilidades motoras descomponiendo un solo gesto sin ruido ni multitarea alrededor (evitar prisas o conversaciones simultáneas durante el aprendizaje físico)."
        ]
      }
    ],
    studyIds: ["subara-zukic-2022", "harrowell-2017"]
  },
  {
    id: "tourette-misofonia",
    name: "Tourette y Misofonía",
    subtitle: "Tics y Alarma Auditiva",
    essence: "Circuitos involuntarios: [[impulso-premonitorio|impulsos motores/vocales]] en Tourette y respuesta de alarma ante sonidos en misofonía.",
    specs: [
      { label: "Muestra misofonía", value: "n = 575" },
      { label: "Audiometría normal", value: "97 %" },
      { label: "Coprolalia Tourette", value: "~10 %" }
    ],
    headline: "Ni los tics del <strong>Síndrome de Tourette</strong> ni la reacción intensa de la <strong>misofonía</strong> son manías voluntarias: son disparos automáticos de redes sensoriomotoras y de alerta central.",
    diagramTitle: "Ciclo del tic crónico y circuito neuropsicológico de la misofonía",
    diagramSvg: `
      <svg viewBox="0 0 640 225" class="diagram-svg" role="img" aria-label="Flujo del impulso premonitorio en Tourette y alarma auditiva en misofonía">
        <rect x="12" y="18" width="616" height="88" rx="6" class="svg-frame"/>
        <text x="28" y="44" class="svg-meta">SÍNDROME DE TOURETTE · EVOLUCIÓN VITAL (Evans et al., 2016)</text>
        <text x="28" y="72" class="svg-title">Impulso premonitorio  →  Tic motor o vocal  →  Alivio momentáneo</text>
        <text x="28" y="94" class="svg-meta">Infancia: pesa más el TDAH asociado  |  Adultez: pesan más la ansiedad y el desgaste de contenerlos.</text>

        <rect x="12" y="122" width="616" height="88" rx="6" class="svg-frame-strong"/>
        <text x="28" y="148" class="svg-meta">MISOFONÍA · PROCESAMIENTO CENTRAL (Jager et al., 2020 · n = 575)</text>
        <text x="28" y="176" class="svg-title">Sonido cotidiano (masticar, clic)  →  Alarma límbica  →  Rabia o huida</text>
        <text x="28" y="198" class="svg-meta">Audiometría normal (solo 1 % hiperacusia): no es daño del oído, es hiperconexión emocional-sensorial.</text>
      </svg>
    `,
    myth: "«El Tourette consiste en gritar insultos y la misofonía es ser intolerante o maleducado.»",
    reality: "Solo ~10 % en Tourette tiene coprolalia, y en 575 casos clínicos de misofonía se confirmó una reacción involuntaria con oído sano.",
    deepDive: [
      {
        title: "Síndrome de Tourette y trastornos de tics a lo largo de la vida",
        points: [
          "Requiere la presencia de múltiples tics motores y al menos un tic vocal durante más de un año, iniciados en la infancia o adolescencia.",
          "Casi todos los pacientes describen el [[impulso-premonitorio|impulso premonitorio]]: una presión o quemazón localizada que crece hasta ejecutar el tic. Contenerlo horas en clase o trabajo consume gran parte de su atención.",
          "La revisión sistemática de Evans et al. (2016) muestra un giro clave: en niños la calidad de vida depende sobre todo del [[tdah|TDAH]] coexistente; en adultos los tics suelen atenuarse, pero el impacto principal pasa a ser la ansiedad y depresión."
        ]
      },
      {
        title: "Misofonía: el mayor estudio clínico (575 pacientes confirmados)",
        points: [
          "Jager et al. (2020) evaluaron en Ámsterdam a 779 personas derivadas, confirmando 575 casos: las pruebas neurológicas y audiometrías fueron normales (solo 2 % acúfenos y 1 % hiperacusia).",
          "Los disparadores casi universales son sonidos orales/nasales humanos (masticar, sorber, respirar fuerte) y sonidos repetitivos (teclear, clic de bolígrafo), que activan instantáneamente rabia, pánico o urgencia de escapar."
        ]
      },
      {
        title: "Co-ocurrencias documentadas",
        points: [
          "En el Tourette son muy frecuentes el [[tdah|TDAH]] y el [[alexitimia-toc|TOC]].",
          "En la cohorte de misofonía destacaron perfeccionismo elevado (97 %), rasgos obsesivo-compulsivos de personalidad (26 %), trastornos del ánimo (10 %), [[tdah|TDAH]] (5 %) y [[tea|TEA]] (3 %)."
        ]
      },
      {
        title: "Qué ayuda en la práctica",
        points: [
          "En Tourette: entornos que no penalicen ni miren fijamente el tic (la tensión social lo multiplica) y terapias conductuales específicas basadas en inversión del hábito (CBIT) cuando el tic causa dolor.",
          "En misofonía: auriculares con filtrado o ruido de fondo suave en comidas/oficinas, pausas sensoriales y terapia cognitivo-conductual centrada en desactivar la respuesta condicionada de alarma (nunca «exposición forzada» atando a la persona al sonido, que empeora la aversión)."
        ]
      }
    ],
    studyIds: ["evans-2016", "jager-2020"]
  },
  {
    id: "alexitimia-toc",
    name: "Alexitimia y TOC",
    subtitle: "Emoción y Ritual",
    essence: "Diagnóstico diferencial: sentir sin etiqueta (alexitimia), calma autista frente a angustia del TOC y [[pas|PAS]].",
    specs: [
      { label: "Alexitimia TEA", value: "49,93 %" },
      { label: "En neurotíp.", value: "4,89 %" },
      { label: "TEA en TOC", value: "25 %" }
    ],
    headline: "Dos conductas parecidas por fuera pueden tener motores opuestos por dentro: distinguir <strong>alexitimia</strong> de falta de empatía y <strong>rutina autista</strong> de <strong>compulsión TOC</strong> evita años de terapias equivocadas.",
    diagramTitle: "Diferencia funcional TEA vs. TOC y prevalencia de alexitimia (Kinnaird 2019; Martin 2020)",
    diagramSvg: `
      <svg viewBox="0 0 640 230" class="diagram-svg" role="img" aria-label="Comparativa entre rutina autista y compulsión TOC, y datos de alexitimia">
        <rect x="12" y="18" width="294" height="128" rx="6" class="svg-frame-strong"/>
        <text x="28" y="44" class="svg-meta">RUTINA / REPETICIÓN EN TEA</text>
        <line x1="28" y1="56" x2="290" y2="56" class="svg-line-dashed"/>
        <text x="28" y="82" class="svg-title">Motor: Calma y regulación</text>
        <text x="28" y="106" class="svg-meta">Aporta orden, placer o alivio</text>
        <text x="28" y="126" class="svg-meta">sensorial (egosintónico).</text>

        <rect x="334" y="18" width="294" height="128" rx="6" class="svg-frame"/>
        <text x="350" y="44" class="svg-meta">COMPULSIÓN EN EL TOC</text>
        <line x1="350" y1="56" x2="612" y2="56" class="svg-line-dashed"/>
        <text x="350" y="82" class="svg-title">Motor: Miedo intrusivo</text>
        <text x="350" y="106" class="svg-meta">«Si no lo hago ocurrirá algo</text>
        <text x="350" y="126" class="svg-meta">terrible» (causa sufrimiento).</text>

        <line x1="12" y1="164" x2="628" y2="164" class="svg-line-dashed"/>
        <text x="12" y="190" class="svg-meta">COEXISTENCIA REAL (N = 7.922): 1 de cada 4 jóvenes en consulta por TOC (25 %) es también autista.</text>
        <text x="12" y="212" class="svg-meta">ALEXITIMIA: Presente en el 49,93 % de personas con TEA (10 veces más que el 4,89 % neurotípico).</text>
      </svg>
    `,
    myth: "«Las personas autistas no sienten emociones y cualquier ritual repetitivo es TOC.»",
    reality: "Las dificultades para describir emociones vienen de la alexitimia (presente solo en la mitad del TEA), y las rutinas autistas dan calma, no terror.",
    deepDive: [
      {
        title: "Alexitimia e interocepción: desmontando el mito de la empatía",
        points: [
          "El metaanálisis de Kinnaird, Stewart y Tchanturia (2019) sobre 15 estudios demostró que la alexitimia afecta al 49,93 % de las personas autistas frente al 4,89 % neurotípico.",
          "Esto cambia por completo la psicología del autismo: no reconocer o no saber verbalizar emociones no es universal en el [[tea|TEA]], sino propio del subgrupo con alexitimia.",
          "Va íntimamente ligada a la [[interocepcion|interocepción]]: sentir un malestar físico difuso sin distinguir si es enfado, tristeza, sed o agotamiento sensorial."
        ]
      },
      {
        title: "TOC y Autismo: diferencia y coexistencia (N = 7.922)",
        points: [
          "Diferencia nuclear: la rutina o interés profundo autista es egosintónico (da paz y coherencia); la obsesión-compulsión del TOC es egodistónica (intrusiva, angustiante y no deseada).",
          "Sin embargo, pueden darse a la vez: el estudio de cohorte de Martin et al. (2020) en 7.922 jóvenes halló que el 25 % de los pacientes con TOC tenía diagnóstico de TEA.",
          "Cuando ambos coexisten (TOC + TEA), la terapia cognitivo-conductual estándar funciona pero requiere más tiempo y adaptación: nunca se deben extinguir las rutinas reguladoras sanas del autismo confundiéndolas con compulsiones."
        ]
      },
      {
        title: "Alta Sensibilidad (PAS / SPS) en el mapa diferencial",
        points: [
          "La [[pas|Sensibilidad de Procesamiento Sensorial (PAS)]] describe en psicología de la personalidad un temperamento reactivo a estímulos sutiles y emociones ajenas.",
          "En consulta adulta es muy habitual que personas identificadas durante años como PAS descubran, al evaluar sus [[funciones-ejecutivas|funciones ejecutivas]] o su [[tea|camuflaje social]], que en realidad presentan TEA, [[tdah|TDAH]] o [[aacc-2e|Altas Capacidades]]."
        ]
      },
      {
        title: "Claves prácticas de regulación",
        points: [
          "Para la alexitimia: chequear primero necesidades físicas básicas (agua, comida, ruido, descanso) cuando aparece irritabilidad sin causa aparente, y usar ruedas visuales de sensaciones corporales en vez de preguntar «¿qué sientes?» en frío.",
          "Para TOC + neurodivergencia: diferenciar explícitamente en una lista «rutinas que me dan paz» (protegerlas) frente a «rituales que me dan miedo si no hago» (tratarlos gradualmente)."
        ]
      }
    ],
    studyIds: ["kinnaird-2019", "martin-2020"]
  }
];
