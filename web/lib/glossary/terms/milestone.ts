import type { GlossaryTerm } from '../types'

// Upwork facts checked on support.upwork.com on 2026-12-21: fixed-price contracts are paid by
// milestones; the client funds a milestone (held in escrow) before work starts; after you submit,
// the client has 14 days to review, then payment is released automatically.
export const milestone: GlossaryTerm = {
  slug: 'milestone',
  term: 'milestone',
  topic: 'money',
  related: ['deliverables', 'net-30', 'scope-creep'],
  updated: '2026-12-21',
  text: {
    en: {
      title: 'What does “milestone” mean? Meaning on Upwork',
      description: 'A milestone is one part of a project with its own deliverable, date and payment. What clients mean on calls and Upwork, an example and what to answer.',
      short: 'A milestone is one step of a project with its own result, deadline and payment: “Milestone 1: homepage design, $300, due Friday”.',
      meaning: [
        'Clients split bigger projects into milestones. Each milestone has a clear result (a deliverable), a date and usually an amount of money. You finish one, the client approves and pays, then the next one starts.',
        'On Upwork, fixed-price contracts are paid by milestones. The client funds a milestone first (the money is held in escrow), you do the work and submit it, and the client releases the payment. If the client does nothing, Upwork releases it automatically after a 14-day review period.',
        'For a freelancer, milestones are protection: you are paid step by step instead of waiting for the end. The rule is simple: do not start work on a milestone that is not funded or agreed in writing.'
      ],
      clientWants: 'They want to pay in parts, see progress before paying more, and have clear checkpoints to control the project.',
      example: [
        { who: 'client', text: 'Let’s split this into three milestones. The first one is the wireframes.' },
        { who: 'you', text: 'Sounds good. Milestone 1: wireframes for five pages, $400, ready next Wednesday. I will start as soon as it is funded.', note: 'Say the result, the date and the money in one sentence.' },
        { who: 'client', text: 'Perfect, I’ll fund it today.' }
      ],
      answers: [
        { say: 'What exactly should be done in this milestone?', note: 'Agree on the result, not only the name.' },
        { say: 'I will start as soon as the milestone is funded.', note: 'Polite and protects you from unpaid work.' },
        { say: 'This is a new request, so let’s add it as a separate milestone.', note: 'Extra work gets extra money, not a free bonus.' }
      ],
      avoid: [
        'Starting work before the milestone is funded or confirmed in writing.',
        'Vague milestones like “design part”: write what you will deliver.',
        'Putting most of the work into the first, cheapest milestone.'
      ],
      faq: [
        { q: 'What is the difference between a milestone and a deliverable?', a: 'A deliverable is the thing you hand over (a file, a page, a feature). A milestone is the step of the project that includes it, with a date and a payment.' },
        { q: 'How many milestones should a project have?', a: 'Small projects often have one or two. Bigger projects usually have three to five, so that each payment matches a visible piece of work.' },
        { q: 'What happens if the client does not approve a milestone on Upwork?', a: 'After you submit, the client has 14 days to review. If they do nothing, the payment is released automatically. If they ask for changes, the review starts again after you resubmit.' }
      ]
    },
    es: {
      title: '¿Qué significa “milestone”? Significado en Upwork',
      description: 'Un milestone es una etapa del proyecto con su entrega, fecha y pago. Qué quiere decir el cliente en llamadas y en Upwork, un ejemplo y qué responder.',
      short: 'Un milestone (hito) es una etapa del proyecto con su propio resultado, plazo y pago: “Milestone 1: diseño de la home, $300, para el viernes”.',
      meaning: [
        'Los clientes dividen los proyectos grandes en milestones, o hitos. Cada uno tiene un resultado claro (una entrega), una fecha y casi siempre un monto. Terminas uno, el cliente lo aprueba y lo paga, y empieza el siguiente.',
        'En Upwork, los contratos de precio fijo se pagan por milestones. Primero el cliente deposita el dinero del milestone (queda en escrow, una cuenta de garantía), tú haces el trabajo y lo envías, y el cliente libera el pago. Si el cliente no hace nada, Upwork lo libera solo después de 14 días de revisión.',
        'Para un freelancer, los milestones son una protección: cobras por etapas en vez de esperar al final. La regla es simple: no empieces un milestone que no esté depositado o acordado por escrito.'
      ],
      clientWants: 'Quiere pagar por partes, ver avances antes de pagar más y tener puntos de control claros del proyecto.',
      example: [
        { who: 'client', text: 'Let’s split this into three milestones. The first one is the wireframes.', note: 'Dividamos esto en tres hitos. El primero son los wireframes.' },
        { who: 'you', text: 'Sounds good. Milestone 1: wireframes for five pages, $400, ready next Wednesday. I will start as soon as it is funded.', note: 'Di el resultado, la fecha y el monto en una sola frase.' },
        { who: 'client', text: 'Perfect, I’ll fund it today.', note: 'Perfecto, lo deposito hoy.' }
      ],
      answers: [
        { say: 'What exactly should be done in this milestone?', note: 'Acuerden el resultado, no solo el nombre.' },
        { say: 'I will start as soon as the milestone is funded.', note: 'Es educado y te protege del trabajo sin pago.' },
        { say: 'This is a new request, so let’s add it as a separate milestone.', note: 'Trabajo extra, dinero extra; no un regalo.' }
      ],
      avoid: [
        'Empezar a trabajar antes de que el milestone esté depositado o confirmado por escrito.',
        'Milestones vagos como “parte de diseño”: escribe qué vas a entregar.',
        'Meter casi todo el trabajo en el primer milestone, el más barato.'
      ],
      faq: [
        { q: '¿Qué diferencia hay entre milestone y deliverable?', a: 'El deliverable es lo que entregas (un archivo, una página, una función). El milestone es la etapa del proyecto que lo incluye, con fecha y pago.' },
        { q: '¿Cuántos milestones debe tener un proyecto?', a: 'Los proyectos chicos suelen tener uno o dos. Los grandes, de tres a cinco, para que cada pago corresponda a una parte visible del trabajo.' },
        { q: '¿Qué pasa si el cliente no aprueba un milestone en Upwork?', a: 'Después de que envías el trabajo, el cliente tiene 14 días para revisarlo. Si no hace nada, el pago se libera automáticamente. Si pide cambios, la revisión empieza de nuevo cuando vuelves a enviar.' }
      ]
    },
    pt: {
      title: 'O que significa “milestone”? Significado no Upwork',
      description: 'Milestone é uma etapa do projeto com entrega, prazo e pagamento próprios. O que o cliente quer dizer em chamadas e no Upwork, exemplo e o que responder.',
      short: 'Milestone (marco) é uma etapa do projeto com resultado, prazo e pagamento próprios: “Milestone 1: design da home, $300, até sexta”.',
      meaning: [
        'Os clientes dividem projetos maiores em milestones, ou marcos. Cada um tem um resultado claro (uma entrega), uma data e quase sempre um valor. Você termina um, o cliente aprova e paga, e começa o próximo.',
        'No Upwork, contratos de preço fixo são pagos por milestones. Primeiro o cliente deposita o valor do milestone (fica em escrow, uma conta de garantia), você faz o trabalho e envia, e o cliente libera o pagamento. Se o cliente não fizer nada, o Upwork libera sozinho depois de 14 dias de revisão.',
        'Para o freelancer, milestones são uma proteção: você recebe por etapas em vez de esperar o fim. A regra é simples: não comece um milestone que não esteja depositado ou combinado por escrito.'
      ],
      clientWants: 'Ele quer pagar em partes, ver o progresso antes de pagar mais e ter pontos de controle claros no projeto.',
      example: [
        { who: 'client', text: 'Let’s split this into three milestones. The first one is the wireframes.', note: 'Vamos dividir em três etapas. A primeira são os wireframes.' },
        { who: 'you', text: 'Sounds good. Milestone 1: wireframes for five pages, $400, ready next Wednesday. I will start as soon as it is funded.', note: 'Fale o resultado, a data e o valor numa frase só.' },
        { who: 'client', text: 'Perfect, I’ll fund it today.', note: 'Perfeito, deposito hoje.' }
      ],
      answers: [
        { say: 'What exactly should be done in this milestone?', note: 'Combine o resultado, não só o nome.' },
        { say: 'I will start as soon as the milestone is funded.', note: 'É educado e te protege de trabalho sem pagamento.' },
        { say: 'This is a new request, so let’s add it as a separate milestone.', note: 'Trabalho extra é pago à parte, não é brinde.' }
      ],
      avoid: [
        'Começar a trabalhar antes de o milestone estar depositado ou confirmado por escrito.',
        'Milestones vagos como “parte do design”: escreva o que você vai entregar.',
        'Colocar quase todo o trabalho no primeiro milestone, o mais barato.'
      ],
      faq: [
        { q: 'Qual a diferença entre milestone e deliverable?', a: 'O deliverable é o que você entrega (um arquivo, uma página, uma funcionalidade). O milestone é a etapa do projeto que inclui essa entrega, com data e pagamento.' },
        { q: 'Quantos milestones um projeto deve ter?', a: 'Projetos pequenos costumam ter um ou dois. Projetos maiores, de três a cinco, para que cada pagamento corresponda a uma parte visível do trabalho.' },
        { q: 'O que acontece se o cliente não aprovar um milestone no Upwork?', a: 'Depois que você envia o trabalho, o cliente tem 14 dias para revisar. Se não fizer nada, o pagamento é liberado automaticamente. Se pedir ajustes, a revisão recomeça quando você reenviar.' }
      ]
    }
  }
}
