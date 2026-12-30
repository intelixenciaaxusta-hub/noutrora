// Tenori_Nor — Carteles tipográficos de lectura palabra a palabra por cada pieza
// 12 rotuladores (6 piezas c/u) + 4 cápsulas (4 piezas c/u) = 88 carteles sobre fondo complementario a 180°.

(function () {
  const PART_SCENES = {
    fundamentos: {
      cap: {
        poster: true,
        text: "Un cerebro en picos no está averiado: funciona con otra arquitectura.",
        quote: "«No me falta capacidad; simplemente tengo picos muy altos y valles muy marcados.»"
      },
      nib: {
        poster: true,
        text: "Resolver lo difícil y atascarse en lo cotidiano no es falta de ganas.",
        quote: "«Puedo resolver un problema complejo en minutos y bloquearme ante un simple trámite.»"
      },
      nozzle: {
        poster: true,
        text: "La discapacidad aparece cuando un entorno rígido choca con un perfil distinto.",
        quote: "«No quiero que me arreglen ni que me idealicen: necesito un entorno donde pueda respirar.»"
      },
      body: {
        poster: true,
        text: "Las etiquetas rara vez vienen solas: los rasgos suelen solaparse.",
        quote: "«Cuando entendí cómo se cruzaban mis rasgos, por fin dejaron de parecer defectos sueltos.»"
      },
      cartridge: {
        poster: true,
        text: "Grandes fortalezas y valles ejecutivos conviven en la misma persona.",
        quote: "«Mi cabeza es especialista, no generalista; rinde distinto según lo que le pidan.»"
      },
      endcap: {
        poster: true,
        text: "Pequeños ajustes del entorno transforman el rendimiento sin coste.",
        quote: "«Con luz suave, instrucciones claras y flexibilidad hago en dos horas lo que antes me costaba el día.»"
      }
    },

    tea: {
      cap: {
        poster: true,
        text: "El espectro no es una línea: es otra forma de sentir y atender.",
        quote: "«No soy poco o mucho autista; simplemente proceso el mundo con otra intensidad.»"
      },
      nib: {
        poster: true,
        text: "Por fuera parece calma, pero por dentro vacía la batería.",
        quote: "«Me dicen que no parezco autista porque no ven todo lo que ensayo para encajar.»"
      },
      nozzle: {
        poster: true,
        text: "Luces, voces y ruido entran todos a la vez y al mismo volumen.",
        quote: "«No es que exagere con el ruido: es que no tengo botón para bajarlo.»"
      },
      body: {
        poster: true,
        text: "Casi nunca llega solo: convive con TDAH, alexitimia o TOC.",
        quote: "«A veces sé que algo me supera, pero no encuentro la palabra exacta para decir qué siento.»"
      },
      cartridge: {
        poster: true,
        text: "Toda la atención entra en un solo foco muy profundo.",
        quote: "«Cuando entro en un tema que me interesa, el resto del mundo desaparece.»"
      },
      endcap: {
        poster: true,
        text: "Dejar regularse, avisar antes y dar pausas reales ayuda.",
        quote: "«No necesito que me cambien, solo un poco de calma y que me avisen si cambia el plan.»"
      }
    },

    tdah: {
      cap: {
        poster: true,
        text: "No falta atención: la atención se guía por el interés y la emoción.",
        quote: "«Puedo pasar horas sin moverme en algo que me atrapa y no lograr empezar un correo de dos líneas.»"
      },
      nib: {
        poster: true,
        text: "El TDAH impacta por igual en niñas y niños, aunque se note distinto.",
        quote: "«Como era callada y sacaba buenas notas, nadie vio el caos que llevaba por dentro.»"
      },
      nozzle: {
        poster: true,
        text: "En adultos la hiperactividad suele mudarse hacia dentro como ruido mental.",
        quote: "«Aunque me veas quieto en la silla, mi cabeza lleva cinco pestañas abiertas a la vez.»"
      },
      body: {
        poster: true,
        text: "Suele convivir con autismo, dislexia, ansiedad o trastornos del sueño.",
        quote: "«Años tratando solo la ansiedad, cuando el origen era un TDAH sin nombre.»"
      },
      cartridge: {
        poster: true,
        text: "Tres motores independientes: funciones ejecutivas, energía y volumen emocional.",
        quote: "«No es que no quiera hacerlo: es que hoy el motor de arranque simplemente no responde.»"
      },
      endcap: {
        poster: true,
        text: "Apoyo multimodal, pasos visibles y comprensión protegen toda la vida.",
        quote: "«Cuando entendí cómo arranca mi cerebro, dejé de pelearme conmigo cada mañana.»"
      }
    },

    "aacc-2e": {
      cap: {
        poster: true,
        text: "En la doble excepcionalidad el talento tapa la dificultad y viceversa.",
        quote: "«Como sacaba notas medias, nadie vio ni mi techo ni todo lo que me costaba llegar.»"
      },
      nib: {
        poster: true,
        text: "Tener altas capacidades no garantiza buenas notas ni facilidad en todo.",
        quote: "«Si eres tan listo, ¿cómo puedes fallar en algo tan básico?, me preguntaban siempre.»"
      },
      nozzle: {
        poster: true,
        text: "La intensidad emocional y el perfeccionismo desgastan en silencio.",
        quote: "«Siento las injusticias y los errores con un volumen que a los demás les parece exagerado.»"
      },
      body: {
        poster: true,
        text: "A menudo coexiste con TDAH, TEA, dislexia o disgrafía oculta.",
        quote: "«Mi cabeza piensa a cien por hora, pero mi mano y mi agenda van a veinte.»"
      },
      cartridge: {
        poster: true,
        text: "Pensamiento en red, curiosidad rápida y asincronía entre mente y edad.",
        quote: "«Una sola pregunta me abre diez ramas conectadas antes de terminar la primera.»"
      },
      endcap: {
        poster: true,
        text: "Reto real en las fortalezas y apoyo concreto en los valles.",
        quote: "«Cuando me dejan profundizar sin castigarme por mis valles, disfruto aprendiendo otra vez.»"
      }
    },

    audhd: {
      cap: {
        poster: true,
        text: "Dos fuerzas opuestas negociando cada decisión en la misma mente.",
        quote: "«Una parte de mí suplica rutina y silencio; la otra se apaga si no hay novedad.»"
      },
      nib: {
        poster: true,
        text: "Autismo y TDAH no se excluyen: conviven en más de la mitad de los casos.",
        quote: "«Me decían que era demasiado impulsivo para ser autista y demasiado rígido para tener TDAH.»"
      },
      nozzle: {
        poster: true,
        text: "Un rasgo camufla al otro y retrasa años la comprensión real.",
        quote: "«Lo espontáneo tapa mi necesidad de orden, y mi orden tapa el agotamiento por impulsividad.»"
      },
      body: {
        poster: true,
        text: "Separar qué parte pide calma y cuál pide estímulo cambia el día a día.",
        quote: "«Cuando distingo si estoy saturado o aburrido, por fin sé qué necesito hacer.»"
      },
      cartridge: {
        poster: true,
        text: "Necesidad de predictibilidad y hambre de novedad tirando a la vez.",
        quote: "«Planifico un horario perfecto el domingo y el lunes necesito cambiarlo para poder respirar.»"
      },
      endcap: {
        poster: true,
        text: "Estructura predecible por fuera con márgenes creativos flexibles dentro.",
        quote: "«Funciono mejor con una base estable y espacio para elegir cómo hacer las cosas.»"
      }
    },

    aprendizaje: {
      cap: {
        poster: true,
        text: "La dislexia no está en los ojos ni resta inteligencia: está en el sonido del lenguaje.",
        quote: "«Entiendo ideas complejas a la primera, pero descifrar un párrafo denso me agota.»"
      },
      nib: {
        poster: true,
        text: "No consiste en ver letras al revés, sino en procesar fonemas y ritmo lector.",
        quote: "«No veo las letras bailar; lo que me cuesta es traducir cada signo a su sonido rápido.»"
      },
      nozzle: {
        poster: true,
        text: "Una misma familia abarca dislexia, TDL, discalculia y disgrafía.",
        quote: "«Sé exactamente qué quiero explicar, pero al pasarlo a papel o números se atasca.»"
      },
      body: {
        poster: true,
        text: "Frecuentemente convive con TDAH, dispraxia o altas capacidades.",
        quote: "«Durante años creyeron que no estudiaba, cuando leía tres veces más despacio que el resto.»"
      },
      cartridge: {
        poster: true,
        text: "Es una diferencia hereditaria que empieza mucho antes de aprender a leer.",
        quote: "«Desde pequeño me costaban las rimas y recordar nombres rápidos, mucho antes de los libros.»"
      },
      endcap: {
        poster: true,
        text: "Más tiempo, apoyo auditivo y tipografía limpia liberan la comprensión.",
        quote: "«Cuando escucho el texto o leo sin prisas, demuestro todo lo que realmente sé.»"
      }
    },

    dispraxia: {
      cap: {
        poster: true,
        text: "No es torpeza ni descuido: el movimiento no pasa a piloto automático.",
        quote: "«Tengo que pensar conscientemente gestos que los demás hacen sin darse cuenta.»"
      },
      nib: {
        poster: true,
        text: "No falta atención al caminar: cambian las redes que planifican el cuerpo.",
        quote: "«No es que vaya distraído; mi cerebro calcula cada paso y cada agarre en tiempo real.»"
      },
      nozzle: {
        poster: true,
        text: "Desde atar cordones hasta organizar tareas, la fatiga motora acompaña toda la vida.",
        quote: "«Al final del día estoy agotado solo de haber controlado mi cuerpo sin tirar nada.»"
      },
      body: {
        poster: true,
        text: "Se solapa muy a menudo con TDAH, autismo y dificultades del aprendizaje.",
        quote: "«Escribir a mano me dolía y me distraía tanto que no podía pensar en lo que redactaba.»"
      },
      cartridge: {
        poster: true,
        text: "Las redes fronto-cerebelosas exigen guía visual continua para cada secuencia.",
        quote: "«Si no miro mis manos al hacerlo, pierdo la referencia de dónde están.»"
      },
      endcap: {
        poster: true,
        text: "Teclado, agarres estables y tiempo sin prisas quitan el desgaste innecesario.",
        quote: "«Con un teclado y margen de tiempo, mi mente deja de pelear con mis manos.»"
      }
    },

    "tourette-misofonia": {
      cap: {
        poster: true,
        text: "Ni los tics ni la misofonía son manías voluntarias: son disparos automáticos.",
        quote: "«No lo hago para molestar; aguantar un tic duele como intentar no parpadear durante minutos.»"
      },
      nib: {
        poster: true,
        text: "Solo una minoría grita insultos y la misofonía no es ser intolerante.",
        quote: "«No es mala educación: un sonido repetitivo dispara una alarma física que no elijo.»"
      },
      nozzle: {
        poster: true,
        text: "En misofonía, un oído sano activa una respuesta involuntaria de alerta intensa.",
        quote: "«Oír masticar o un bolígrafo seguido me pone el cuerpo en modo huida al instante.»"
      },
      body: {
        poster: true,
        text: "Suelen convivir con TDAH, TOC, ansiedad y alta sensibilidad sensorial.",
        quote: "«El estrés multiplica los tics y el cansancio baja aún más mi filtro con los ruidos.»"
      },
      cartridge: {
        poster: true,
        text: "Antes del tic crece una tensión física que solo cede al liberarse.",
        quote: "«Si reprimo los tics todo el día fuera, al llegar a casa necesito soltarlos de golpe.»"
      },
      endcap: {
        poster: true,
        text: "No señalar los tics, permitir descansos y usar auriculares reduce la alerta.",
        quote: "«Cuando nadie me mira raro ni me pide que pare, la tensión baja a la mitad.»"
      }
    },

    "alexitimia-toc": {
      cap: {
        poster: true,
        text: "Dos conductas parecidas por fuera pueden tener motores opuestos por dentro.",
        quote: "«Lo que desde fuera parece frialdad o manía, por dentro es calma o puro bloqueo.»"
      },
      nib: {
        poster: true,
        text: "No encontrar palabras para lo que sientes no significa falta de empatía.",
        quote: "«Siento muchísimo por dentro, pero cuando me preguntan qué me pasa me quedo en blanco.»"
      },
      nozzle: {
        poster: true,
        text: "La rutina autista da calma; la compulsión del TOC nace de la angustia.",
        quote: "«Ordenar mis cosas me relaja, pero comprobar la puerta diez veces me deja agotado y con miedo.»"
      },
      body: {
        poster: true,
        text: "Distinguir alexitimia, TOC, autismo y alta sensibilidad evita terapias erróneas.",
        quote: "«Por fin entendí qué rituales me cuidan y cuáles me atrapan en un bucle.»"
      },
      cartridge: {
        poster: true,
        text: "En la alexitimia cuesta traducir las señales físicas del cuerpo en emociones.",
        quote: "«A veces descubro que estaba triste o furioso solo porque me duele el estómago.»"
      },
      endcap: {
        poster: true,
        text: "Empezar por señales físicas concretas y respetar rutinas que regulan ayuda.",
        quote: "«Preguntarme si tengo hambre, ruido o cansancio me ayuda más que preguntar cómo me siento.»"
      }
    },

    adicciones: {
      cap: {
        poster: true,
        text: "Muchas adicciones en neurodivergencia empiezan buscando alivio, no fiesta.",
        quote: "«No buscaba pasarlo bien: buscaba apagar el ruido mental durante un rato.»"
      },
      nib: {
        poster: true,
        text: "No es vicio ni falta de voluntad: suele ser automedicación frente a la sobrecarga.",
        quote: "«Durante años creí que era débil, cuando solo intentaba sobrevivir sin herramientas.»"
      },
      nozzle: {
        poster: true,
        text: "Pantallas, compras o sustancias ofrecen dopamina inmediata cuando todo cuesta.",
        quote: "«El móvil me daba en segundos el alivio que no conseguía apagar de ninguna otra forma.»"
      },
      body: {
        poster: true,
        text: "TDAH y autismo entran en el bucle por motores distintos que requieren respuestas distintas.",
        quote: "«Entender si consumo por impulso o para aguantar lo social lo cambió todo.»"
      },
      cartridge: {
        poster: true,
        text: "El alivio rápido calma un momento, pero alimenta más cansancio y vergüenza después.",
        quote: "«Al principio me ayudaba a socializar o dormir, hasta que la culpa pesó más que el alivio.»"
      },
      endcap: {
        poster: true,
        text: "Escucha sin culpa, apoyos reales y regular el entorno rompen el ciclo.",
        quote: "«Dejé de esconderme el día en que alguien me escuchó sin juzgarme ni sermonearme.»"
      }
    },

    entorno: {
      cap: {
        poster: true,
        text: "Lo que parece pereza o frialdad suele ser saturación y miedo a no encajar.",
        quote: "«No es que no me importes: es que estoy usando toda mi energía en seguir aquí.»"
      },
      nib: {
        poster: true,
        text: "Apartar la mirada u olvidar una fecha no significa falta de cariño.",
        quote: "«Si miro a un lado mientras hablas, te escucho mucho mejor que si fuerzo el contacto visual.»"
      },
      nozzle: {
        poster: true,
        text: "En pocos segundos los prejuicios no verbales distorsionan una intención sincera.",
        quote: "«Digo las cosas directas porque confío en ti, no porque quiera ser brusco.»"
      },
      body: {
        poster: true,
        text: "Las reglas no escritas y las indirectas desgastan la convivencia cada día.",
        quote: "«Si me dices claro qué necesitas, lo hago encantado; si lo das por supuesto, me pierdo.»"
      },
      cartridge: {
        poster: true,
        text: "Años de escuchar «eres vago» dejan una herida invisible que frena pedir ayuda.",
        quote: "«Lo que más dolió nunca fue mi cerebro, sino sentir que nadie me creía cuando decía que no podía.»"
      },
      endcap: {
        poster: true,
        text: "Comunicación clara, cero indirectas y validar el cansancio fortalecen el vínculo.",
        quote: "«Que me pregunten cómo puedo estar más cómodo vale más que mil consejos.»"
      }
    },

    organizacion: {
      cap: {
        poster: true,
        text: "Las agendas clásicas fallan cuando exigen memoria interna y funcionan a base de culpa.",
        quote: "«He comprado diez agendas preciosas y todas acabaron en blanco la segunda semana.»"
      },
      nib: {
        poster: true,
        text: "Procrastinar no es falta de disciplina: la vergüenza bloquea la corteza prefrontal.",
        quote: "«Cuanto más me insulto por no empezar, más imposible se vuelve dar el primer paso.»"
      },
      nozzle: {
        poster: true,
        text: "Sacar las tareas fuera de la cabeza convierte un muro en pasos pequeños.",
        quote: "«Si no está a la vista, para mi cerebro no existe; si lo veo en tres pasos, arranco.»"
      },
      body: {
        poster: true,
        text: "Poner palabras claras a lo que ocurre por dentro evita adivinar y saturarse.",
        quote: "«Decir en voz alta qué me bloquea me quita la mitad del peso al instante.»"
      },
      cartridge: {
        poster: true,
        text: "Pausar, comprobar el objetivo y dividir en micro-pasos entrena la mente ejecutiva.",
        quote: "«Parar treinta segundos para elegir una sola cosa me ahorra dos horas dando vueltas.»"
      },
      endcap: {
        poster: true,
        text: "Sistemas visibles, presencia ancla y autocompasión sostienen los hábitos reales.",
        quote: "«Cuando me trato como a un amigo y dejo el plan a la vista, por fin avanzo sin quemarme.»"
      }
    },

    "med-estimulantes": {
      cap: {
        poster: true,
        text: "Los estimulantes no apagan la personalidad: ayudan a sostener el foco y bajar el desgaste.",
        quote: "«No me cambiaron quién soy; simplemente bajaron el volumen del ruido en mi cabeza.»"
      },
      pellets: {
        poster: true,
        text: "Bien pautados por un especialista, protegen y reducen riesgos cotidianos.",
        quote: "«Tenía miedo de perder mi chispa, pero por primera vez puedo terminar lo que empiezo.»"
      },
      core: {
        poster: true,
        text: "Mejoran la disponibilidad de dopamina y noradrenalina en las redes ejecutivas.",
        quote: "«Sentí como si alguien por fin me pusiera gafas para ordenar los pensamientos.»"
      },
      body: {
        poster: true,
        text: "Siempre bajo seguimiento médico periódico y como parte de un apoyo integral.",
        quote: "«Con revisiones médicas y buenos hábitos, la pastilla acompaña pero no sustituye el resto.»"
      }
    },

    "med-no-estimulantes": {
      cap: {
        poster: true,
        text: "No todo tratamiento del TDAH es un estimulante: existen vías graduales y sin picos.",
        quote: "«Me dio tranquilidad saber que había alternativas suaves con buena base científica.»"
      },
      pellets: {
        poster: true,
        text: "Si un estimulante no sienta bien, el camino médico no se termina ahí.",
        quote: "«Pensé que si el primero no me iba bien no había nada más, y no era así.»"
      },
      core: {
        poster: true,
        text: "Actúan sobre la noradrenalina y los receptores alfa-2 de forma sostenida.",
        quote: "«El cambio es más lento y discreto, sin subidas ni bajadas bruscas durante el día.»"
      },
      body: {
        poster: true,
        text: "Requieren paciencia, ajuste progresivo y revisión clínica individualizada.",
        quote: "«Con seguimiento médico fuimos ajustando con calma hasta encontrar equilibrio.»"
      }
    },

    "med-tea-sueno": {
      cap: {
        poster: true,
        text: "Ninguna pastilla cura el autismo: el foco médico son síntomas concretos como el sueño.",
        quote: "«No busco dejar de ser autista; solo necesitaba poder dormir y bajar las crisis.»"
      },
      pellets: {
        poster: true,
        text: "Los fármacos no borran rasgos autistas; el apoyo real empieza por el entorno.",
        quote: "«Lo que más me ayudó fue adaptar mi día a día y cuidar el descanso con mi médica.»"
      },
      core: {
        poster: true,
        text: "Se estudian apoyos como melatonina para el ritmo circadiano o modulación en crisis graves.",
        quote: "«Dormir por fin toda la noche hizo que tolerara mucho mejor el resto del día.»"
      },
      body: {
        poster: true,
        text: "Cada decisión se valora con prudencia, sopesando beneficios y efectos secundarios.",
        quote: "«Tener información clara me ayudó a hacer mejores preguntas en la consulta.»"
      }
    },

    "med-tics-animo": {
      cap: {
        poster: true,
        text: "En tics, ansiedad y TOC, comprender y entrenar la regulación suele ser el primer paso.",
        quote: "«Entender qué disparaba mis tics y mi ansiedad ya me quitó una parte enorme del miedo.»"
      },
      pellets: {
        poster: true,
        text: "No siempre hay que empezar con fármacos fuertes: las guías priorizan la terapia.",
        quote: "«La terapia conductual me dio herramientas antes incluso de valorar medicación.»"
      },
      core: {
        poster: true,
        text: "Cuando hace falta apoyo farmacológico, se elige la vía más suave según cada perfil.",
        quote: "«Buscar un ajuste prudente me permitió aliviar la angustia sin sentirme apagado.»"
      },
      body: {
        poster: true,
        text: "Seguimiento clínico cercano y enfoque adaptado a las condiciones que conviven.",
        quote: "«Cada persona es distinta; revisar cómo me sienta cada paso marca la diferencia.»"
      }
    }
  };

  function hasPartScenes(sectionId) {
    return Boolean(PART_SCENES[sectionId]);
  }

  function renderScene(sectionId, partId = "cap") {
    const map = PART_SCENES[sectionId];
    if (!map) return null;
    return map[partId] || map.cap || null;
  }

  window.TenoriScenes = { renderScene, hasPartScenes, SCENE_IDS: Object.keys(PART_SCENES) };
})();
