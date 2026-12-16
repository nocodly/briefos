import type { GlossaryTerm } from '../types'

export const net30: GlossaryTerm = {
  slug: 'net-30',
  term: 'net 30',
  topic: 'money',
  related: ['retainer', 'scope-creep', 'eta'],
  updated: '2026-12-04',
  text: {
    en: {
      title: 'What does “net 30” mean? Meaning for freelancers',
      description: '“Net 30” means the client pays your invoice within 30 days. What it means on a client call, an example, and what to answer to get paid on time.',
      short: '“Net 30” means the client will pay your invoice within 30 days of the invoice date.',
      meaning: [
        '“Net 30” is a payment term. You send an invoice, and the client has 30 days to pay the full amount. “Net 15” means 15 days, “net 60” means 60 days.',
        'The 30 days usually start on the invoice date, not on the day the work started. So if you invoice on 1 March, the payment is due by 31 March.',
        'For a freelancer this matters: with net 30 you may wait a month or more for your money after the work is done.'
      ],
      clientWants: 'They want to pay later, the way they pay other suppliers. It is normal for companies, but you can ask for a deposit or shorter terms.',
      example: [
        { who: 'client', text: 'We usually pay our contractors net 30. Is that OK?' },
        { who: 'you', text: 'Net 30 works for me if we do a 30% deposit at the start and invoice per milestone.', note: 'You accept the term but protect your cash flow.' },
        { who: 'client', text: 'Sounds fair. Send the first invoice when we sign.' }
      ],
      answers: [
        { say: 'Net 30 is fine, with a 30% deposit before I start.', note: 'Common and polite: you get some money up front.' },
        { say: 'Could we do net 15 for this project? It is a short one.', note: 'Ask for shorter terms on small jobs.' },
        { say: 'Sure. When does the 30 days start, the invoice date or delivery?', note: 'Make the start date clear.' }
      ],
      avoid: [
        'Saying “yes” without knowing when the 30 days start.',
        'Doing all the work before the first invoice on a long project.',
        'Confusing “net 30” with “30% discount”: it is about time, not price.'
      ],
      faq: [
        { q: 'Is net 30 the same as 30 days from delivery?', a: 'Usually no. It normally counts from the invoice date. Agree on it in writing.' },
        { q: 'Can a freelancer refuse net 30?', a: 'Yes. You can ask for a deposit, payment per milestone or net 15. Many clients accept if you ask politely before you start.' },
        { q: 'What do net 15 and net 60 mean?', a: 'The same idea with 15 or 60 days to pay.' }
      ]
    },
    es: {
      title: '¿Qué significa “net 30”? Significado para freelancers',
      description: '“Net 30” significa que el cliente paga tu factura en un plazo de 30 días. Qué quiere decir en una llamada, un ejemplo y qué responder para cobrar a tiempo.',
      short: '“Net 30” significa que el cliente pagará tu factura en un plazo de 30 días desde la fecha de la factura.',
      meaning: [
        '“Net 30” es un plazo de pago. Envías la factura y el cliente tiene 30 días para pagar el total. “Net 15” son 15 días y “net 60”, 60 días.',
        'Los 30 días suelen contar desde la fecha de la factura, no desde el inicio del trabajo. Si facturas el 1 de marzo, el pago vence el 31 de marzo.',
        'Para un freelancer es importante: con net 30 puedes esperar un mes o más para cobrar después de terminar el trabajo.'
      ],
      clientWants: 'Quiere pagar más tarde, como paga a otros proveedores. Es normal en empresas, pero puedes pedir un anticipo o un plazo más corto.',
      example: [
        { who: 'client', text: 'We usually pay our contractors net 30. Is that OK?', note: 'Normalmente pagamos a 30 días. ¿Te parece bien?' },
        { who: 'you', text: 'Net 30 works for me if we do a 30% deposit at the start and invoice per milestone.', note: 'Aceptas el plazo, pero cuidas tu flujo de caja con un anticipo del 30 %.' },
        { who: 'client', text: 'Sounds fair. Send the first invoice when we sign.', note: 'Me parece justo. Envía la primera factura al firmar.' }
      ],
      answers: [
        { say: 'Net 30 is fine, with a 30% deposit before I start.', note: 'Habitual y educado: cobras una parte por adelantado.' },
        { say: 'Could we do net 15 for this project? It is a short one.', note: 'Pide un plazo más corto en trabajos pequeños.' },
        { say: 'Sure. When does the 30 days start, the invoice date or delivery?', note: 'Aclara desde cuándo cuentan los 30 días.' }
      ],
      avoid: [
        'Decir “yes” sin saber desde cuándo cuentan los 30 días.',
        'Hacer todo el trabajo antes de la primera factura en un proyecto largo.',
        'Confundir “net 30” con un “30 % de descuento”: habla de tiempo, no de precio.'
      ],
      faq: [
        { q: '¿Net 30 son 30 días desde la entrega?', a: 'Normalmente no: se cuentan desde la fecha de la factura. Acuérdalo por escrito.' },
        { q: '¿Un freelancer puede rechazar net 30?', a: 'Sí. Puedes pedir anticipo, pago por hitos o net 15. Muchos clientes aceptan si lo pides con educación antes de empezar.' },
        { q: '¿Qué significan net 15 y net 60?', a: 'Lo mismo, con 15 o 60 días para pagar.' }
      ]
    },
    pt: {
      title: 'O que significa “net 30”? Significado para freelancers',
      description: '“Net 30” significa que o cliente paga sua fatura em até 30 dias. O que isso quer dizer numa chamada, um exemplo e o que responder para receber em dia.',
      short: '“Net 30” significa que o cliente vai pagar sua fatura em até 30 dias a partir da data da fatura.',
      meaning: [
        '“Net 30” é um prazo de pagamento. Você envia a fatura e o cliente tem 30 dias para pagar o valor total. “Net 15” são 15 dias e “net 60”, 60 dias.',
        'Os 30 dias costumam contar a partir da data da fatura, não do início do trabalho. Se você fatura no dia 1º de março, o pagamento vence em 31 de março.',
        'Para um freelancer isso importa: com net 30 você pode esperar um mês ou mais para receber depois de entregar o trabalho.'
      ],
      clientWants: 'Ele quer pagar depois, como paga outros fornecedores. É normal em empresas, mas você pode pedir um adiantamento ou um prazo menor.',
      example: [
        { who: 'client', text: 'We usually pay our contractors net 30. Is that OK?', note: 'Normalmente pagamos em 30 dias. Tudo bem?' },
        { who: 'you', text: 'Net 30 works for me if we do a 30% deposit at the start and invoice per milestone.', note: 'Você aceita o prazo, mas protege seu caixa com 30 % de adiantamento.' },
        { who: 'client', text: 'Sounds fair. Send the first invoice when we sign.', note: 'Parece justo. Envie a primeira fatura quando assinarmos.' }
      ],
      answers: [
        { say: 'Net 30 is fine, with a 30% deposit before I start.', note: 'Comum e educado: você recebe uma parte antes.' },
        { say: 'Could we do net 15 for this project? It is a short one.', note: 'Peça um prazo menor em trabalhos pequenos.' },
        { say: 'Sure. When does the 30 days start, the invoice date or delivery?', note: 'Deixe claro quando os 30 dias começam.' }
      ],
      avoid: [
        'Dizer “yes” sem saber quando os 30 dias começam.',
        'Fazer todo o trabalho antes da primeira fatura num projeto longo.',
        'Confundir “net 30” com “30 % de desconto”: é sobre prazo, não preço.'
      ],
      faq: [
        { q: 'Net 30 são 30 dias a partir da entrega?', a: 'Normalmente não: contam a partir da data da fatura. Combine isso por escrito.' },
        { q: 'Um freelancer pode recusar net 30?', a: 'Sim. Você pode pedir adiantamento, pagamento por etapa ou net 15. Muitos clientes aceitam se você pedir com educação antes de começar.' },
        { q: 'O que significam net 15 e net 60?', a: 'A mesma ideia, com 15 ou 60 dias para pagar.' }
      ]
    }
  }
}
