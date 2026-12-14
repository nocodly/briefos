import type { GlossaryTerm } from '../types'

export const retainer: GlossaryTerm = {
  slug: 'retainer',
  term: 'retainer',
  topic: 'money',
  related: ['net-30', 'deliverables', 'bandwidth'],
  updated: '2026-12-14',
  text: {
    en: {
      title: 'What does “retainer” mean? Meaning for freelancers',
      description: 'A “retainer” is a fixed fee a client pays regularly to keep you available. How it works, a call example and what to agree on before you say yes.',
      short: 'A “retainer” is a fixed amount a client pays you regularly, usually every month, for ongoing work or a set number of hours.',
      meaning: [
        '“We would like to put you on a retainer” means the client wants to work with you every month, not only on one project. You get a steady payment, and they get your time.',
        'There are two common types. In the first you sell hours: “20 hours a month for $800”. In the second you sell results: “8 blog posts a month for $800”.',
        'Retainers are often paid at the start of the month, but not always. Ask, because it changes when you get your money.',
        'Some people, especially lawyers and consultants, also use “retainer” for money paid in advance before the work starts. If you are not sure which one the client means, ask.'
      ],
      clientWants: 'They like your work and want to be sure you have time for them next month, without a new proposal for each task. Some also hope for a lower price in exchange for steady work.',
      example: [
        { who: 'client', text: 'We are really happy with the project. Would you be open to a monthly retainer?' },
        { who: 'you', text: 'Yes, I would like that. How many hours a month do you have in mind, and what kind of tasks?', note: 'Show interest, then get the numbers before you name a price.' },
        { who: 'client', text: 'Around 20 hours, mostly updates and small fixes.' }
      ],
      answers: [
        { say: 'I can do 20 hours a month for $X, paid at the start of each month.', note: 'Hours, price and payment date in one sentence.' },
        { say: 'What happens with unused hours? I suggest they do not roll over.', note: '“Roll over” means move to the next month.' },
        { say: 'Can we start with three months and then review?', note: 'A trial period is safer for both sides.' }
      ],
      avoid: [
        'Agreeing to a monthly price with no limit on hours or tasks.',
        'Giving a big discount only because the work is steady.',
        'Forgetting to agree how either side can stop, for example with 30 days of notice.'
      ],
      faq: [
        { q: 'What is the difference between a retainer and a deposit?', a: 'A deposit is one payment in advance for one project. A retainer usually repeats every month for ongoing work.' },
        { q: 'Do unused retainer hours roll over to the next month?', a: 'Only if you agree on it. You can say no, or let a few hours move for one month only. Write the rule in the contract.' },
        { q: 'How do I set a retainer price?', a: 'Start from your hourly rate and the hours you will keep free. Give a discount only if the client gives something back, like payment in advance or a longer contract.' }
      ]
    },
    es: {
      title: '¿Qué significa “retainer”? Significado y ejemplos',
      description: 'Un “retainer” es un pago fijo y regular para contar contigo cada mes. Cómo funciona, un ejemplo de llamada y qué acordar antes de decir que sí.',
      short: 'Un “retainer” es un monto fijo que el cliente te paga de forma regular, casi siempre cada mes, por trabajo continuo o por cierta cantidad de horas.',
      meaning: [
        '“We would like to put you on a retainer” quiere decir que el cliente quiere trabajar contigo todos los meses, no solo en un proyecto. Tú tienes un ingreso estable y él tiene tu tiempo asegurado. En español se suele hablar de “iguala” o “tarifa mensual fija”.',
        'Hay dos tipos comunes. En el primero vendes horas: “20 horas al mes por $800”. En el segundo vendes resultados: “8 artículos al mes por $800”.',
        'Muchas veces se paga al inicio del mes, pero no siempre. Pregúntalo, porque de eso depende cuándo cobras.',
        'Algunas personas, sobre todo abogados y consultores, también llaman “retainer” a un anticipo que se paga antes de empezar. Si no sabes a cuál se refiere el cliente, pregúntale.'
      ],
      clientWants: 'Le gusta tu trabajo y quiere estar seguro de que tendrás tiempo el próximo mes, sin una propuesta nueva por cada tarea. A veces también espera un mejor precio a cambio de trabajo estable.',
      example: [
        { who: 'client', text: 'We are really happy with the project. Would you be open to a monthly retainer?', note: 'Estamos muy contentos con el proyecto. ¿Te interesaría un acuerdo mensual fijo?' },
        { who: 'you', text: 'Yes, I would like that. How many hours a month do you have in mind, and what kind of tasks?', note: 'Muestras interés y pides los datos antes de decir un precio.' },
        { who: 'client', text: 'Around 20 hours, mostly updates and small fixes.', note: 'Unas 20 horas, sobre todo actualizaciones y arreglos pequeños.' }
      ],
      answers: [
        { say: 'I can do 20 hours a month for $X, paid at the start of each month.', note: 'Horas, precio y fecha de pago en una sola frase.' },
        { say: 'What happens with unused hours? I suggest they do not roll over.', note: '“Roll over” es pasar las horas al mes siguiente. Aquí propones que no se acumulen.' },
        { say: 'Can we start with three months and then review?', note: 'Un periodo de prueba es más seguro para los dos.' }
      ],
      avoid: [
        'Aceptar un precio mensual sin un límite de horas o de tareas.',
        'Hacer un gran descuento solo porque el trabajo es estable.',
        'No acordar cómo se termina el trato, por ejemplo con 30 días de aviso.'
      ],
      faq: [
        { q: '¿Qué diferencia hay entre un retainer y un deposit?', a: 'El deposit es un anticipo único para un proyecto. El retainer normalmente se repite cada mes por trabajo continuo.' },
        { q: '¿Las horas que no se usan pasan al mes siguiente?', a: 'Solo si lo acuerdan. Puedes decir que no, o dejar pasar unas pocas horas por un solo mes. Escribe la regla en el contrato.' },
        { q: '¿Cómo calculo el precio de un retainer?', a: 'Parte de tu tarifa por hora y de las horas que vas a reservar. Da un descuento solo si el cliente ofrece algo a cambio, como pago por adelantado o un contrato más largo.' }
      ]
    },
    pt: {
      title: 'O que significa “retainer”? Significado e exemplos',
      description: 'Um “retainer” é um valor fixo e regular para o cliente contar com você todo mês. Como funciona, um exemplo de chamada e o que combinar antes do sim.',
      short: 'Um “retainer” é um valor fixo que o cliente paga com regularidade, quase sempre por mês, por trabalho contínuo ou por um número combinado de horas.',
      meaning: [
        '“We would like to put you on a retainer” quer dizer que o cliente quer trabalhar com você todo mês, não só em um projeto. Você ganha uma renda estável e ele garante o seu tempo. No Brasil, é parecido com um “contrato mensal” ou “fee mensal”.',
        'Há dois tipos comuns. No primeiro você vende horas: “20 horas por mês por $800”. No segundo você vende resultados: “8 artigos por mês por $800”.',
        'Muitas vezes o pagamento é no começo do mês, mas nem sempre. Pergunte, porque isso muda quando o dinheiro entra.',
        'Algumas pessoas, principalmente advogados e consultores, também chamam de “retainer” um adiantamento pago antes de o trabalho começar. Se não souber de qual o cliente está falando, pergunte.'
      ],
      clientWants: 'Ele gosta do seu trabalho e quer ter certeza de que você terá tempo no mês que vem, sem uma proposta nova para cada tarefa. Às vezes também espera um preço melhor em troca de trabalho estável.',
      example: [
        { who: 'client', text: 'We are really happy with the project. Would you be open to a monthly retainer?', note: 'Estamos muito satisfeitos com o projeto. Você toparia um contrato mensal fixo?' },
        { who: 'you', text: 'Yes, I would like that. How many hours a month do you have in mind, and what kind of tasks?', note: 'Você mostra interesse e pede os números antes de falar o preço.' },
        { who: 'client', text: 'Around 20 hours, mostly updates and small fixes.', note: 'Umas 20 horas, principalmente atualizações e pequenos ajustes.' }
      ],
      answers: [
        { say: 'I can do 20 hours a month for $X, paid at the start of each month.', note: 'Horas, preço e data de pagamento numa frase só.' },
        { say: 'What happens with unused hours? I suggest they do not roll over.', note: '“Roll over” é passar as horas para o mês seguinte. Aqui você sugere que elas não acumulem.' },
        { say: 'Can we start with three months and then review?', note: 'Um período de teste é mais seguro para os dois lados.' }
      ],
      avoid: [
        'Aceitar um preço mensal sem limite de horas ou de tarefas.',
        'Dar um desconto grande só porque o trabalho é estável.',
        'Não combinar como encerrar o acordo, por exemplo com 30 dias de aviso.'
      ],
      faq: [
        { q: 'Qual a diferença entre retainer e deposit?', a: 'O deposit é um adiantamento único para um projeto. O retainer normalmente se repete todo mês por trabalho contínuo.' },
        { q: 'As horas não usadas passam para o mês seguinte?', a: 'Só se vocês combinarem. Você pode dizer que não, ou deixar passar poucas horas por um mês só. Escreva a regra no contrato.' },
        { q: 'Como definir o preço de um retainer?', a: 'Comece pelo seu valor por hora e pelas horas que vai reservar. Dê desconto só se o cliente oferecer algo em troca, como pagamento adiantado ou um contrato mais longo.' }
      ]
    }
  }
}
