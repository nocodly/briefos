import type { GlossaryTerm } from '../types'

export const eta: GlossaryTerm = {
  slug: 'eta',
  term: 'ETA',
  topic: 'time',
  related: ['net-30', 'scope-creep', 'bandwidth'],
  updated: '2026-12-04',
  text: {
    en: {
      title: 'What does “ETA” mean? Meaning in client calls',
      description: '“ETA” means estimated time of arrival: when you think the work will be ready. What a client means by “What’s your ETA?” and how to answer clearly.',
      short: '“ETA” stands for “estimated time of arrival”: on a project it means when you expect the work to be ready.',
      meaning: [
        'ETA comes from travel (“the plane’s ETA is 6 pm”). At work it simply means: when will it be done?',
        'It is an estimate, not a promise, but clients plan around it. A clear ETA with a day and a time builds trust much faster than “soon”.',
        'You say it letter by letter: “E-T-A”.'
      ],
      clientWants: 'A date (and often a time) they can tell their team or their boss. If you are not sure, they still want a range and what it depends on.',
      example: [
        { who: 'client', text: 'The checkout is broken. What’s your ETA on the fix?' },
        { who: 'you', text: 'I’ll have the fix ready by Thursday at noon, and we test it before the release.', note: 'A day, a time and the next step.' },
        { who: 'client', text: 'Perfect, that works.' }
      ],
      answers: [
        { say: 'My ETA is Thursday at noon.', note: 'Simple and clear.' },
        { say: 'Between Wednesday and Friday. I’ll confirm tomorrow after I check the code.', note: 'When you are not sure: give a range and a time to confirm.' },
        { say: 'The ETA depends on the content. If I get it by Monday, I can deliver on Friday.', note: 'Make the dependency clear.' }
      ],
      avoid: [
        'Answering “ASAP” or “soon”: it sounds like you don’t know.',
        'Giving the most optimistic date. Add a small buffer.',
        'Missing the ETA without warning. Tell the client early if it moves.'
      ],
      faq: [
        { q: 'What is the difference between ETA and deadline?', a: 'A deadline is the date the client needs it. An ETA is your estimate of when it will be ready.' },
        { q: 'How do you write ETA in an email?', a: '“ETA: Thursday, 12:00 (CET)”. Add the time zone if you work across countries.' },
        { q: 'What does “no ETA yet” mean?', a: 'That you cannot estimate the date yet. Say when you will be able to.' }
      ]
    },
    es: {
      title: '¿Qué significa “ETA”? Significado y ejemplos',
      description: '“ETA” significa tiempo estimado de llegada: cuándo crees que el trabajo estará listo. Qué quiere el cliente con “What’s your ETA?” y cómo responder.',
      short: '“ETA” viene de “estimated time of arrival”: en un proyecto significa cuándo crees que el trabajo estará listo.',
      meaning: [
        'ETA viene de los viajes (“el ETA del avión es a las 6”). En el trabajo significa simplemente: ¿cuándo estará hecho?',
        'Es una estimación, no una promesa, pero el cliente se organiza con ella. Un ETA claro con día y hora genera más confianza que “pronto”.',
        'Se dice letra por letra en inglés: “i-ti-ei”.'
      ],
      clientWants: 'Una fecha (y muchas veces una hora) para decírsela a su equipo o a su jefe. Si no estás seguro, quiere al menos un rango y de qué depende.',
      example: [
        { who: 'client', text: 'The checkout is broken. What’s your ETA on the fix?', note: 'El pago no funciona. ¿Para cuándo tienes el arreglo?' },
        { who: 'you', text: 'I’ll have the fix ready by Thursday at noon, and we test it before the release.', note: 'Día, hora y el siguiente paso.' },
        { who: 'client', text: 'Perfect, that works.', note: 'Perfecto, me sirve.' }
      ],
      answers: [
        { say: 'My ETA is Thursday at noon.', note: 'Simple y claro.' },
        { say: 'Between Wednesday and Friday. I’ll confirm tomorrow after I check the code.', note: 'Si no estás seguro: da un rango y cuándo lo confirmarás.' },
        { say: 'The ETA depends on the content. If I get it by Monday, I can deliver on Friday.', note: 'Deja claro de qué depende.' }
      ],
      avoid: [
        'Responder “ASAP” o “soon”: suena a que no lo sabes.',
        'Dar la fecha más optimista. Deja un pequeño margen.',
        'No cumplir el ETA sin avisar. Avisa pronto si cambia.'
      ],
      faq: [
        { q: '¿Qué diferencia hay entre ETA y deadline?', a: 'El deadline es la fecha en que el cliente lo necesita. El ETA es tu estimación de cuándo estará listo.' },
        { q: '¿Cómo se escribe ETA en un correo?', a: '“ETA: Thursday, 12:00 (CET)”. Añade la zona horaria si trabajas con otros países.' },
        { q: '¿Qué significa “no ETA yet”?', a: 'Que todavía no puedes estimar la fecha. Di cuándo podrás hacerlo.' }
      ]
    },
    pt: {
      title: 'O que significa “ETA”? Significado e exemplos',
      description: '“ETA” significa tempo estimado de chegada: quando você acha que o trabalho fica pronto. O que o cliente quer com “What’s your ETA?” e como responder.',
      short: '“ETA” vem de “estimated time of arrival”: num projeto significa quando você espera que o trabalho fique pronto.',
      meaning: [
        'ETA vem de viagens (“o ETA do avião é às 18h”). No trabalho significa simplesmente: quando vai ficar pronto?',
        'É uma estimativa, não uma promessa, mas o cliente se planeja com ela. Um ETA claro, com dia e hora, gera mais confiança do que “em breve”.',
        'Em inglês se fala letra por letra: “i-ti-ei”.'
      ],
      clientWants: 'Uma data (e muitas vezes um horário) para passar ao time ou ao chefe. Se você não tem certeza, ele quer ao menos um intervalo e do que depende.',
      example: [
        { who: 'client', text: 'The checkout is broken. What’s your ETA on the fix?', note: 'O checkout quebrou. Qual a previsão para a correção?' },
        { who: 'you', text: 'I’ll have the fix ready by Thursday at noon, and we test it before the release.', note: 'Dia, hora e o próximo passo.' },
        { who: 'client', text: 'Perfect, that works.', note: 'Perfeito, funciona para mim.' }
      ],
      answers: [
        { say: 'My ETA is Thursday at noon.', note: 'Simples e claro.' },
        { say: 'Between Wednesday and Friday. I’ll confirm tomorrow after I check the code.', note: 'Se não tiver certeza: dê um intervalo e quando vai confirmar.' },
        { say: 'The ETA depends on the content. If I get it by Monday, I can deliver on Friday.', note: 'Deixe claro do que depende.' }
      ],
      avoid: [
        'Responder “ASAP” ou “soon”: parece que você não sabe.',
        'Dar a data mais otimista. Deixe uma margem pequena.',
        'Perder o ETA sem avisar. Avise cedo se mudar.'
      ],
      faq: [
        { q: 'Qual a diferença entre ETA e deadline?', a: 'Deadline é a data em que o cliente precisa. ETA é a sua estimativa de quando vai ficar pronto.' },
        { q: 'Como escrever ETA num e-mail?', a: '“ETA: Thursday, 12:00 (CET)”. Inclua o fuso horário se trabalha com outros países.' },
        { q: 'O que significa “no ETA yet”?', a: 'Que você ainda não consegue estimar a data. Diga quando vai conseguir.' }
      ]
    }
  }
}
