import type { GlossaryTerm } from '../types'

export const eod: GlossaryTerm = {
  slug: 'eod',
  term: 'EOD / COB',
  topic: 'time',
  related: ['eta', 'bandwidth', 'circle-back'],
  updated: '2026-12-14',
  text: {
    en: {
      title: 'What does “EOD” mean? Meaning and EOD vs COB',
      description: '“EOD” means end of day and “COB” means close of business. Whose day it is, how the time zone changes your deadline, and what to answer a client.',
      short: '“EOD” means “end of day”: the client wants it before their working day ends. “COB” means “close of business”, usually around 5 or 6 pm.',
      meaning: [
        '“Can you send it by EOD?” means “Please send it today, before I finish work”. “COB” is almost the same, but it points more clearly to the hour when the office closes.',
        'EOD is not exact. For one client it is 5 pm, for another it is any time before they open their laptop tomorrow. That is why it is worth asking for an hour.',
        'The time zone matters most. In January, 5 pm in New York is 7 pm in São Paulo and 11 pm in Madrid. The client often means their own time zone and does not think about yours.',
        'You will also hear “EOW” (end of week, usually Friday) and “EOM” (end of month). On a call people often say the full words: “by end of day”.'
      ],
      clientWants: 'They want it today so they can use it, check it or send it to someone else. Often there is a meeting the next morning behind the request.',
      example: [
        { who: 'client', text: 'Could you get me the updated draft by EOD?' },
        { who: 'you', text: 'Yes. Just to confirm, is that 5 pm your time, New York?', note: 'One short question makes the deadline exact.' },
        { who: 'client', text: 'Yes, 5 pm Eastern is perfect. I have a meeting tomorrow morning.' }
      ],
      answers: [
        { say: 'Sure, you will have it by 5 pm your time.', note: 'Repeat the hour, not only “EOD”.' },
        { say: 'EOD is tight for me. Can I send it by 10 am tomorrow, your time?', note: 'If you cannot do it, offer an exact new time.' },
        { say: 'I can send the first part by EOD and the rest tomorrow.', note: 'Useful when the client needs something for a meeting.' }
      ],
      avoid: [
        'Thinking EOD means the end of your day when the client is in another time zone.',
        'Saying “yes” on the call and writing at 5 pm that you need more time.',
        'Writing “EOD” in your own messages with no hour and no time zone.'
      ],
      faq: [
        { q: 'What is the difference between EOD and COB?', a: 'They are very close. COB is the hour when the business closes, usually 5 or 6 pm. EOD is looser and can mean any time before the end of the day. If it matters, ask for the hour.' },
        { q: 'Is EOD 5 pm or midnight?', a: 'In business it usually means the end of the working day, around 5 or 6 pm in the client’s time zone. Some people accept midnight, so confirm it.' },
        { q: 'How do I write EOD in an email?', a: 'Add the hour and the time zone: “I will send the file by EOD today (5 pm ET)”. Then nobody has to guess.' }
      ]
    },
    es: {
      title: '¿Qué significa “EOD”? Significado y EOD vs COB',
      description: '“EOD” es el final del día y “COB”, el cierre de la oficina. De quién es ese día, cómo cambia tu plazo por la zona horaria y qué responder al cliente.',
      short: '“EOD” significa “end of day”: el cliente lo quiere antes de terminar su jornada. “COB” es “close of business”, normalmente a las 5 o 6 de la tarde.',
      meaning: [
        '“Can you send it by EOD?” quiere decir “Mándamelo hoy, antes de que termine de trabajar”. “COB” es casi lo mismo, pero se refiere más claramente a la hora en que cierra la oficina.',
        'EOD no es una hora exacta. Para un cliente son las 5 de la tarde; para otro, cualquier momento antes de abrir la computadora mañana. Por eso conviene preguntar la hora.',
        'Lo más importante es la zona horaria. En enero, las 5 de la tarde en Los Ángeles son las 7 en Ciudad de México y las 10 de la noche en Buenos Aires. El cliente suele pensar en su propia hora, no en la tuya.',
        'También vas a oír “EOW” (fin de la semana laboral, normalmente el viernes) y “EOM” (fin de mes). En las llamadas mucha gente lo dice completo: “by end of day”.'
      ],
      clientWants: 'Lo quiere hoy para usarlo, revisarlo o mandárselo a alguien. Muchas veces detrás hay una reunión a la mañana siguiente.',
      example: [
        { who: 'client', text: 'Could you get me the updated draft by EOD?', note: '¿Me puedes mandar el borrador actualizado antes de que termine el día?' },
        { who: 'you', text: 'Yes. Just to confirm, is that 5 pm your time, New York?', note: 'Con una pregunta corta, el plazo queda claro: las 5 de la tarde, hora de Nueva York.' },
        { who: 'client', text: 'Yes, 5 pm Eastern is perfect. I have a meeting tomorrow morning.', note: 'Sí, a las 5, hora del Este, está perfecto. Tengo una reunión mañana temprano.' }
      ],
      answers: [
        { say: 'Sure, you will have it by 5 pm your time.', note: 'Repite la hora, no solo “EOD”.' },
        { say: 'EOD is tight for me. Can I send it by 10 am tomorrow, your time?', note: 'Si no llegas, ofrece otra hora exacta.' },
        { say: 'I can send the first part by EOD and the rest tomorrow.', note: 'Útil cuando el cliente necesita algo para una reunión.' }
      ],
      avoid: [
        'Pensar que EOD es el final de tu día cuando el cliente está en otra zona horaria.',
        'Decir “yes” en la llamada y escribir a las 5 que necesitas más tiempo.',
        'Escribir “EOD” en tus mensajes sin la hora ni la zona horaria.'
      ],
      faq: [
        { q: '¿Qué diferencia hay entre EOD y COB?', a: 'Son muy parecidos. COB es la hora en que cierra la empresa, normalmente las 5 o 6 de la tarde. EOD es más flexible y puede ser cualquier momento antes de que acabe el día. Si es importante, pregunta la hora.' },
        { q: '¿EOD es a las 5 de la tarde o a medianoche?', a: 'En el trabajo suele ser el final de la jornada, hacia las 5 o 6 de la tarde en la zona horaria del cliente. Algunos aceptan hasta medianoche, así que confírmalo.' },
        { q: '¿Cómo se escribe EOD en un correo?', a: 'Agrega la hora y la zona horaria: “I will send the file by EOD today (5 pm ET)”. Así nadie tiene que adivinar.' }
      ]
    },
    pt: {
      title: 'O que significa “EOD”? Significado e EOD vs COB',
      description: '“EOD” é o fim do dia e “COB”, o fim do expediente. De quem é esse dia, como o fuso horário muda o seu prazo e o que responder para o cliente.',
      short: '“EOD” significa “end of day”: o cliente quer receber antes de o dia de trabalho dele acabar. “COB” é “close of business”, em geral às 17h ou 18h.',
      meaning: [
        '“Can you send it by EOD?” quer dizer “Me manda hoje, antes de eu encerrar o trabalho”. “COB” é quase igual, mas aponta mais claramente para a hora em que o escritório fecha.',
        'EOD não é uma hora exata. Para um cliente são 17h; para outro, qualquer momento antes de ele abrir o computador amanhã. Por isso vale a pena perguntar a hora.',
        'O mais importante é o fuso horário. Em janeiro, 17h em Nova York são 19h em São Paulo, e 17h em Los Angeles são 22h. O cliente costuma pensar no próprio horário, não no seu.',
        'Você também vai ouvir “EOW” (fim da semana de trabalho, em geral sexta-feira) e “EOM” (fim do mês). Nas chamadas, muita gente fala por extenso: “by end of day”.'
      ],
      clientWants: 'Ele quer receber hoje para usar, conferir ou mandar para outra pessoa. Muitas vezes existe uma reunião na manhã seguinte por trás do pedido.',
      example: [
        { who: 'client', text: 'Could you get me the updated draft by EOD?', note: 'Você consegue me mandar o rascunho atualizado até o fim do dia?' },
        { who: 'you', text: 'Yes. Just to confirm, is that 5 pm your time, New York?', note: 'Com uma pergunta curta o prazo fica exato: 17h no horário de Nova York.' },
        { who: 'client', text: 'Yes, 5 pm Eastern is perfect. I have a meeting tomorrow morning.', note: 'Isso, 17h no horário da costa leste está perfeito. Tenho uma reunião amanhã cedo.' }
      ],
      answers: [
        { say: 'Sure, you will have it by 5 pm your time.', note: 'Repita a hora, não só “EOD”.' },
        { say: 'EOD is tight for me. Can I send it by 10 am tomorrow, your time?', note: 'Se não der tempo, ofereça outro horário exato.' },
        { say: 'I can send the first part by EOD and the rest tomorrow.', note: 'Ajuda quando o cliente precisa de algo para uma reunião.' }
      ],
      avoid: [
        'Achar que EOD é o fim do seu dia quando o cliente está em outro fuso horário.',
        'Dizer “yes” na chamada e escrever às 17h que precisa de mais tempo.',
        'Escrever “EOD” nas suas mensagens sem a hora e o fuso.'
      ],
      faq: [
        { q: 'Qual a diferença entre EOD e COB?', a: 'São muito parecidos. COB é a hora em que a empresa fecha, em geral 17h ou 18h. EOD é mais flexível e pode ser qualquer momento antes de o dia acabar. Se for importante, pergunte a hora.' },
        { q: 'EOD é às 17h ou à meia-noite?', a: 'No trabalho, costuma ser o fim do expediente, por volta das 17h ou 18h no fuso do cliente. Alguns aceitam até meia-noite, então confirme.' },
        { q: 'Como escrever EOD num e-mail?', a: 'Coloque a hora e o fuso: “I will send the file by EOD today (5 pm ET)”. Assim ninguém precisa adivinhar.' }
      ]
    }
  }
}
