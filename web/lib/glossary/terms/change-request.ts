import type { GlossaryTerm } from '../types'

export const changeRequest: GlossaryTerm = {
  slug: 'change-request',
  term: 'change request',
  topic: 'scope',
  related: ['out-of-scope', 'scope-creep', 'sign-off'],
  updated: '2026-12-28',
  text: {
    en: {
      title: 'What is a “change request”? Meaning and example',
      description: 'A change request asks to change work you already agreed on. What the client means, what to write in it, a call example and how to answer with a price.',
      short: 'A change request is a request to change or add something after the work was agreed, usually with a new price, a new deadline or both.',
      meaning: [
        'You and the client agreed on a scope: five pages, two revisions, a date. Later the client wants something different. That is a change request, often shortened to “CR” in bigger companies.',
        'It can be a formal document with a number and a signature, or just a short message: what changes, how much it costs, how it moves the deadline. For most freelance projects the short message is enough, as long as the client answers “approved” in writing.',
        'A change request is not a problem. It is the clean way to say yes to new work. Without it, the same requests turn into scope creep: more work for the same money.'
      ],
      clientWants: 'They want something new or different and need to know three things before they decide: is it possible, what does it cost, and does the launch date move.',
      example: [
        { who: 'client', text: 'We’d like to swap the contact form for a booking calendar. Do you need a change request for that?' },
        { who: 'you', text: 'Yes, a short one. I’ll send you the price and the new date today, and I’ll start once you approve it.', note: 'You agree to the idea and set the order: price first, work second.' },
        { who: 'client', text: 'Great, send it over and I’ll approve it this afternoon.' }
      ],
      answers: [
        { say: 'Sure, we can do that. Let me check how it affects the price and the deadline.', note: 'Friendly, and you don’t promise a number on the spot.' },
        { say: 'I’ll write it up as a change request so we both have it in writing.', note: 'Explains the paperwork as help, not as a barrier.' },
        { say: 'This one is small, so I’ll include it. The next changes will be quoted separately.', note: 'If you give something for free, say that it is an exception.' }
      ],
      avoid: [
        'Starting the change before the client confirms the price in writing.',
        'Sending only the price and forgetting to say that the deadline moves too.',
        'Treating a bug in your own work as a change request: fixing it is part of the job.'
      ],
      faq: [
        { q: 'What should a change request include?', a: 'What changes, why, the extra cost, the new deadline and a line for approval. Five sentences in an email are enough for a small project.' },
        { q: 'What is the difference between a change request and a revision?', a: 'A revision adjusts something you already agreed to deliver, such as a color or a text. A change request adds or replaces work that was not in the agreement.' },
        { q: 'What is the difference between a change request and scope creep?', a: 'A change request is agreed and priced. Scope creep is the same extra work without a new agreement.' }
      ]
    },
    es: {
      title: '¿Qué es un “change request”? Significado y ejemplo',
      description: 'Un change request es un pedido para cambiar algo ya acordado. Qué quiere el cliente, qué debe incluir, un ejemplo de llamada y cómo responder con precio.',
      short: 'Un change request (solicitud de cambio) es un pedido para cambiar o agregar algo después de haber acordado el trabajo, casi siempre con nuevo precio, nuevo plazo o ambos.',
      meaning: [
        'Tú y el cliente acordaron un alcance: cinco páginas, dos revisiones, una fecha. Más adelante el cliente quiere algo distinto. Eso es un change request; en empresas grandes también lo verás abreviado como “CR”.',
        'Puede ser un documento formal con número y firma, o un simple mensaje: qué cambia, cuánto cuesta y cómo mueve el plazo. En la mayoría de los proyectos freelance basta con el mensaje, siempre que el cliente responda “approved” por escrito.',
        'Un change request no es un problema: es la forma ordenada de decir que sí a trabajo nuevo. Sin él, esos mismos pedidos se convierten en scope creep, es decir, más trabajo por el mismo dinero.'
      ],
      clientWants: 'Quiere algo nuevo o distinto y necesita saber tres cosas para decidir: si se puede, cuánto cuesta y si se mueve la fecha de lanzamiento.',
      example: [
        { who: 'client', text: 'We’d like to swap the contact form for a booking calendar. Do you need a change request for that?', note: 'Queremos cambiar el formulario de contacto por un calendario de reservas. ¿Necesitas una solicitud de cambio?' },
        { who: 'you', text: 'Yes, a short one. I’ll send you the price and the new date today, and I’ll start once you approve it.', note: 'Aceptas la idea y marcas el orden: primero el precio, después el trabajo.' },
        { who: 'client', text: 'Great, send it over and I’ll approve it this afternoon.', note: 'Genial, mándamelo y lo apruebo esta tarde.' }
      ],
      answers: [
        { say: 'Sure, we can do that. Let me check how it affects the price and the deadline.', note: 'Suena amable y no te obliga a dar una cifra en el momento.' },
        { say: 'I’ll write it up as a change request so we both have it in writing.', note: 'Presentas el trámite como una ayuda, no como un obstáculo.' },
        { say: 'This one is small, so I’ll include it. The next changes will be quoted separately.', note: 'Si regalas algo, deja claro que es una excepción.' }
      ],
      avoid: [
        'Empezar el cambio antes de que el cliente confirme el precio por escrito.',
        'Mandar solo el precio y olvidar avisar que el plazo también se mueve.',
        'Tratar un error tuyo como change request: corregirlo es parte del trabajo.'
      ],
      faq: [
        { q: '¿Qué debe incluir un change request?', a: 'Qué cambia, por qué, el costo extra, el nuevo plazo y una línea para la aprobación. En un proyecto chico bastan cinco frases en un correo.' },
        { q: '¿Qué diferencia hay entre un change request y una revisión?', a: 'La revisión ajusta algo que ya ibas a entregar, como un color o un texto. El change request agrega o reemplaza trabajo que no estaba en el acuerdo.' },
        { q: '¿Qué diferencia hay entre change request y scope creep?', a: 'El change request está acordado y tiene precio. El scope creep es ese mismo trabajo extra, pero sin un nuevo acuerdo.' }
      ]
    },
    pt: {
      title: 'O que é “change request”? Significado e exemplo',
      description: 'Change request é um pedido para mudar algo já combinado. O que o cliente quer, o que incluir, um exemplo de chamada e como responder com preço e prazo.',
      short: 'Change request (solicitação de mudança) é um pedido para mudar ou acrescentar algo depois que o trabalho foi combinado, quase sempre com novo preço, novo prazo ou os dois.',
      meaning: [
        'Você e o cliente fecharam um escopo: cinco páginas, duas revisões, uma data. Depois o cliente quer algo diferente. Isso é um change request; em empresas maiores, também aparece como “CR”.',
        'Pode ser um documento formal, com número e assinatura, ou só uma mensagem curta: o que muda, quanto custa e como fica o prazo. Na maioria dos projetos freelance a mensagem basta, desde que o cliente responda “approved” por escrito.',
        'Um change request não é um problema: é o jeito organizado de dizer sim a um trabalho novo. Sem ele, os mesmos pedidos viram scope creep, ou seja, mais trabalho pelo mesmo valor.'
      ],
      clientWants: 'Ele quer algo novo ou diferente e precisa saber três coisas para decidir: se dá para fazer, quanto custa e se a data de lançamento muda.',
      example: [
        { who: 'client', text: 'We’d like to swap the contact form for a booking calendar. Do you need a change request for that?', note: 'Queremos trocar o formulário de contato por um calendário de agendamento. Você precisa de uma solicitação de mudança?' },
        { who: 'you', text: 'Yes, a short one. I’ll send you the price and the new date today, and I’ll start once you approve it.', note: 'Você aceita a ideia e define a ordem: primeiro o preço, depois o trabalho.' },
        { who: 'client', text: 'Great, send it over and I’ll approve it this afternoon.', note: 'Ótimo, manda que eu aprovo hoje à tarde.' }
      ],
      answers: [
        { say: 'Sure, we can do that. Let me check how it affects the price and the deadline.', note: 'É simpático e você não precisa dar um valor na hora.' },
        { say: 'I’ll write it up as a change request so we both have it in writing.', note: 'Mostra o registro como ajuda, não como burocracia.' },
        { say: 'This one is small, so I’ll include it. The next changes will be quoted separately.', note: 'Se fizer algo de graça, deixe claro que é uma exceção.' }
      ],
      avoid: [
        'Começar a mudança antes de o cliente confirmar o preço por escrito.',
        'Mandar só o preço e esquecer de avisar que o prazo também muda.',
        'Tratar um erro seu como change request: corrigir faz parte do trabalho.'
      ],
      faq: [
        { q: 'O que um change request deve ter?', a: 'O que muda, por quê, o custo extra, o novo prazo e uma linha para a aprovação. Num projeto pequeno, cinco frases num e-mail resolvem.' },
        { q: 'Qual a diferença entre change request e revisão?', a: 'A revisão ajusta algo que você já ia entregar, como uma cor ou um texto. O change request acrescenta ou troca um trabalho que não estava no acordo.' },
        { q: 'Qual a diferença entre change request e scope creep?', a: 'O change request é combinado e tem preço. O scope creep é esse mesmo trabalho extra, só que sem um novo acordo.' }
      ]
    }
  }
}
