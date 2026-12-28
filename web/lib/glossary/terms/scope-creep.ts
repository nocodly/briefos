import type { GlossaryTerm } from '../types'

export const scopeCreep: GlossaryTerm = {
  slug: 'scope-creep',
  term: 'scope creep',
  topic: 'scope',
  related: ['change-request', 'out-of-scope', 'deliverables', 'ballpark'],
  updated: '2026-12-04',
  text: {
    en: {
      title: 'What is “scope creep”? Meaning and how to answer',
      description: '“Scope creep” is when a project keeps growing beyond what was agreed, without more time or money. How to spot it on a call and what to say.',
      short: '“Scope creep” is when a project slowly grows beyond what you agreed, while the price and the deadline stay the same.',
      meaning: [
        'The “scope” is everything you agreed to do: the pages, the features, the number of revisions. “Creep” means it grows little by little.',
        'It usually starts with small requests: “one more page”, “a quick change”, “can you also…”. Each one looks small. Together they can double your work for the same money.',
        'When a client says “that’s scope creep”, they admit the request is extra. When you say it, you politely point out that it is outside the agreement.'
      ],
      clientWants: 'More value from the same budget. Often they don’t notice that the request is new work: a clear, friendly answer usually solves it.',
      example: [
        { who: 'client', text: 'Can we also add a mobile app? It’s just a small change request, right?' },
        { who: 'you', text: 'Happy to help. It’s outside the current scope, so I’ll send a separate quote today.', note: 'You say yes to the client, not to free work.' },
        { who: 'client', text: 'Fair enough. Send it.' }
      ],
      answers: [
        { say: 'Good idea. It’s not in the current scope, so let me send you a quote for it.', note: 'Positive, but clear that it costs extra.' },
        { say: 'We can add it in phase two, after we launch what we agreed.', note: 'Move it to later instead of saying no.' },
        { say: 'If we add this, the deadline moves by one week. Is that OK?', note: 'Show the trade-off in time.' }
      ],
      avoid: [
        'Saying “sure, no problem” to every “small” request.',
        'Starting without a written list of what is included.',
        'Getting angry: most clients don’t see it as extra until you explain.'
      ],
      faq: [
        { q: 'How do you prevent scope creep as a freelancer?', a: 'Write down what is included and how many revisions, agree on it before you start, and quote every new request separately.' },
        { q: 'What is a change request?', a: 'A formal request to change or add something to the agreed scope. It usually comes with a new price or deadline.' },
        { q: 'Is scope creep always bad?', a: 'No, if it is paid. New requests can be good business when you quote them.' }
      ]
    },
    es: {
      title: '¿Qué es “scope creep”? Significado y cómo responder',
      description: '“Scope creep” es cuando un proyecto crece más allá de lo acordado sin más tiempo ni dinero. Cómo detectarlo en una llamada y qué responder al cliente.',
      short: '“Scope creep” es cuando un proyecto crece poco a poco más allá de lo acordado, mientras el precio y el plazo siguen iguales.',
      meaning: [
        'El “scope” (alcance) es todo lo que acordaste hacer: las páginas, las funciones, el número de revisiones. “Creep” significa que crece poco a poco.',
        'Suele empezar con pedidos pequeños: “una página más”, “un cambio rápido”, “¿puedes también…?”. Cada uno parece poco. Juntos pueden duplicar tu trabajo por el mismo dinero.',
        'Cuando el cliente dice “that’s scope creep”, reconoce que el pedido es extra. Cuando lo dices tú, señalas con educación que está fuera del acuerdo.'
      ],
      clientWants: 'Más valor con el mismo presupuesto. Muchas veces no se da cuenta de que es trabajo nuevo: una respuesta clara y amable suele resolverlo.',
      example: [
        { who: 'client', text: 'Can we also add a mobile app? It’s just a small change request, right?', note: '¿Podemos añadir también una app móvil? Es solo un pequeño cambio, ¿no?' },
        { who: 'you', text: 'Happy to help. It’s outside the current scope, so I’ll send a separate quote today.', note: 'Dices sí al cliente, no al trabajo gratis.' },
        { who: 'client', text: 'Fair enough. Send it.', note: 'Me parece justo. Envíalo.' }
      ],
      answers: [
        { say: 'Good idea. It’s not in the current scope, so let me send you a quote for it.', note: 'Positivo, pero claro en que cuesta extra.' },
        { say: 'We can add it in phase two, after we launch what we agreed.', note: 'Pásalo a más adelante en vez de decir que no.' },
        { say: 'If we add this, the deadline moves by one week. Is that OK?', note: 'Muestra el impacto en el plazo.' }
      ],
      avoid: [
        'Decir “sure, no problem” a cada pedido “pequeño”.',
        'Empezar sin una lista escrita de lo que está incluido.',
        'Enfadarte: la mayoría de los clientes no lo ve como extra hasta que lo explicas.'
      ],
      faq: [
        { q: '¿Cómo evitar el scope creep como freelancer?', a: 'Escribe qué está incluido y cuántas revisiones, acuérdalo antes de empezar y presupuesta cada pedido nuevo por separado.' },
        { q: '¿Qué es un change request?', a: 'Una solicitud formal para cambiar o añadir algo al alcance acordado. Suele venir con un nuevo precio o plazo.' },
        { q: '¿El scope creep siempre es malo?', a: 'No, si se paga. Los pedidos nuevos pueden ser buen negocio si los presupuestas.' }
      ]
    },
    pt: {
      title: 'O que é “scope creep”? Significado e como responder',
      description: '“Scope creep” é quando um projeto cresce além do combinado sem mais tempo nem dinheiro. Como perceber numa chamada e o que responder ao cliente.',
      short: '“Scope creep” é quando um projeto cresce aos poucos além do combinado, enquanto o preço e o prazo continuam os mesmos.',
      meaning: [
        'O “scope” (escopo) é tudo o que você combinou fazer: as páginas, as funcionalidades, o número de revisões. “Creep” significa que ele cresce aos poucos.',
        'Costuma começar com pedidos pequenos: “mais uma página”, “uma mudança rápida”, “você pode também…”. Cada um parece pouco. Juntos podem dobrar seu trabalho pelo mesmo valor.',
        'Quando o cliente diz “that’s scope creep”, ele admite que o pedido é extra. Quando você diz, aponta com educação que está fora do acordo.'
      ],
      clientWants: 'Mais valor com o mesmo orçamento. Muitas vezes ele não percebe que é trabalho novo: uma resposta clara e simpática costuma resolver.',
      example: [
        { who: 'client', text: 'Can we also add a mobile app? It’s just a small change request, right?', note: 'Podemos adicionar também um app? É só uma pequena mudança, certo?' },
        { who: 'you', text: 'Happy to help. It’s outside the current scope, so I’ll send a separate quote today.', note: 'Você diz sim ao cliente, não ao trabalho de graça.' },
        { who: 'client', text: 'Fair enough. Send it.', note: 'Justo. Pode enviar.' }
      ],
      answers: [
        { say: 'Good idea. It’s not in the current scope, so let me send you a quote for it.', note: 'Positivo, mas claro que custa à parte.' },
        { say: 'We can add it in phase two, after we launch what we agreed.', note: 'Deixe para depois em vez de dizer não.' },
        { say: 'If we add this, the deadline moves by one week. Is that OK?', note: 'Mostre o impacto no prazo.' }
      ],
      avoid: [
        'Dizer “sure, no problem” a cada pedido “pequeno”.',
        'Começar sem uma lista escrita do que está incluído.',
        'Ficar irritado: a maioria dos clientes não vê como extra até você explicar.'
      ],
      faq: [
        { q: 'Como evitar scope creep sendo freelancer?', a: 'Escreva o que está incluído e quantas revisões, combine antes de começar e faça orçamento de cada pedido novo à parte.' },
        { q: 'O que é um change request?', a: 'Um pedido formal para mudar ou adicionar algo ao escopo combinado. Normalmente vem com novo preço ou prazo.' },
        { q: 'Scope creep é sempre ruim?', a: 'Não, se for pago. Pedidos novos podem ser um bom negócio quando você faz o orçamento.' }
      ]
    }
  }
}
