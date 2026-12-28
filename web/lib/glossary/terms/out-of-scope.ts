import type { GlossaryTerm } from '../types'

export const outOfScope: GlossaryTerm = {
  slug: 'out-of-scope',
  term: 'out of scope',
  topic: 'scope',
  related: ['change-request', 'scope-creep', 'deliverables'],
  updated: '2026-12-28',
  text: {
    en: {
      title: 'What does “out of scope” mean? Meaning and replies',
      description: '“Out of scope” means the work is not part of what you agreed. How to say it politely to a client, a call example and what to put in your proposal.',
      short: '“Out of scope” means that a task is not part of the agreed work, so it is not covered by the current price or deadline.',
      meaning: [
        'The scope is the list of what you will do. Anything on the list is “in scope”. Anything else is “out of scope”, even if it is small or closely related.',
        'You will hear it from both sides. A client may say “mobile is out of scope for now”, which means: don’t spend time on it. You may say it when the client asks for something extra.',
        'Many proposals have a short “Out of scope” list: hosting, copywriting, translations, support after launch. Three or four lines there save long discussions later, because nobody has to guess.'
      ],
      clientWants: 'When the client says it, they want you to focus and not spend budget on that part. When they ask whether something is out of scope, they want to know if it will cost extra.',
      example: [
        { who: 'client', text: 'Could you also write the texts for the About page, or is that out of scope?' },
        { who: 'you', text: 'Copywriting is out of scope for this project, but I can add it for $120. Would that work for you?', note: 'Never stop at “no”: give the next step in the same sentence.' },
        { who: 'client', text: 'That works. Please add it to the invoice.' }
      ],
      answers: [
        { say: 'That’s outside what we agreed, but I’m happy to quote it separately.', note: 'Softer than “it’s out of scope”, with the same meaning.' },
        { say: 'Just to confirm: is the mobile version in scope or out of scope?', note: 'Ask this before you give a price, not after.' },
        { say: 'Understood, I’ll leave that part out for now.', note: 'When the client is the one who says it.' }
      ],
      avoid: [
        'Saying only “that’s out of scope” and going silent: it sounds like a closed door.',
        'Saying it when the agreement is unclear. Check your proposal first, then answer.',
        'Doing the extra work quietly and complaining about it at the end.'
      ],
      faq: [
        { q: 'How do you politely say something is out of scope?', a: 'Name the good part, the limit and the option: “Good idea. It isn’t part of our current agreement, but I can send you a quote for it today.”' },
        { q: 'What is the difference between out of scope and scope creep?', a: 'Out of scope describes one task that is not in the agreement. Scope creep is what happens when many such tasks get done without extra time or money.' },
        { q: 'What should I list as out of scope in a proposal?', a: 'Things clients often expect for free: texts and photos, hosting and domains, translations, extra revisions and support after launch.' }
      ]
    },
    es: {
      title: '¿Qué significa “out of scope”? Significado y uso',
      description: '“Out of scope” significa que una tarea no entra en lo acordado. Cómo decírselo al cliente con tacto, un ejemplo de llamada y qué poner en tu propuesta.',
      short: '“Out of scope” (fuera del alcance) significa que una tarea no forma parte del trabajo acordado y, por lo tanto, no está cubierta por el precio ni el plazo actuales.',
      meaning: [
        'El scope, o alcance, es la lista de lo que vas a hacer. Lo que está en la lista es “in scope”. Todo lo demás es “out of scope”, aunque sea pequeño o esté muy relacionado.',
        'Lo dicen las dos partes. El cliente puede decir “mobile is out of scope for now”, o sea: no le dediques tiempo a eso. Y tú puedes decirlo cuando te piden algo extra.',
        'Muchas propuestas incluyen una lista corta de “Out of scope”: hosting, redacción de textos, traducciones, soporte después del lanzamiento. Tres o cuatro líneas ahí te ahorran discusiones largas, porque nadie tiene que adivinar.'
      ],
      clientWants: 'Si lo dice el cliente, quiere que te concentres en lo demás y no gastes presupuesto en eso. Si pregunta si algo está out of scope, quiere saber si le va a costar extra.',
      example: [
        { who: 'client', text: 'Could you also write the texts for the About page, or is that out of scope?', note: '¿Podrías escribir también los textos de la página “Nosotros” o eso queda fuera del alcance?' },
        { who: 'you', text: 'Copywriting is out of scope for this project, but I can add it for $120. Would that work for you?', note: 'No te quedes en el “no”: ofrece el siguiente paso en la misma frase.' },
        { who: 'client', text: 'That works. Please add it to the invoice.', note: 'Me sirve. Agrégalo a la factura, por favor.' }
      ],
      answers: [
        { say: 'That’s outside what we agreed, but I’m happy to quote it separately.', note: 'Más suave que “it’s out of scope”, con el mismo sentido.' },
        { say: 'Just to confirm: is the mobile version in scope or out of scope?', note: 'Pregúntalo antes de dar un precio, no después.' },
        { say: 'Understood, I’ll leave that part out for now.', note: 'Para cuando es el cliente quien lo dice.' }
      ],
      avoid: [
        'Decir solo “that’s out of scope” y quedarte callado: suena a puerta cerrada.',
        'Decirlo cuando el acuerdo no es claro. Primero revisa tu propuesta y luego responde.',
        'Hacer el trabajo extra sin avisar y quejarte al final.'
      ],
      faq: [
        { q: '¿Cómo decir con educación que algo está fuera del alcance?', a: 'Valora la idea, marca el límite y da una opción: “Good idea. It isn’t part of our current agreement, but I can send you a quote for it today.”' },
        { q: '¿Qué diferencia hay entre out of scope y scope creep?', a: 'Out of scope describe una tarea que no está en el acuerdo. Scope creep es lo que pasa cuando haces muchas tareas así sin más tiempo ni dinero.' },
        { q: '¿Qué conviene poner como out of scope en una propuesta?', a: 'Lo que los clientes suelen dar por incluido: textos y fotos, hosting y dominio, traducciones, revisiones extra y soporte después del lanzamiento.' }
      ]
    },
    pt: {
      title: 'O que significa “out of scope”? Significado e uso',
      description: '“Out of scope” quer dizer que uma tarefa não faz parte do combinado. Como falar isso ao cliente com jeito, um exemplo de chamada e o que pôr na proposta.',
      short: '“Out of scope” (fora do escopo) significa que uma tarefa não faz parte do trabalho combinado e, por isso, não está coberta pelo preço nem pelo prazo atuais.',
      meaning: [
        'O scope, ou escopo, é a lista do que você vai fazer. O que está na lista é “in scope”. Todo o resto é “out of scope”, mesmo que seja pequeno ou muito parecido.',
        'Os dois lados usam a expressão. O cliente pode dizer “mobile is out of scope for now”, ou seja: não gaste tempo com isso. E você pode dizer quando ele pede algo a mais.',
        'Muitas propostas trazem uma lista curta de “Out of scope”: hospedagem, redação de textos, traduções, suporte depois do lançamento. Três ou quatro linhas ali evitam longas discussões, porque ninguém precisa adivinhar.'
      ],
      clientWants: 'Quando é o cliente que diz, ele quer que você foque no resto e não gaste orçamento com aquilo. Quando ele pergunta se algo está out of scope, quer saber se vai pagar a mais.',
      example: [
        { who: 'client', text: 'Could you also write the texts for the About page, or is that out of scope?', note: 'Você poderia escrever também os textos da página “Sobre” ou isso está fora do escopo?' },
        { who: 'you', text: 'Copywriting is out of scope for this project, but I can add it for $120. Would that work for you?', note: 'Não pare no “não”: ofereça o próximo passo na mesma frase.' },
        { who: 'client', text: 'That works. Please add it to the invoice.', note: 'Pode ser. Inclua na fatura, por favor.' }
      ],
      answers: [
        { say: 'That’s outside what we agreed, but I’m happy to quote it separately.', note: 'Mais suave que “it’s out of scope”, com o mesmo sentido.' },
        { say: 'Just to confirm: is the mobile version in scope or out of scope?', note: 'Pergunte antes de passar o preço, não depois.' },
        { say: 'Understood, I’ll leave that part out for now.', note: 'Para quando é o cliente que diz.' }
      ],
      avoid: [
        'Dizer só “that’s out of scope” e ficar em silêncio: soa como porta fechada.',
        'Dizer isso quando o acordo não está claro. Confira a proposta antes de responder.',
        'Fazer o trabalho extra calado e reclamar no final.'
      ],
      faq: [
        { q: 'Como dizer com educação que algo está fora do escopo?', a: 'Valorize a ideia, mostre o limite e dê uma opção: “Good idea. It isn’t part of our current agreement, but I can send you a quote for it today.”' },
        { q: 'Qual a diferença entre out of scope e scope creep?', a: 'Out of scope descreve uma tarefa que não está no acordo. Scope creep é o que acontece quando várias tarefas assim são feitas sem mais tempo nem dinheiro.' },
        { q: 'O que colocar como out of scope numa proposta?', a: 'O que o cliente costuma achar que está incluído: textos e fotos, hospedagem e domínio, traduções, revisões extras e suporte depois do lançamento.' }
      ]
    }
  }
}
