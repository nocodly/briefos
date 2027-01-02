import type { GlossaryTerm } from '../types'

export const signOff: GlossaryTerm = {
  slug: 'sign-off',
  term: 'sign-off',
  topic: 'scope',
  related: ['deliverables', 'milestone', 'change-request'],
  updated: '2026-12-28',
  text: {
    en: {
      title: 'What does “sign-off” mean? Meaning in business',
      description: '“Sign-off” is the client’s final approval of your work. What “I need sign-off” means, a call example, how to ask for it and get the yes in writing.',
      short: '“Sign-off” is the final approval of a piece of work: once the client signs off, it is accepted and you can move on or send the invoice.',
      meaning: [
        'When a client says “we need sign-off from marketing”, someone else has to approve before the work can continue. “Sarah signed off on the design” means Sarah said yes.',
        'It is written with a hyphen as a noun (“get sign-off”) and without one as a verb (“sign off on the design”). No real signature is needed in most freelance projects: an email with “approved” does the job.',
        'For you, sign-off is the line between “still in progress” and “done”. Changes after sign-off are new work, so it helps to have the approval in writing, with a date.'
      ],
      clientWants: 'They want to check the work, or let their boss check it, before it becomes final. Often the person on the call is not the one who decides.',
      example: [
        { who: 'client', text: 'The design looks great. I just need sign-off from our CEO before you start building.' },
        { who: 'you', text: 'Of course. When do you expect the sign-off? I’ve planned to start on Thursday.', note: 'Ask for a date, so the waiting doesn’t eat your deadline.' },
        { who: 'client', text: 'I’ll have it by Wednesday.' }
      ],
      answers: [
        { say: 'Who needs to sign off on this besides you?', note: 'Ask on the first call: you learn who really decides.' },
        { say: 'Could you confirm by email that the design is approved?', note: 'A simple way to get the sign-off in writing.' },
        { say: 'Once you sign off, I’ll start the next phase and send the invoice.', note: 'Links the approval to the next step and to the payment.' }
      ],
      avoid: [
        'Taking “looks good” on a call as the final approval. Ask for a short written yes.',
        'Building the next phase while the previous one still waits for sign-off.',
        'Forgetting to say that a late sign-off moves the deadline.'
      ],
      faq: [
        { q: 'Is it “sign off” or “sign-off”?', a: 'With a hyphen as a noun: “We have sign-off.” Two words as a verb: “Please sign off on the draft.”' },
        { q: 'How do you ask a client for sign-off in an email?', a: 'Keep it short: “Hi Anna, the final version is attached. Could you reply with ‘approved’ by Friday so I can start the next step?”' },
        { q: 'What does “sign off” mean at the end of an email or a call?', a: 'Something else: it is how you finish, for example “Best regards”. “I’ll sign off now” on a call means the person is leaving.' }
      ]
    },
    es: {
      title: '¿Qué significa “sign-off”? Significado en negocios',
      description: '“Sign-off” es la aprobación final del cliente. Qué significa “I need sign-off”, un ejemplo de llamada y cómo pedir ese visto bueno por escrito.',
      short: '“Sign-off” es el visto bueno final a un trabajo: cuando el cliente lo da, el trabajo queda aceptado y puedes seguir con lo siguiente o enviar la factura.',
      meaning: [
        'Si el cliente dice “we need sign-off from marketing”, otra persona tiene que aprobar antes de continuar. “Sarah signed off on the design” quiere decir que Sarah dio el visto bueno.',
        'Como sustantivo se escribe con guion (“get sign-off”) y como verbo, sin guion (“sign off on the design”). En la mayoría de los proyectos freelance no hace falta una firma: basta un correo que diga “approved”.',
        'Para ti, el sign-off marca la línea entre “en proceso” y “terminado”. Los cambios posteriores son trabajo nuevo, así que conviene tener la aprobación por escrito y con fecha.'
      ],
      clientWants: 'Quiere revisar el trabajo, o que lo revise su jefe, antes de darlo por final. Muchas veces quien está en la llamada no es quien decide.',
      example: [
        { who: 'client', text: 'The design looks great. I just need sign-off from our CEO before you start building.', note: 'El diseño quedó genial. Solo me falta el visto bueno de nuestro CEO antes de que empieces a desarrollar.' },
        { who: 'you', text: 'Of course. When do you expect the sign-off? I’ve planned to start on Thursday.', note: 'Pide una fecha para que la espera no se coma tu plazo.' },
        { who: 'client', text: 'I’ll have it by Wednesday.', note: 'Lo tendré a más tardar el miércoles.' }
      ],
      answers: [
        { say: 'Who needs to sign off on this besides you?', note: 'Pregúntalo en la primera llamada: así sabes quién decide de verdad.' },
        { say: 'Could you confirm by email that the design is approved?', note: 'Una forma sencilla de tener la aprobación por escrito.' },
        { say: 'Once you sign off, I’ll start the next phase and send the invoice.', note: 'Une la aprobación con el siguiente paso y con el pago.' }
      ],
      avoid: [
        'Tomar un “looks good” en la llamada como aprobación final. Pide un sí breve por escrito.',
        'Avanzar con la siguiente fase mientras la anterior sigue sin aprobarse.',
        'No avisar que, si la aprobación se retrasa, el plazo también se mueve.'
      ],
      faq: [
        { q: '¿Se escribe “sign off” o “sign-off”?', a: 'Con guion cuando es sustantivo: “We have sign-off.” En dos palabras cuando es verbo: “Please sign off on the draft.”' },
        { q: '¿Cómo pedir el sign-off a un cliente por correo?', a: 'Con un mensaje corto: “Hi Anna, the final version is attached. Could you reply with ‘approved’ by Friday so I can start the next step?”' },
        { q: '¿Qué significa “sign off” al final de un correo o una llamada?', a: 'Otra cosa: es la despedida, por ejemplo “Best regards”. Si alguien dice “I’ll sign off now” en una llamada, es que se va.' }
      ]
    },
    pt: {
      title: 'O que significa “sign-off”? Significado no trabalho',
      description: '“Sign-off” é a aprovação final do cliente. O que quer dizer “I need sign-off”, um exemplo de chamada e como pedir essa aprovação por escrito.',
      short: '“Sign-off” é a aprovação final de um trabalho: quando o cliente dá o sign-off, a entrega está aceita e você pode seguir em frente ou mandar a fatura.',
      meaning: [
        'Se o cliente diz “we need sign-off from marketing”, outra pessoa precisa aprovar antes de o trabalho continuar. “Sarah signed off on the design” quer dizer que a Sarah aprovou.',
        'Como substantivo, leva hífen (“get sign-off”); como verbo, não (“sign off on the design”). Na maioria dos projetos freelance ninguém precisa assinar nada: um e-mail com “approved” resolve.',
        'Para você, o sign-off é a linha entre “em andamento” e “pronto”. Mudanças depois dele são trabalho novo, então vale ter a aprovação por escrito e com data.'
      ],
      clientWants: 'Ele quer conferir o trabalho, ou deixar o chefe conferir, antes de dar como final. Muitas vezes quem está na chamada não é quem decide.',
      example: [
        { who: 'client', text: 'The design looks great. I just need sign-off from our CEO before you start building.', note: 'O design ficou ótimo. Só preciso da aprovação do nosso CEO antes de você começar a desenvolver.' },
        { who: 'you', text: 'Of course. When do you expect the sign-off? I’ve planned to start on Thursday.', note: 'Peça uma data, para a espera não comer o seu prazo.' },
        { who: 'client', text: 'I’ll have it by Wednesday.', note: 'Vou ter até quarta.' }
      ],
      answers: [
        { say: 'Who needs to sign off on this besides you?', note: 'Pergunte na primeira chamada: você descobre quem decide de verdade.' },
        { say: 'Could you confirm by email that the design is approved?', note: 'Um jeito simples de ter a aprovação por escrito.' },
        { say: 'Once you sign off, I’ll start the next phase and send the invoice.', note: 'Liga a aprovação ao próximo passo e ao pagamento.' }
      ],
      avoid: [
        'Entender um “looks good” na chamada como aprovação final. Peça um sim curto por escrito.',
        'Tocar a próxima fase enquanto a anterior ainda espera aprovação.',
        'Não avisar que, se a aprovação atrasar, o prazo também muda.'
      ],
      faq: [
        { q: 'O certo é “sign off” ou “sign-off”?', a: 'Com hífen quando é substantivo: “We have sign-off.” Separado quando é verbo: “Please sign off on the draft.”' },
        { q: 'Como pedir o sign-off ao cliente por e-mail?', a: 'Com uma mensagem curta: “Hi Anna, the final version is attached. Could you reply with ‘approved’ by Friday so I can start the next step?”' },
        { q: 'O que significa “sign off” no fim de um e-mail ou de uma chamada?', a: 'Outra coisa: é a despedida, por exemplo “Best regards”. Se alguém diz “I’ll sign off now” numa chamada, está saindo.' }
      ]
    }
  }
}
