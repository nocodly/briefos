import type { GlossaryTerm } from '../types'

export const ballpark: GlossaryTerm = {
  slug: 'ballpark',
  term: 'ballpark',
  topic: 'money',
  related: ['scope-creep', 'net-30', 'bandwidth'],
  updated: '2026-12-07',
  text: {
    en: {
      title: 'What does “ballpark” mean? Meaning and answers',
      description: '“Ballpark” means a rough estimate, not a final price. What a client wants when they ask for a ballpark, a call example and what to answer safely.',
      short: '“Ballpark” means a rough estimate: the client wants an approximate price or time, not an exact final number.',
      meaning: [
        'A “ballpark figure” or “ballpark estimate” is a rough number. “Can you give me a ballpark?” means “About how much will it cost?” or “About how long will it take?”.',
        '“In the ballpark” means close enough: “$2,000 is in the ballpark of our budget.” “Not in the same ballpark” means very different.',
        'For a freelancer the risk is simple: a number you say on a call is often remembered as a promise. Give a range and say what it depends on.'
      ],
      clientWants: 'They want to know quickly if you fit their budget before they spend more time. They do not expect a detailed quote yet.',
      example: [
        { who: 'client', text: 'Before we go deeper, can you give me a ballpark for the whole website?' },
        { who: 'you', text: 'Roughly $1,500 to $2,500, depending on the number of pages and the integrations. I will send an exact quote after I see the full brief.', note: 'A range plus what it depends on, and a written quote later.' },
        { who: 'client', text: 'OK, that is in the ballpark. Let me send you the brief.' }
      ],
      answers: [
        { say: 'Ballpark, somewhere between $X and $Y. I will confirm in writing.', note: 'A range, and the final price comes later.' },
        { say: 'It depends mostly on Z. Can I ask two quick questions first?', note: 'Buy time to understand the scope.' },
        { say: 'What budget range do you have in mind?', note: 'Let the client say a number first if you can.' }
      ],
      avoid: [
        'Saying one exact number that the client will treat as a fixed price.',
        'Answering “I do not know” with no range at all: it sounds unprepared.',
        'Giving a range so wide (“$500 to $10,000”) that it does not help the client.'
      ],
      faq: [
        { q: 'Is a ballpark price binding?', a: 'No, it is a rough estimate. But clients remember it, so say clearly that the final price comes in a written quote.' },
        { q: 'What is the difference between a ballpark and a quote?', a: 'A ballpark is a quick approximate number on a call. A quote is a written, exact price for an agreed scope.' },
        { q: 'What does “in the same ballpark” mean?', a: 'Similar or close. “Your price is in the same ballpark as the others” means it is about the same.' }
      ]
    },
    es: {
      title: '¿Qué significa “ballpark”? Significado y respuestas',
      description: '“Ballpark” es una estimación aproximada, no un precio final. Qué busca el cliente cuando te pide un ballpark, un ejemplo y qué responder sin riesgos.',
      short: '“Ballpark” significa una estimación aproximada: el cliente quiere un precio o un plazo más o menos, no un número final exacto.',
      meaning: [
        'Un “ballpark figure” o “ballpark estimate” es un número aproximado. “Can you give me a ballpark?” quiere decir “¿Más o menos cuánto costaría?” o “¿Más o menos cuánto tardarías?”.',
        '“In the ballpark” significa que está cerca: “$2,000 is in the ballpark of our budget” (2000 dólares encaja más o menos en nuestro presupuesto). “Not in the same ballpark” significa muy distinto.',
        'Para un freelancer el riesgo es claro: el número que dices en la llamada muchas veces se recuerda como una promesa. Da un rango y explica de qué depende.'
      ],
      clientWants: 'Quiere saber rápido si encajas en su presupuesto antes de invertir más tiempo. Todavía no espera una cotización detallada.',
      example: [
        { who: 'client', text: 'Before we go deeper, can you give me a ballpark for the whole website?', note: 'Antes de entrar en detalles, ¿me das un precio aproximado por todo el sitio?' },
        { who: 'you', text: 'Roughly $1,500 to $2,500, depending on the number of pages and the integrations. I will send an exact quote after I see the full brief.', note: 'Un rango, de qué depende y la cotización exacta después, por escrito.' },
        { who: 'client', text: 'OK, that is in the ballpark. Let me send you the brief.', note: 'Bien, eso encaja más o menos. Te mando el brief.' }
      ],
      answers: [
        { say: 'Ballpark, somewhere between $X and $Y. I will confirm in writing.', note: 'Un rango, y el precio final lo confirmas después.' },
        { say: 'It depends mostly on Z. Can I ask two quick questions first?', note: 'Ganas tiempo para entender el alcance.' },
        { say: 'What budget range do you have in mind?', note: 'Si puedes, deja que el cliente diga una cifra primero.' }
      ],
      avoid: [
        'Decir un solo número exacto que el cliente tomará como precio cerrado.',
        'Responder “I do not know” sin dar ningún rango: suena a falta de preparación.',
        'Dar un rango tan amplio (“$500 to $10,000”) que no le sirve al cliente.'
      ],
      faq: [
        { q: '¿Un precio “ballpark” es un compromiso?', a: 'No, es una estimación. Pero el cliente lo recuerda, así que aclara que el precio final va en una cotización por escrito.' },
        { q: '¿Qué diferencia hay entre un ballpark y un quote?', a: 'El ballpark es un número aproximado que das en la llamada. El quote es el precio exacto y por escrito para un alcance acordado.' },
        { q: '¿Qué significa “in the same ballpark”?', a: 'Parecido o cercano. “Your price is in the same ballpark as the others” quiere decir que tu precio es similar al de los demás.' }
      ]
    },
    pt: {
      title: 'O que significa “ballpark”? Significado e respostas',
      description: '“Ballpark” é uma estimativa aproximada, não o preço final. O que o cliente quer quando pede um ballpark, um exemplo de chamada e o que responder com segurança.',
      short: '“Ballpark” significa uma estimativa aproximada: o cliente quer um preço ou prazo por alto, não um número final exato.',
      meaning: [
        'Um “ballpark figure” ou “ballpark estimate” é um número aproximado. “Can you give me a ballpark?” quer dizer “Mais ou menos quanto vai custar?” ou “Mais ou menos quanto tempo leva?”.',
        '“In the ballpark” significa que está perto: “$2,000 is in the ballpark of our budget” (2 mil dólares cabe mais ou menos no nosso orçamento). “Not in the same ballpark” quer dizer bem diferente.',
        'Para um freelancer o risco é simples: o número que você fala na chamada muitas vezes vira promessa na cabeça do cliente. Dê uma faixa e diga do que ela depende.'
      ],
      clientWants: 'Ele quer saber rápido se você cabe no orçamento antes de gastar mais tempo. Ainda não espera um orçamento detalhado.',
      example: [
        { who: 'client', text: 'Before we go deeper, can you give me a ballpark for the whole website?', note: 'Antes de entrar nos detalhes, você me dá um valor aproximado pelo site todo?' },
        { who: 'you', text: 'Roughly $1,500 to $2,500, depending on the number of pages and the integrations. I will send an exact quote after I see the full brief.', note: 'Uma faixa, do que ela depende e o orçamento exato depois, por escrito.' },
        { who: 'client', text: 'OK, that is in the ballpark. Let me send you the brief.', note: 'Ok, está dentro do esperado. Vou te mandar o briefing.' }
      ],
      answers: [
        { say: 'Ballpark, somewhere between $X and $Y. I will confirm in writing.', note: 'Uma faixa, e o preço final você confirma depois.' },
        { say: 'It depends mostly on Z. Can I ask two quick questions first?', note: 'Você ganha tempo para entender o escopo.' },
        { say: 'What budget range do you have in mind?', note: 'Se der, deixe o cliente falar um número primeiro.' }
      ],
      avoid: [
        'Falar um número exato que o cliente vai tratar como preço fechado.',
        'Responder “I do not know” sem nenhuma faixa: parece falta de preparo.',
        'Dar uma faixa tão larga (“$500 to $10,000”) que não ajuda o cliente.'
      ],
      faq: [
        { q: 'Um preço “ballpark” é um compromisso?', a: 'Não, é uma estimativa. Mas o cliente lembra dele, então deixe claro que o preço final vem num orçamento por escrito.' },
        { q: 'Qual a diferença entre ballpark e quote?', a: 'O ballpark é um número aproximado dito na chamada. O quote é o preço exato, por escrito, para um escopo combinado.' },
        { q: 'O que significa “in the same ballpark”?', a: 'Parecido ou próximo. “Your price is in the same ballpark as the others” quer dizer que seu preço é parecido com o dos outros.' }
      ]
    }
  }
}
