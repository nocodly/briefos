import type { GlossaryTerm } from '../types'

export const touchBase: GlossaryTerm = {
  slug: 'touch-base',
  term: 'touch base',
  topic: 'meetings',
  related: ['circle-back', 'kickoff', 'eta'],
  updated: '2026-12-21',
  text: {
    en: {
      title: 'What does “touch base” mean? Meaning on calls',
      description: '“Touch base” means a short check-in to share updates. What the client means by “let’s touch base”, a call example and what to answer so you look prepared.',
      short: '“Touch base” means to make short contact to share updates: “Let’s touch base on Monday” means “Let’s have a quick check-in on Monday”.',
      meaning: [
        '“Touch base” is a friendly work phrase for a short conversation or message to check where things are. It is not a long meeting: often 10–15 minutes or a few lines in chat.',
        'You will hear “Let’s touch base next week”, “Just touching base to see how it’s going” (I’m checking how the work is going) and “I’ll touch base with the team and get back to you” (I will talk to the team quickly).',
        'For a freelancer it is a small status check. Come with a short update: what is done, what is next, and anything you need from the client.'
      ],
      clientWants: 'They want a quick update and to make sure the project is on track, without a long meeting.',
      example: [
        { who: 'client', text: 'Can we touch base on Monday to see where we are?' },
        { who: 'you', text: 'Sure. Monday at 10 works. I will have the first two screens ready and a question about the logo.', note: 'Agree on a time and say what you will show.' },
        { who: 'client', text: 'Great, talk then.' }
      ],
      answers: [
        { say: 'Sure. What time works for you on Monday?', note: 'Turn the idea into a real slot.' },
        { say: 'Quick update: the design is done, next is the mobile version.', note: 'Done, next: the best shape for a check-in.' },
        { say: 'Thanks for touching base. I need one thing from you: the final texts.', note: 'Use the check-in to ask for what blocks you.' }
      ],
      avoid: [
        'Coming to a touch-base call with nothing to show or say.',
        'Turning a quick check-in into a one-hour meeting.',
        'Ignoring a “just touching base” email: it is a polite reminder, answer it.'
      ],
      faq: [
        { q: 'Is it “touch base” or “touch bases”?', a: '“Touch base” is the usual form: “Let’s touch base.” “Touch bases” exists but is much less common.' },
        { q: 'What is the difference between “touch base” and “circle back”?', a: '“Touch base” is a short check-in to share updates. “Circle back” means returning to one specific topic later.' },
        { q: 'How do I answer “just touching base” in an email?', a: 'Give a short status and a date: “Thanks for checking in. The first draft is ready, I will send it tomorrow.”' }
      ]
    },
    es: {
      title: '¿Qué significa “touch base”? Significado y uso',
      description: '“Touch base” es un contacto breve para ponerse al día. Qué quiere decir el cliente con “let’s touch base”, un ejemplo de llamada y qué responder.',
      short: '“Touch base” significa contactarse brevemente para ponerse al día: “Let’s touch base on Monday” es “Hablemos un momento el lunes para ver cómo va”.',
      meaning: [
        '“Touch base” es una frase amable del trabajo para una conversación o un mensaje corto y ver en qué punto está todo. No es una reunión larga: muchas veces son 10–15 minutos o unas líneas por chat.',
        'Vas a oír “Let’s touch base next week” (hablemos la semana que viene), “Just touching base to see how it’s going” (te escribo para ver cómo va) y “I’ll touch base with the team and get back to you” (lo hablo rápido con el equipo y te respondo).',
        'Para un freelancer es un pequeño control de avance. Llega con un resumen corto: qué está hecho, qué sigue y qué necesitas del cliente.'
      ],
      clientWants: 'Quiere una actualización rápida y asegurarse de que el proyecto va bien, sin una reunión larga.',
      example: [
        { who: 'client', text: 'Can we touch base on Monday to see where we are?', note: '¿Hablamos el lunes para ver cómo vamos?' },
        { who: 'you', text: 'Sure. Monday at 10 works. I will have the first two screens ready and a question about the logo.', note: 'Acuerda la hora y di qué vas a mostrar.' },
        { who: 'client', text: 'Great, talk then.', note: 'Genial, hablamos entonces.' }
      ],
      answers: [
        { say: 'Sure. What time works for you on Monday?', note: 'Convierte la idea en un horario concreto.' },
        { say: 'Quick update: the design is done, next is the mobile version.', note: 'Hecho y siguiente: el mejor formato para un check-in.' },
        { say: 'Thanks for touching base. I need one thing from you: the final texts.', note: 'Aprovecha para pedir lo que te frena.' }
      ],
      avoid: [
        'Llegar a la llamada sin nada que mostrar ni contar.',
        'Convertir un check-in rápido en una reunión de una hora.',
        'Ignorar un correo “just touching base”: es un recordatorio amable, respóndelo.'
      ],
      faq: [
        { q: '¿Se dice “touch base” o “touch bases”?', a: 'Lo normal es “touch base”: “Let’s touch base.” “Touch bases” existe, pero se usa mucho menos.' },
        { q: '¿Qué diferencia hay entre “touch base” y “circle back”?', a: '“Touch base” es un contacto corto para ponerse al día. “Circle back” es volver más tarde a un tema concreto.' },
        { q: '¿Cómo respondo a “just touching base” en un correo?', a: 'Con un estado corto y una fecha: “Thanks for checking in. The first draft is ready, I will send it tomorrow.” (el primer borrador está listo, lo envío mañana).' }
      ]
    },
    pt: {
      title: 'O que significa “touch base”? Significado e uso',
      description: '“Touch base” é um contato rápido para atualizar o andamento. O que o cliente quer dizer com “let’s touch base”, exemplo de chamada e o que responder.',
      short: '“Touch base” significa fazer um contato rápido para trocar novidades: “Let’s touch base on Monday” é “Vamos falar rapidinho na segunda para ver como está”.',
      meaning: [
        '“Touch base” é uma expressão simpática do trabalho para uma conversa ou mensagem curta para ver em que pé estão as coisas. Não é uma reunião longa: muitas vezes são 10–15 minutos ou algumas linhas no chat.',
        'Você vai ouvir “Let’s touch base next week” (vamos conversar semana que vem), “Just touching base to see how it’s going” (só passando para ver como está indo) e “I’ll touch base with the team and get back to you” (vou falar rápido com o time e te retorno).',
        'Para o freelancer é um pequeno ponto de controle. Chegue com um resumo curto: o que está pronto, o que vem depois e o que você precisa do cliente.'
      ],
      clientWants: 'Ele quer uma atualização rápida e ter certeza de que o projeto está no caminho, sem reunião longa.',
      example: [
        { who: 'client', text: 'Can we touch base on Monday to see where we are?', note: 'Podemos conversar na segunda para ver em que pé estamos?' },
        { who: 'you', text: 'Sure. Monday at 10 works. I will have the first two screens ready and a question about the logo.', note: 'Combine o horário e diga o que vai mostrar.' },
        { who: 'client', text: 'Great, talk then.', note: 'Ótimo, até lá.' }
      ],
      answers: [
        { say: 'Sure. What time works for you on Monday?', note: 'Transforme a ideia num horário de verdade.' },
        { say: 'Quick update: the design is done, next is the mobile version.', note: 'Pronto e próximo passo: o melhor formato para um check-in.' },
        { say: 'Thanks for touching base. I need one thing from you: the final texts.', note: 'Aproveite para pedir o que está te travando.' }
      ],
      avoid: [
        'Chegar na conversa sem nada para mostrar ou contar.',
        'Transformar um check-in rápido numa reunião de uma hora.',
        'Ignorar um e-mail “just touching base”: é um lembrete educado, responda.'
      ],
      faq: [
        { q: 'É “touch base” ou “touch bases”?', a: 'O normal é “touch base”: “Let’s touch base.” “Touch bases” existe, mas é bem menos usado.' },
        { q: 'Qual a diferença entre “touch base” e “circle back”?', a: '“Touch base” é um contato curto para trocar novidades. “Circle back” é voltar depois a um assunto específico.' },
        { q: 'Como responder a “just touching base” num e-mail?', a: 'Com um status curto e uma data: “Thanks for checking in. The first draft is ready, I will send it tomorrow.” (o primeiro rascunho está pronto, envio amanhã).' }
      ]
    }
  }
}
