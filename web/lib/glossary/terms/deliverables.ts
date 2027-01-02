import type { GlossaryTerm } from '../types'

export const deliverables: GlossaryTerm = {
  slug: 'deliverables',
  term: 'deliverables',
  topic: 'scope',
  related: ['scope-creep', 'milestone', 'sign-off', 'retainer'],
  updated: '2026-12-14',
  text: {
    en: {
      title: 'What does “deliverables” mean? Meaning and examples',
      description: '“Deliverables” are the finished things you hand over to the client: files, pages, reports. Examples by job, a call example and what to answer.',
      short: '“Deliverables” are the specific finished things you agree to hand over to the client, such as files, pages, designs or reports.',
      meaning: [
        'A deliverable is a result the client can open, use or check. “What are the deliverables?” means “What exactly will I get from you at the end?”.',
        'It is not the same as your work. “Research competitors” is a task. “A 5-page PDF with 10 competitors compared” is a deliverable.',
        'Examples: a developer delivers the source code and a live site; a designer delivers a Figma file and exported logos; a marketer delivers 12 posts and a monthly report; a virtual assistant delivers a cleaned contact list.',
        'For a freelancer the list of deliverables is your protection. If something is not on the list, it is extra work, and you can talk about extra payment.'
      ],
      clientWants: 'They want to know exactly what they are paying for: what, how many, in what format and when. Often they need it for a contract or to explain the cost to their boss.',
      example: [
        { who: 'client', text: 'Before I sign off on the budget, can you walk me through the deliverables?' },
        { who: 'you', text: 'Sure. You get three things: a five-page website, the Figma source file, and a short video that shows how to edit the text. Two rounds of changes are included.', note: 'A number, a format and a limit on changes.' },
        { who: 'client', text: 'Perfect. Put that in the proposal and we are good to go.' }
      ],
      answers: [
        { say: 'The deliverables are A, B and C. I will list them in the proposal.', note: 'Short on the call, exact in writing.' },
        { say: 'What format do you need the files in?', note: 'Avoids doing the export twice.' },
        { say: 'That is not in the current deliverables, but I can quote it separately.', note: 'A polite answer when the client asks for something extra.' }
      ],
      avoid: [
        'Vague items like “website design” with no number of pages or revisions.',
        'Promising results you do not control, like “first place on Google”, as a deliverable.',
        'Starting work when the deliverables were only said on a call and never written down.'
      ],
      faq: [
        { q: 'What is the difference between a deliverable and a milestone?', a: 'A deliverable is the thing you hand over. A milestone is a point in the project, often with a date and a payment. One milestone can include several deliverables.' },
        { q: 'What is the difference between scope and deliverables?', a: 'Scope is all the work that is included in the project. Deliverables are the finished results of that work.' },
        { q: 'How do I write deliverables in a proposal?', a: 'One line per item: what it is, how many, the format, the number of revisions and the date. For example: “3 logo concepts, PNG and SVG, 2 rounds of changes, by 15 May”.' }
      ]
    },
    es: {
      title: '¿Qué significa “deliverables”? Significado y ejemplo',
      description: '“Deliverables” son los entregables: lo que le das terminado al cliente, como archivos, páginas o informes. Ejemplos por profesión y qué responder.',
      short: '“Deliverables” son los entregables: las cosas concretas y terminadas que acuerdas darle al cliente, como archivos, páginas, diseños o informes.',
      meaning: [
        'Un “deliverable” es un resultado que el cliente puede abrir, usar o revisar. “What are the deliverables?” quiere decir “¿Qué voy a recibir exactamente al final?”.',
        'No es lo mismo que tu trabajo. “Investigar a la competencia” es una tarea. “Un PDF de 5 páginas que compara 10 competidores” es un entregable.',
        'Ejemplos: un desarrollador entrega el código y el sitio publicado; un diseñador, el archivo de Figma y los logos exportados; alguien de marketing, 12 publicaciones y un informe mensual; un asistente virtual, una lista de contactos depurada.',
        'Para un freelancer, la lista de entregables es una protección. Si algo no está en la lista, es trabajo extra y puedes hablar de un pago adicional.'
      ],
      clientWants: 'Quiere saber exactamente por qué está pagando: qué, cuántos, en qué formato y cuándo. Muchas veces lo necesita para el contrato o para justificar el gasto ante su jefe.',
      example: [
        { who: 'client', text: 'Before I sign off on the budget, can you walk me through the deliverables?', note: 'Antes de aprobar el presupuesto, ¿me explicas qué vas a entregar?' },
        { who: 'you', text: 'Sure. You get three things: a five-page website, the Figma source file, and a short video that shows how to edit the text. Two rounds of changes are included.', note: 'Dices cantidad, formato y un límite de cambios.' },
        { who: 'client', text: 'Perfect. Put that in the proposal and we are good to go.', note: 'Perfecto. Ponlo en la propuesta y arrancamos.' }
      ],
      answers: [
        { say: 'The deliverables are A, B and C. I will list them in the proposal.', note: 'Breve en la llamada, exacto por escrito.' },
        { say: 'What format do you need the files in?', note: 'Preguntas el formato y te ahorras exportar todo dos veces.' },
        { say: 'That is not in the current deliverables, but I can quote it separately.', note: 'Una forma amable de responder cuando te piden algo extra.' }
      ],
      avoid: [
        'Poner cosas vagas como “website design” sin decir cuántas páginas ni cuántas revisiones.',
        'Prometer como entregable algo que no depende de ti, como “el primer lugar en Google”.',
        'Empezar a trabajar cuando los entregables solo se hablaron en la llamada y nadie los escribió.'
      ],
      faq: [
        { q: '¿Qué diferencia hay entre deliverable y milestone?', a: 'El deliverable es lo que entregas. El milestone es un hito del proyecto, muchas veces con fecha y pago. Un mismo hito puede incluir varios entregables.' },
        { q: '¿Qué diferencia hay entre scope y deliverables?', a: 'El scope (alcance) es todo el trabajo incluido en el proyecto. Los deliverables son los resultados terminados de ese trabajo.' },
        { q: '¿Cómo escribo los deliverables en una propuesta en inglés?', a: 'Una línea por cada uno: qué es, cuántos, formato, número de revisiones y fecha. Por ejemplo: “3 logo concepts, PNG and SVG, 2 rounds of changes, by 15 May”.' }
      ]
    },
    pt: {
      title: 'O que significa “deliverables”? Significado e uso',
      description: '“Deliverables” são os entregáveis: o que você passa pronto para o cliente, como arquivos, páginas ou relatórios. Exemplos por área e o que responder.',
      short: '“Deliverables” são os entregáveis: as coisas concretas e prontas que você combina de entregar ao cliente, como arquivos, páginas, designs ou relatórios.',
      meaning: [
        'Um “deliverable” é um resultado que o cliente consegue abrir, usar ou conferir. “What are the deliverables?” quer dizer “O que exatamente eu vou receber no final?”.',
        'Não é a mesma coisa que o seu trabalho. “Pesquisar concorrentes” é uma tarefa. “Um PDF de 5 páginas comparando 10 concorrentes” é um entregável.',
        'Exemplos: um desenvolvedor entrega o código e o site no ar; um designer, o arquivo do Figma e os logos exportados; quem trabalha com marketing, 12 posts e um relatório mensal; um assistente virtual, uma lista de contatos revisada.',
        'Para um freelancer, a lista de entregáveis é uma proteção. Se algo não está na lista, é trabalho extra, e dá para conversar sobre um pagamento a mais.'
      ],
      clientWants: 'Ele quer saber exatamente pelo que está pagando: o quê, quantos, em que formato e quando. Muitas vezes precisa disso para o contrato ou para explicar o custo ao chefe.',
      example: [
        { who: 'client', text: 'Before I sign off on the budget, can you walk me through the deliverables?', note: 'Antes de eu aprovar o orçamento, você me explica o que vai entregar?' },
        { who: 'you', text: 'Sure. You get three things: a five-page website, the Figma source file, and a short video that shows how to edit the text. Two rounds of changes are included.', note: 'Você diz a quantidade, o formato e o limite de alterações.' },
        { who: 'client', text: 'Perfect. Put that in the proposal and we are good to go.', note: 'Perfeito. Coloca isso na proposta e podemos começar.' }
      ],
      answers: [
        { say: 'The deliverables are A, B and C. I will list them in the proposal.', note: 'Curto na chamada, exato por escrito.' },
        { say: 'What format do you need the files in?', note: 'Você pergunta o formato e evita exportar tudo de novo.' },
        { say: 'That is not in the current deliverables, but I can quote it separately.', note: 'Um jeito educado de responder quando pedem algo a mais.' }
      ],
      avoid: [
        'Colocar itens vagos como “website design” sem dizer quantas páginas e quantas revisões.',
        'Prometer como entregável algo que não depende de você, como “primeiro lugar no Google”.',
        'Começar a trabalhar quando os entregáveis só foram falados na chamada e ninguém escreveu.'
      ],
      faq: [
        { q: 'Qual a diferença entre deliverable e milestone?', a: 'O deliverable é o que você entrega. O milestone é um marco do projeto, muitas vezes com data e pagamento. Um mesmo marco pode incluir vários entregáveis.' },
        { q: 'Qual a diferença entre scope e deliverables?', a: 'O scope (escopo) é todo o trabalho incluído no projeto. Os deliverables são os resultados prontos desse trabalho.' },
        { q: 'Como escrever os deliverables numa proposta em inglês?', a: 'Uma linha por item: o que é, quantos, formato, número de revisões e data. Por exemplo: “3 logo concepts, PNG and SVG, 2 rounds of changes, by 15 May”.' }
      ]
    }
  }
}
