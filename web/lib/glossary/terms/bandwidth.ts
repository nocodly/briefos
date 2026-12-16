import type { GlossaryTerm } from '../types'

export const bandwidth: GlossaryTerm = {
  slug: 'bandwidth',
  term: 'bandwidth',
  topic: 'time',
  related: ['eta', 'circle-back', 'scope-creep'],
  updated: '2026-12-07',
  text: {
    en: {
      title: 'What does “bandwidth” mean? Meaning at work',
      description: 'On a client call, “bandwidth” means your free time and capacity, not internet speed. What “do you have bandwidth?” means and how to answer honestly.',
      short: 'On a call, “bandwidth” means how much free time and energy someone has for more work: “Do you have bandwidth?” means “Do you have time for this?”.',
      meaning: [
        'In tech, bandwidth is how much data a connection can carry. At work, people use the same word for a person: how much work they can take on right now.',
        '“Do you have the bandwidth for this?” means “Can you fit this in?”. “I don’t have the bandwidth this week” means “I am too busy this week”. “Low bandwidth” means almost no free time.',
        'For a freelancer it is a question about capacity and deadlines. Your answer sets expectations about when the work will be done.'
      ],
      clientWants: 'They want to know if you can start soon and keep their deadline, or if they should look for someone else.',
      example: [
        { who: 'client', text: 'We have a new landing page coming. Do you have bandwidth for it next week?' },
        { who: 'you', text: 'I can start on Wednesday and give it about three days. Would a first version by Monday work?', note: 'You answer with real dates instead of a plain “yes”.' },
        { who: 'client', text: 'Monday is perfect. I will send the details today.' }
      ],
      answers: [
        { say: 'Yes, I have bandwidth from Wednesday. I can deliver by Monday.', note: 'Say when you can start and finish.' },
        { say: 'This week is full, but I have bandwidth from the 15th.', note: 'An honest “not now” with a date.' },
        { say: 'I can take it if we move the other task to next week. Which is the priority?', note: 'Let the client choose between tasks.' }
      ],
      avoid: [
        'Thinking the client is asking about your internet connection.',
        'Saying “yes” when you are full and then missing the deadline.',
        'Answering “maybe” with no dates: the client cannot plan with it.'
      ],
      faq: [
        { q: 'Is “bandwidth” about internet or time?', a: 'Both meanings exist. On a client call about work, it almost always means time and capacity.' },
        { q: 'How do I say no politely?', a: '“I don’t have the bandwidth this week, but I can start on the 15th.” Always add when you could do it.' },
        { q: 'What does “limited bandwidth” mean?', a: 'Someone is busy and can only do a little extra work.' }
      ]
    },
    es: {
      title: '¿Qué significa “bandwidth”? Significado y respuestas',
      description: 'En una llamada, “bandwidth” es tu tiempo y capacidad libres, no la velocidad de internet. Qué significa “do you have bandwidth?” y cómo responder bien.',
      short: 'En una llamada, “bandwidth” significa cuánto tiempo y energía libres tiene alguien para más trabajo: “Do you have bandwidth?” es “¿Tienes tiempo para esto?”.',
      meaning: [
        'En tecnología, bandwidth es el ancho de banda: cuántos datos pasan por una conexión. En el trabajo se usa la misma palabra para una persona: cuánto trabajo puede asumir ahora.',
        '“Do you have the bandwidth for this?” significa “¿Te da el tiempo para esto?”. “I don’t have the bandwidth this week” es “Esta semana estoy a tope”. “Low bandwidth” es casi sin tiempo libre.',
        'Para un freelancer es una pregunta sobre capacidad y plazos. Tu respuesta marca lo que el cliente espera sobre cuándo estará listo el trabajo.'
      ],
      clientWants: 'Quiere saber si puedes empezar pronto y cumplir su plazo, o si debe buscar a otra persona.',
      example: [
        { who: 'client', text: 'We have a new landing page coming. Do you have bandwidth for it next week?', note: 'Viene una landing nueva. ¿Tienes tiempo para ella la semana que viene?' },
        { who: 'you', text: 'I can start on Wednesday and give it about three days. Would a first version by Monday work?', note: 'Respondes con fechas reales en lugar de un simple “sí”.' },
        { who: 'client', text: 'Monday is perfect. I will send the details today.', note: 'El lunes es perfecto. Hoy te mando los detalles.' }
      ],
      answers: [
        { say: 'Yes, I have bandwidth from Wednesday. I can deliver by Monday.', note: 'Di cuándo empiezas y cuándo entregas.' },
        { say: 'This week is full, but I have bandwidth from the 15th.', note: 'Un “ahora no” honesto, con fecha.' },
        { say: 'I can take it if we move the other task to next week. Which is the priority?', note: 'Deja que el cliente elija qué va primero.' }
      ],
      avoid: [
        'Pensar que el cliente pregunta por tu conexión a internet.',
        'Decir “yes” cuando estás lleno de trabajo y luego no cumplir el plazo.',
        'Responder “maybe” sin fechas: el cliente no puede planificar así.'
      ],
      faq: [
        { q: '¿“Bandwidth” es internet o tiempo?', a: 'Tiene los dos significados. En una llamada sobre trabajo, casi siempre habla de tiempo y capacidad.' },
        { q: '¿Cómo digo que no con educación?', a: '“I don’t have the bandwidth this week, but I can start on the 15th.” Añade siempre cuándo sí podrías.' },
        { q: '¿Qué significa “limited bandwidth”?', a: 'Que la persona está ocupada y solo puede hacer un poco de trabajo extra.' }
      ]
    },
    pt: {
      title: 'O que significa “bandwidth”? Significado e respostas',
      description: 'Numa chamada, “bandwidth” é o seu tempo e capacidade livres, não a velocidade da internet. O que “do you have bandwidth?” quer dizer e como responder bem.',
      short: 'Numa chamada, “bandwidth” significa quanto tempo e energia livres alguém tem para mais trabalho: “Do you have bandwidth?” é “Você tem tempo para isso?”.',
      meaning: [
        'Em tecnologia, bandwidth é a largura de banda: quantos dados passam por uma conexão. No trabalho, a mesma palavra é usada para uma pessoa: quanto trabalho ela consegue assumir agora.',
        '“Do you have the bandwidth for this?” quer dizer “Você consegue encaixar isso?”. “I don’t have the bandwidth this week” é “Estou sem tempo esta semana”. “Low bandwidth” é quase sem tempo livre.',
        'Para um freelancer é uma pergunta sobre capacidade e prazos. Sua resposta define o que o cliente espera sobre quando o trabalho fica pronto.'
      ],
      clientWants: 'Ele quer saber se você pode começar logo e cumprir o prazo, ou se deve procurar outra pessoa.',
      example: [
        { who: 'client', text: 'We have a new landing page coming. Do you have bandwidth for it next week?', note: 'Vem uma landing page nova. Você tem tempo para ela na semana que vem?' },
        { who: 'you', text: 'I can start on Wednesday and give it about three days. Would a first version by Monday work?', note: 'Você responde com datas reais em vez de um simples “sim”.' },
        { who: 'client', text: 'Monday is perfect. I will send the details today.', note: 'Segunda está perfeito. Mando os detalhes hoje.' }
      ],
      answers: [
        { say: 'Yes, I have bandwidth from Wednesday. I can deliver by Monday.', note: 'Diga quando começa e quando entrega.' },
        { say: 'This week is full, but I have bandwidth from the 15th.', note: 'Um “agora não” honesto, com data.' },
        { say: 'I can take it if we move the other task to next week. Which is the priority?', note: 'Deixe o cliente escolher o que vem primeiro.' }
      ],
      avoid: [
        'Achar que o cliente está perguntando da sua conexão de internet.',
        'Dizer “yes” quando está lotado e depois perder o prazo.',
        'Responder “maybe” sem datas: o cliente não consegue planejar assim.'
      ],
      faq: [
        { q: '“Bandwidth” é internet ou tempo?', a: 'Tem os dois sentidos. Numa chamada sobre trabalho, quase sempre fala de tempo e capacidade.' },
        { q: 'Como dizer não com educação?', a: '“I don’t have the bandwidth this week, but I can start on the 15th.” Sempre diga quando você poderia.' },
        { q: 'O que significa “limited bandwidth”?', a: 'Que a pessoa está ocupada e só consegue fazer um pouco de trabalho extra.' }
      ]
    }
  }
}
