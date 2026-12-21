import type { GlossaryTerm } from '../types'

export const circleBack: GlossaryTerm = {
  slug: 'circle-back',
  term: 'circle back',
  topic: 'meetings',
  related: ['touch-base', 'bandwidth', 'eta', 'ballpark'],
  updated: '2026-12-07',
  text: {
    en: {
      title: 'What does “circle back” mean? Meaning on calls',
      description: '“Circle back” means to come back to a topic later. What the client means by “let’s circle back”, a call example and what to answer so nothing is forgotten.',
      short: '“Circle back” means to return to a topic later: “Let’s circle back on the price” means “Let’s talk about the price again later”.',
      meaning: [
        '“Circle back” is a common meeting phrase. Someone wants to stop talking about a topic now and come back to it at another time: later in the call, in an email, or at the next meeting.',
        'You will hear “Let’s circle back on this”, “I’ll circle back with you on Friday” (I will contact you again on Friday) and “Can we circle back to the budget?” (can we return to the budget now?).',
        'Sometimes it is a polite way to avoid a decision. For a freelancer the danger is that an important topic, like price or deadline, stays open and nobody comes back to it.'
      ],
      clientWants: 'They want to move on now: they need more information, need to ask someone else, or are not ready to decide.',
      example: [
        { who: 'client', text: 'Let’s circle back on the timeline once I talk to my team.' },
        { who: 'you', text: 'Sure. Shall we circle back on Thursday? I will send you a short summary today so we have the open points in writing.', note: 'You agree, but set a date and put it in writing.' },
        { who: 'client', text: 'Thursday works. Thanks for the summary.' }
      ],
      answers: [
        { say: 'Sure. When should we circle back, Thursday?', note: 'Turn “later” into a date.' },
        { say: 'Of course. I will email you the open questions today.', note: 'A written follow-up keeps the topic alive.' },
        { say: 'Before we move on, can we agree on the deadline? We can circle back on the rest.', note: 'Close the most important point now.' }
      ],
      avoid: [
        'Thinking the topic is decided: “circle back” means it is still open.',
        'Waiting for the client to come back on their own: follow up yourself.',
        'Starting work on an open point (price, scope) before it is agreed.'
      ],
      faq: [
        { q: 'Is “circle back” rude?', a: 'No, it is neutral and very common in meetings. Some people find it overused, but it is not impolite.' },
        { q: 'What is the difference between “circle back” and “follow up”?', a: 'Very close. “Circle back” stresses returning to a topic; “follow up” is contacting someone again after a meeting.' },
        { q: 'How do I use it in an email?', a: '“Just circling back on the quote I sent last week. Do you have any questions?” It is a polite reminder.' }
      ]
    },
    es: {
      title: '¿Qué significa “circle back”? Significado y uso',
      description: '“Circle back” es volver a un tema más tarde. Qué quiere decir el cliente con “let’s circle back”, un ejemplo de llamada y qué responder para que nada se olvide.',
      short: '“Circle back” significa volver a un tema más adelante: “Let’s circle back on the price” es “Hablemos del precio más tarde”.',
      meaning: [
        '“Circle back” es una frase muy común en reuniones. Alguien quiere dejar un tema por ahora y retomarlo en otro momento: más tarde en la llamada, por correo o en la próxima reunión.',
        'Vas a oír “Let’s circle back on this” (lo retomamos después), “I’ll circle back with you on Friday” (te vuelvo a escribir el viernes) y “Can we circle back to the budget?” (¿volvemos al tema del presupuesto?).',
        'A veces es una forma educada de no decidir. Para un freelancer el peligro es que un tema importante, como el precio o el plazo, quede abierto y nadie lo retome.'
      ],
      clientWants: 'Quiere avanzar ahora: le falta información, necesita consultarlo con alguien o todavía no está listo para decidir.',
      example: [
        { who: 'client', text: 'Let’s circle back on the timeline once I talk to my team.', note: 'Retomemos el tema de los plazos cuando hable con mi equipo.' },
        { who: 'you', text: 'Sure. Shall we circle back on Thursday? I will send you a short summary today so we have the open points in writing.', note: 'Aceptas, pero pones una fecha y lo dejas por escrito.' },
        { who: 'client', text: 'Thursday works. Thanks for the summary.', note: 'El jueves me va bien. Gracias por el resumen.' }
      ],
      answers: [
        { say: 'Sure. When should we circle back, Thursday?', note: 'Convierte “más tarde” en una fecha.' },
        { say: 'Of course. I will email you the open questions today.', note: 'Un correo de seguimiento mantiene vivo el tema.' },
        { say: 'Before we move on, can we agree on the deadline? We can circle back on the rest.', note: 'Cierra ahora el punto más importante.' }
      ],
      avoid: [
        'Creer que el tema ya está decidido: “circle back” significa que sigue abierto.',
        'Esperar a que el cliente vuelva solo: haz tú el seguimiento.',
        'Empezar a trabajar en un punto abierto (precio, alcance) antes de acordarlo.'
      ],
      faq: [
        { q: '¿“Circle back” es de mala educación?', a: 'No, es neutral y muy común en reuniones. A algunas personas les parece una muletilla, pero no es descortés.' },
        { q: '¿Qué diferencia hay entre “circle back” y “follow up”?', a: 'Son muy parecidas. “Circle back” pone el foco en volver a un tema; “follow up” es contactar de nuevo a alguien después de una reunión.' },
        { q: '¿Cómo se usa en un correo?', a: '“Just circling back on the quote I sent last week. Do you have any questions?” Es un recordatorio amable sobre la cotización.' }
      ]
    },
    pt: {
      title: 'O que significa “circle back”? Significado e uso',
      description: '“Circle back” é voltar a um assunto mais tarde. O que o cliente quer dizer com “let’s circle back”, um exemplo de chamada e o que responder para nada se perder.',
      short: '“Circle back” significa voltar a um assunto depois: “Let’s circle back on the price” é “Vamos falar do preço mais tarde”.',
      meaning: [
        '“Circle back” é uma expressão muito comum em reuniões. Alguém quer deixar um assunto de lado agora e retomar em outro momento: mais tarde na chamada, por e-mail ou na próxima reunião.',
        'Você vai ouvir “Let’s circle back on this” (a gente retoma depois), “I’ll circle back with you on Friday” (te procuro de novo na sexta) e “Can we circle back to the budget?” (podemos voltar ao orçamento?).',
        'Às vezes é um jeito educado de não decidir. Para um freelancer o perigo é um assunto importante, como preço ou prazo, ficar em aberto e ninguém voltar a ele.'
      ],
      clientWants: 'Ele quer seguir em frente agora: falta informação, precisa consultar alguém ou ainda não está pronto para decidir.',
      example: [
        { who: 'client', text: 'Let’s circle back on the timeline once I talk to my team.', note: 'Vamos retomar o cronograma depois que eu falar com o meu time.' },
        { who: 'you', text: 'Sure. Shall we circle back on Thursday? I will send you a short summary today so we have the open points in writing.', note: 'Você concorda, mas marca uma data e deixa tudo por escrito.' },
        { who: 'client', text: 'Thursday works. Thanks for the summary.', note: 'Quinta funciona. Obrigado pelo resumo.' }
      ],
      answers: [
        { say: 'Sure. When should we circle back, Thursday?', note: 'Transforme “depois” numa data.' },
        { say: 'Of course. I will email you the open questions today.', note: 'Um e-mail de acompanhamento mantém o assunto vivo.' },
        { say: 'Before we move on, can we agree on the deadline? We can circle back on the rest.', note: 'Feche agora o ponto mais importante.' }
      ],
      avoid: [
        'Achar que o assunto está decidido: “circle back” quer dizer que continua em aberto.',
        'Esperar o cliente voltar sozinho: faça você o acompanhamento.',
        'Começar a trabalhar num ponto em aberto (preço, escopo) antes de combinar.'
      ],
      faq: [
        { q: '“Circle back” é falta de educação?', a: 'Não, é neutro e muito comum em reuniões. Algumas pessoas acham que é usado demais, mas não é grosseiro.' },
        { q: 'Qual a diferença entre “circle back” e “follow up”?', a: 'São bem parecidos. “Circle back” foca em voltar a um assunto; “follow up” é procurar alguém de novo depois de uma reunião.' },
        { q: 'Como usar num e-mail?', a: '“Just circling back on the quote I sent last week. Do you have any questions?” É um lembrete educado sobre o orçamento enviado.' }
      ]
    }
  }
}
