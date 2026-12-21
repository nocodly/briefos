import type { GlossaryTerm } from '../types'

export const kickoff: GlossaryTerm = {
  slug: 'kickoff',
  term: 'kickoff',
  topic: 'meetings',
  related: ['deliverables', 'milestone', 'touch-base'],
  updated: '2026-12-21',
  text: {
    en: {
      title: 'What is a “kickoff” call? Meaning and what to ask',
      description: 'A kickoff call is the first meeting that starts a project. What the client expects, an example and the questions to ask so scope, dates and payment are clear.',
      short: 'A kickoff (or kick-off) is the first meeting that officially starts a project, where you agree on goals, deliverables, dates and how you will work together.',
      meaning: [
        'The word comes from sport: the kick that starts the game. At work, the kickoff call or kickoff meeting is the start of the project, usually right after the contract is signed.',
        'On the call you meet the people, confirm what will be delivered and when, who gives feedback, how you will communicate and what the client needs to send you (access, files, texts).',
        'For a freelancer it is the best moment to remove doubts. Everything that is unclear after the kickoff will be harder and more expensive to fix later.'
      ],
      clientWants: 'They want to see that you understood the project, align expectations and get the work started.',
      example: [
        { who: 'client', text: 'Let’s schedule a kickoff call for Tuesday to go over the details.' },
        { who: 'you', text: 'Great. I will send a short agenda: goals, deliverables, timeline, and what I need from your side.', note: 'An agenda shows you are organized and keeps the call short.' },
        { who: 'client', text: 'Perfect. I’ll invite our marketing lead too.' }
      ],
      answers: [
        { say: 'Who will give feedback and approve the work?', note: 'One decision maker saves weeks of back and forth.' },
        { say: 'Can we confirm the deliverables and the first deadline?', note: 'Say them back so both sides agree.' },
        { say: 'I will send a short summary after the call.', note: 'A written summary is your proof of what was agreed.' }
      ],
      avoid: [
        'Joining without having read the brief or the contract.',
        'Leaving the call without dates, a feedback owner and next steps.',
        'Agreeing to new ideas that are not in the scope without talking about price.'
      ],
      faq: [
        { q: 'Is it “kickoff”, “kick-off” or “kick off”?', a: '“Kickoff” and “kick-off” are the noun (a kickoff call). “Kick off” is the verb: “Let’s kick off the project on Monday.”' },
        { q: 'How long is a kickoff call?', a: 'Usually 30–60 minutes. Small freelance projects often need only 30 minutes if you send an agenda first.' },
        { q: 'What should I send after the kickoff?', a: 'A short email with goals, deliverables, dates, who approves the work and the next step. Ask the client to confirm it.' }
      ]
    },
    es: {
      title: '¿Qué es una llamada “kickoff”? Significado y uso',
      description: 'La llamada kickoff es la primera reunión que arranca un proyecto. Qué espera el cliente, un ejemplo y qué preguntar para aclarar alcance, fechas y pago.',
      short: 'Un kickoff (o kick-off) es la primera reunión que da inicio oficial a un proyecto: se acuerdan objetivos, entregables, fechas y la forma de trabajar.',
      meaning: [
        'La palabra viene del deporte: el saque inicial del partido. En el trabajo, la kickoff call o kickoff meeting es el arranque del proyecto, normalmente justo después de firmar el contrato.',
        'En la llamada conoces al equipo, confirman qué se va a entregar y cuándo, quién da el feedback, cómo se van a comunicar y qué te tiene que enviar el cliente (accesos, archivos, textos).',
        'Para un freelancer es el mejor momento para sacarse las dudas. Todo lo que quede poco claro después del kickoff será más difícil y más caro de arreglar después.'
      ],
      clientWants: 'Quiere ver que entendiste el proyecto, alinear expectativas y que el trabajo arranque.',
      example: [
        { who: 'client', text: 'Let’s schedule a kickoff call for Tuesday to go over the details.', note: 'Agendemos una llamada de arranque el martes para ver los detalles.' },
        { who: 'you', text: 'Great. I will send a short agenda: goals, deliverables, timeline, and what I need from your side.', note: 'Una agenda muestra que eres ordenado y acorta la llamada.' },
        { who: 'client', text: 'Perfect. I’ll invite our marketing lead too.', note: 'Perfecto. También invito a nuestra responsable de marketing.' }
      ],
      answers: [
        { say: 'Who will give feedback and approve the work?', note: 'Una sola persona que decide ahorra semanas de idas y vueltas.' },
        { say: 'Can we confirm the deliverables and the first deadline?', note: 'Repítelos para que los dos estén de acuerdo.' },
        { say: 'I will send a short summary after the call.', note: 'Un resumen por escrito es tu prueba de lo acordado.' }
      ],
      avoid: [
        'Entrar sin haber leído el brief o el contrato.',
        'Terminar la llamada sin fechas, sin responsable del feedback y sin próximos pasos.',
        'Aceptar ideas nuevas que no están en el alcance sin hablar del precio.'
      ],
      faq: [
        { q: '¿Se escribe “kickoff”, “kick-off” o “kick off”?', a: '“Kickoff” y “kick-off” son el sustantivo (una kickoff call). “Kick off” es el verbo: “Let’s kick off the project on Monday” (arranquemos el proyecto el lunes).' },
        { q: '¿Cuánto dura una llamada kickoff?', a: 'Normalmente de 30 a 60 minutos. En proyectos freelance chicos suelen bastar 30 minutos si mandas una agenda antes.' },
        { q: '¿Qué envío después del kickoff?', a: 'Un correo corto con objetivos, entregables, fechas, quién aprueba el trabajo y el próximo paso. Pide al cliente que lo confirme.' }
      ]
    },
    pt: {
      title: 'O que é uma chamada “kickoff”? Significado e uso',
      description: 'A chamada kickoff é a primeira reunião que dá início ao projeto. O que o cliente espera, um exemplo e o que perguntar sobre escopo, prazos e pagamento.',
      short: 'Kickoff (ou kick-off) é a primeira reunião que dá início oficial a um projeto: vocês combinam objetivos, entregas, prazos e o jeito de trabalhar.',
      meaning: [
        'A palavra vem do esporte: o pontapé inicial da partida. No trabalho, a kickoff call ou kickoff meeting é o começo do projeto, normalmente logo depois de assinar o contrato.',
        'Na chamada você conhece as pessoas, confirma o que vai ser entregue e quando, quem dá o feedback, como vão se comunicar e o que o cliente precisa te mandar (acessos, arquivos, textos).',
        'Para o freelancer é o melhor momento para tirar dúvidas. Tudo o que ficar confuso depois do kickoff vai ser mais difícil e mais caro de resolver depois.'
      ],
      clientWants: 'Ele quer ver que você entendeu o projeto, alinhar expectativas e começar o trabalho.',
      example: [
        { who: 'client', text: 'Let’s schedule a kickoff call for Tuesday to go over the details.', note: 'Vamos marcar uma chamada de kickoff na terça para ver os detalhes.' },
        { who: 'you', text: 'Great. I will send a short agenda: goals, deliverables, timeline, and what I need from your side.', note: 'Uma pauta mostra organização e deixa a chamada curta.' },
        { who: 'client', text: 'Perfect. I’ll invite our marketing lead too.', note: 'Perfeito. Vou chamar nossa líder de marketing também.' }
      ],
      answers: [
        { say: 'Who will give feedback and approve the work?', note: 'Uma pessoa só decidindo economiza semanas de idas e vindas.' },
        { say: 'Can we confirm the deliverables and the first deadline?', note: 'Repita para os dois concordarem.' },
        { say: 'I will send a short summary after the call.', note: 'Um resumo por escrito é sua prova do que foi combinado.' }
      ],
      avoid: [
        'Entrar sem ter lido o briefing ou o contrato.',
        'Sair da chamada sem prazos, sem responsável pelo feedback e sem próximos passos.',
        'Aceitar ideias novas fora do escopo sem falar de preço.'
      ],
      faq: [
        { q: 'É “kickoff”, “kick-off” ou “kick off”?', a: '“Kickoff” e “kick-off” são o substantivo (uma kickoff call). “Kick off” é o verbo: “Let’s kick off the project on Monday” (vamos começar o projeto na segunda).' },
        { q: 'Quanto tempo dura uma chamada kickoff?', a: 'Normalmente de 30 a 60 minutos. Em projetos freelance pequenos, 30 minutos costumam bastar se você mandar uma pauta antes.' },
        { q: 'O que enviar depois do kickoff?', a: 'Um e-mail curto com objetivos, entregas, prazos, quem aprova o trabalho e o próximo passo. Peça para o cliente confirmar.' }
      ]
    }
  }
}
