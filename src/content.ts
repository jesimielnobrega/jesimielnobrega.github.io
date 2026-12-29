export type Lang = 'pt' | 'en';
type Both = Record<Lang, string>;
type BothList = Record<Lang, string[]>;

export const links = {
  email: 'jesimielnobrega25@gmail.com',
  phone: '+244 942 031 240',
  whatsapp: 'https://wa.me/244942031240',
  github: 'https://github.com/jesimielnobrega',
  linkedin: 'https://www.linkedin.com/in/jesimielnobrega/',
};

export const cvUrl = (lang: Lang) => `./cv/CV-JesimielNobrega-${lang.toUpperCase()}.pdf`;

export type SystemId = 'etp' | 'sipe' | 'piga' | 'sge' | 'reprogest' | 'ipil' | 'ipel';

export interface System {
  id: SystemId;
  name: string;
  host: string;
  shot: string;
  logo: string;
  /** Cor da marca, usada para iluminar a cena quando o sistema está escolhido. */
  tone: string;
  dark?: boolean;
  scope: Both;
  full: Both;
  body: Both;
  has: BothList;
  stack: string[];
  /** Pedido do passageiro, no jogo da visita 3D. */
  ask: Both;
  /** Palavras que levam o terminal até este sistema. */
  words: string[];
}

/** Só entram sistemas que têm endereço público em produção. */
export const systems: System[] = [
  {
    id: 'etp', name: 'Acesso ETP', host: 'acessoetp.ao', shot: 'acessoEtp', logo: 'acessoetp.png', tone: '#f08a1c', dark: true,
    scope: { pt: 'O país inteiro', en: 'The whole country' },
    full: { pt: 'Acesso ao Ensino Técnico-Profissional e Magistérios', en: 'Admission to technical and teacher-training schools' },
    body: {
      pt: 'A plataforma do Ministério da Educação, gerida pelo INFQE, por onde se entra no ensino técnico em Angola. O candidato inscreve-se, paga a taxa, consulta a sala do teste, vê o resultado e confirma a matrícula no mesmo sítio.',
      en: 'The Ministry of Education platform, run by INFQE, through which students enter technical education in Angola. They apply, pay, sit the test, see the result and confirm their place in a single system.',
    },
    has: { pt: ['Inscrição online', 'Pagamento por RUPE', 'Salas e testes', 'Resultados'], en: ['Online application', 'Government payments', 'Exam rooms', 'Results'] },
    stack: ['Laravel', 'Inertia', 'React', 'Python'],
    ask: { pt: 'Terminei a 9.ª classe e quero inscrever-me no ensino técnico.', en: 'I finished 9th grade and want to apply to a technical school.' },
    words: ['acesso', 'etp', 'inscricao', 'candidat', 'nacional', 'pais', 'country', 'ministerio', 'admission', 'apply'],
  },
  {
    id: 'sipe', name: 'SIPE', host: 'sipe.ao', shot: 'sipe', logo: 'sipe.png', tone: '#4d86f5',
    scope: { pt: 'Uma província', en: 'A province' },
    full: { pt: 'Sistema Integrado Provincial da Educação', en: 'Provincial Integrated Education System' },
    body: {
      pt: 'O Gabinete Provincial da Educação de Luanda, as direcções municipais e as escolas trabalham sobre os mesmos dados, em nove módulos que vão das matrículas à estatística.',
      en: 'It puts the Luanda provincial education office, the municipal boards and the schools to work on the same data, in nine modules that go from enrolment to statistics.',
    },
    has: { pt: ['Escolas e turmas', 'Notas e pautas', 'Pedidos à secretaria', 'Estatística'], en: ['Schools and classes', 'Grades', 'Office requests', 'Statistics'] },
    stack: ['Laravel', 'Inertia', 'React', 'WebSockets'],
    ask: { pt: 'Preciso dos dados de todas as escolas da província.', en: 'I need the data from every school in the province.' },
    words: ['sipe', 'gpel', 'provinc', 'governo', 'government', 'municip'],
  },
  {
    id: 'piga', name: 'PIGA', host: 'piga.ao', shot: 'piga', logo: 'piga.svg', tone: '#9b8cf5',
    scope: { pt: 'Uma escola', en: 'A school' },
    full: { pt: 'Plataforma Integrada de Gestão Académica', en: 'Integrated Academic Management Platform' },
    body: {
      pt: 'Acompanha o aluno da matrícula ao certificado. Cada escola tem o seu endereço, a sua marca e a sua base de dados, e escolhe as áreas de que precisa.',
      en: 'It follows the student from enrolment to certificate. Each school has its own address, brand and database, and chooses the areas it needs.',
    },
    has: { pt: ['Matrículas', 'Horários', 'Pautas', 'Propinas', 'Certificados'], en: ['Enrolment', 'Timetables', 'Grade sheets', 'Fees', 'Certificates'] },
    stack: ['Laravel', 'Inertia', 'React', 'TypeScript'],
    ask: { pt: 'Quero gerir as matrículas e as propinas do meu colégio.', en: 'I want to manage enrolment and fees at my school.' },
    words: ['piga', 'escola', 'school', 'nota', 'pauta', 'matricula', 'propina', 'grade', 'colegio', 'aluno', 'student'],
  },
  {
    id: 'sge', name: 'SGE', host: 'sge.sosoft.ao', shot: 'sge', logo: 'sge.svg', tone: '#17a5d0',
    scope: { pt: 'Uma empresa', en: 'A company' },
    full: { pt: 'Sistema de Gestão Empresarial', en: 'Business Management System' },
    body: {
      pt: 'Reúne pessoal, salários com IRT e INSS, faltas e férias, documentos com validade, património e despesa. Se for preciso reprocessar Março, aplicam-se as tabelas de Março.',
      en: 'Staff, payroll with Angolan tax and social security, absences, expiring documents, assets and spending. If March has to be reprocessed, March’s tax tables apply.',
    },
    has: { pt: ['Salários', 'IRT e INSS', 'Documentos', 'Património'], en: ['Payroll', 'Tax and social security', 'Documents', 'Assets'] },
    stack: ['Laravel', 'PostgreSQL', 'React', 'TypeScript'],
    ask: { pt: 'Tenho de processar os salários da empresa até sexta-feira.', en: 'I have to run the company payroll by Friday.' },
    words: ['sge', 'empresa', 'company', 'salario', 'payroll', 'irt', 'inss', 'rh', 'funcionario', 'business'],
  },
  {
    id: 'reprogest', name: 'REPROGEST', host: 'reprogest.sosoft.ao', shot: 'reprogest', logo: 'reprogest.svg', tone: '#ee2a92',
    scope: { pt: 'O balcão de uma loja', en: 'A shop counter' },
    full: { pt: 'Gestão de reprografias e gráficas', en: 'Management for copy and print shops' },
    body: {
      pt: 'O preço sai da tabela, o papel gasto é descontado do stock e o fecho de caixa mostra a diferença, se houver. Funciona na nuvem ou num computador da loja, sem internet.',
      en: 'Prices come from the table, used paper is deducted from stock and closing the till shows any difference. It runs in the cloud or on a computer in the shop, with no internet.',
    },
    has: { pt: ['Balcão', 'Caixa e turnos', 'Controlo de papel', 'Sem internet'], en: ['Counter', 'Till and shifts', 'Paper control', 'Works offline'] },
    stack: ['Laravel', 'React', 'TypeScript'],
    ask: { pt: 'A caixa da minha gráfica não bate certo.', en: 'The till at my print shop never balances.' },
    words: ['reprogest', 'grafica', 'loja', 'shop', 'print', 'caixa', 'balcao', 'papel', 'reprografia', 'counter'],
  },
  {
    id: 'ipil', name: 'Portal do IPIL', host: 'portal.ipil.ao', shot: 'ipil', logo: 'ipil.png', tone: '#e07b3f',
    scope: { pt: 'Um instituto', en: 'An institute' },
    full: { pt: 'Instituto Politécnico Industrial de Luanda', en: 'Industrial Polytechnic Institute of Luanda' },
    body: {
      pt: 'Alunos, professores e encarregados consultam notas, horários e avisos no portal do instituto ou na aplicação Android.',
      en: 'Students, teachers and guardians check grades, timetables and notices on the institute’s portal or in the Android app.',
    },
    has: { pt: ['Portal escolar', 'Aplicação Android', 'Notas', 'Horários'], en: ['School portal', 'Android app', 'Grades', 'Timetables'] },
    stack: ['Node.js', 'Fastify', 'Prisma', 'React'],
    ask: { pt: 'Estudo no Instituto Industrial e quero ver as minhas notas.', en: 'I study at the Industrial Institute and want to see my grades.' },
    words: ['ipil', 'industrial', 'android'],
  },
  {
    id: 'ipel', name: 'Portal do IPEL', host: 'portal.ipel.ao', shot: 'ipel', logo: 'ipel.png', tone: '#6b9bd8',
    scope: { pt: 'Um instituto', en: 'An institute' },
    full: { pt: 'Instituto Politécnico de Economia de Luanda', en: 'Polytechnic Institute of Economics of Luanda' },
    body: {
      pt: 'Assenta no PIGA, com a marca do instituto. Alunos, professores e secretaria entram pelo mesmo endereço e cada um vê o que lhe compete.',
      en: 'Built on PIGA, with the institute’s brand. Students, teachers and office staff use the same address, and each one sees what concerns them.',
    },
    has: { pt: ['Alunos', 'Professores', 'Secretaria', 'Site público'], en: ['Students', 'Teachers', 'Front office', 'Public website'] },
    stack: ['Laravel', 'Inertia', 'React', 'TypeScript'],
    ask: { pt: 'Estudo no Instituto de Economia e quero ver o meu horário.', en: 'I study at the Institute of Economics and want my timetable.' },
    words: ['ipel', 'economia', 'economics'],
  },
];

export const marquee = [
  ['React', 'react'], ['React Native', 'reactnative'], ['Laravel', 'laravel'], ['Node.js', 'nodejs'], ['TypeScript', 'typescript'],
  ['JavaScript', 'javascript'], ['Python', 'python'], ['Tailwind CSS', 'tailwindcss'], ['Next.js', 'nextjs'], ['PHP', 'php'],
  ['Docker', 'docker'], ['Git', 'git'], ['PostgreSQL', 'postgresql'], ['MySQL', 'mysql'], ['MongoDB', 'mongodb'], ['C#', 'csharp'],
  ['Figma', 'figma'], ['SQLite', 'sqlite'],
] as const;

const pt = {
  nav: { visita: 'Visita 3D', sistemas: 'Sistemas', experimentar: 'Experimentar', percurso: 'Percurso', jogos: 'Jogos', contacto: 'Contacto' },
  skip: 'Saltar para o conteúdo', theme: 'Mudar o tema', menu: 'Menu', tab: 'abre num separador novo', close: 'Fechar',
  hero: {
    badge: 'Disponível para novos projectos',
    lead: 'Sistemas para',
    words: ['um país inteiro', 'uma província', 'uma escola', 'uma empresa', 'uma loja'],
    sub: 'Jesimiel Nóbrega, programador fullstack e líder técnico na SOSOFT, em Luanda.',
    see: 'Entrar no táxi', systems: 'Ver os sistemas', orbit: 'Sistemas em produção',
  },
  tour: {
    title: 'Uma volta de táxi pelos sistemas', sub: 'Cada edifício desta cidade é um sistema em produção. Conduza até lá, ou toque num edifício e o táxi leva-o.',
    start: 'Começar a visita', loading: 'A preparar a cidade', fail: 'Este navegador não consegue mostrar a cidade em 3D. Os mesmos sistemas estão na secção seguinte.', retry: 'Ver os sistemas',
    free: 'Visita', race: 'Passageiros', leave: 'Sair', horn: 'Buzinar', go: 'Ir para', where: 'Escolha o destino',
    keys: 'Use as setas ou as teclas W A S D, ou toque num edifício.', touch: 'Toque num edifício ou use o joystick.',
    visit: 'Abrir', more: 'Ver detalhes', heading: 'A caminho de', map: 'Mapa da cidade',
    raceT: 'Leve cada passageiro ao sistema certo', raceB: 'São sete passageiros e dois minutos. Leia o pedido, escolha o edifício e conduza até lá.', raceGo: 'Receber o primeiro passageiro',
    asks: 'O passageiro diz', right: 'Passageiro entregue.', wrong: 'Não é aqui. Menos 5 segundos.', left: 'Tempo', done: 'Entregues',
    endT: 'Fim do turno', endAll: 'Todos chegaram ao destino', endB: (n: number, t: number) => `${n} de 7 passageiros entregues${n === 7 ? `, com ${t} segundos de sobra` : ''}.`, again: 'Jogar de novo', best: 'Recorde', answers: 'Onde se resolve cada pedido',
    spd: 'km/h', stick: 'Joystick de condução',
  },
  shell: {
    title: 'terminal', hint: 'Escreva um comando ou uma pergunta', run: 'Executar', full: 'Abrir em ecrã inteiro',
    hello: 'Bem-vindo. Este terminal comanda o site.',
    try: 'Experimente «há algum sistema para escolas?» ou escreva ajuda.',
    help: [['visita', 'volta de táxi em 3D'], ['sistemas', 'os sistemas em produção'], ['abrir piga', 'mostra um sistema'], ['ir contacto', 'vai para uma secção'], ['quem', 'apresentação'], ['stack', 'tecnologias'], ['tema', 'claro ou escuro'], ['english', 'muda a língua'], ['jogar', 'Bug Hunter'], ['memoria', 'jogo da memória'], ['matrix', 'chuva de código'], ['cv', 'currículo em PDF'], ['whatsapp', 'abre a conversa'], ['limpar', 'limpa o ecrã']],
    who: 'Jesimiel Nóbrega, programador fullstack e líder técnico na SOSOFT, em Luanda.',
    opened: 'Aberto em baixo:', going: 'A abrir a secção', dark: 'Tema escuro.', light: 'Tema claro.', game: 'A abrir o Bug Hunter.', pairs: 'A baralhar as cartas.', tour: 'O táxi está à espera.',
    matrixOn: 'Escreva matrix outra vez para parar.', matrixOff: 'Terminado.', cv: 'A abrir o currículo.', hire: 'A abrir o WhatsApp.',
    found: 'Encontrei estes:', none: 'Comando desconhecido. Escreva ajuda para ver a lista.', near: 'Queria dizer', hi: 'Olá. Pergunte por escolas, salários ou gráficas.', thanks: 'Obrigado pela visita.',
    chips: ['visita', 'sistemas', 'escolas', 'salários', 'jogar', 'matrix'],
  },
  systems: { title: 'Sistemas em produção', sub: 'Trabalho da equipa da SOSOFT, com endereço público. Escolha um para ver o que faz.', open: 'Abrir', ride: 'Ir de táxi', shot: 'Página de entrada', pause: 'Parar a rotação', play: 'Retomar a rotação' },
  play: {
    title: 'Experimente', sub: 'Quatro tarefas que se fazem nestes sistemas.',
    map: { t: 'Inscrição em qualquer província', b: 'Escolha a província e envie uma inscrição de exemplo para o Acesso ETP.', send: 'Inscrever', sent: 'Inscrição de exemplo enviada', n1: 'inscrições em 2026/2027', n2: 'escolas aderentes', n3: 'províncias', src: 'Números publicados em acessoetp.ao.' },
    grade: { t: 'Cálculo da média', b: 'Altere as notas dos três trimestres.', term: 'trimestre', avg: 'média', pass: 'Aprovado', fail: 'Reprovado', note: 'Exemplo com média simples, de 0 a 20 valores.' },
    shop: { t: 'Venda ao balcão', b: 'Escolha as páginas e o tipo de impressão.', pages: 'Páginas', color: 'A cores', big: 'A3', duplex: 'Frente e verso', each: 'cada', paper: 'Folhas gastas', total: 'Total', tier: 'Escalão', note: 'Preços de exemplo, em kwanzas.' },
    pay: { t: 'Contribuição para o INSS', b: 'Escolha um salário base.', base: 'Salário base', worker: 'Trabalhador, 3%', firm: 'Entidade empregadora, 8%', cost: 'Custo total para a empresa', note: 'O IRT depende da tabela em vigor no mês e não entra neste exemplo.' },
  },
  about: {
    title: 'Percurso',
    p: ['A formação em informática começou no IPIL e continua na Universidade Gregório Semedo. Na SOSOFT, coordena a equipa técnica e acompanha os sistemas desde o levantamento com o cliente até à entrega em produção.'],
    facts: [['Local', 'Luanda, presencial ou remoto'], ['Línguas', 'Português e inglês intermédio']],
    path: [['Actual', 'Líder técnico e programador sénior', 'SOSOFT', 'Arquitectura, coordenação da equipa e entrega dos sistemas.'], ['Actual', 'Engenharia Informática', 'Universidade Gregório Semedo', 'Licenciatura em curso.'], ['Anterior', 'Programador freelancer', 'ESSJ', 'Acesso ETP e sistema de correcção de provas.'], ['Anterior', 'Apoio técnico e desenvolvimento', 'AGIM Corporate', 'Suporte aos utilizadores e loja online.'], ['Formação', 'Técnico de Informática', 'IPIL', 'Instituto Politécnico Industrial de Luanda.']],
    stack: 'Tecnologias',
  },
  games: { title: 'Jogue um pouco', sub: 'O recorde fica guardado neste aparelho.', bug: ['Bug Hunter', 'Elimine os bugs antes que cheguem à produção.'], pair: ['Jogo da memória', 'Encontre os pares de tecnologias no menor tempo.'], taxi: ['Passageiros', 'Leve sete pessoas ao sistema certo em dois minutos.'], play: 'Jogar', best: 'Recorde', secs: 's' },
  contact: {
    title: 'Vamos conversar', sub: 'Escolha o assunto e a mensagem fica pronta a enviar.',
    name: 'O seu nome', about: 'Assunto', topics: ['um sistema novo', 'melhorias num sistema', 'uma vaga na equipa', 'outro assunto'],
    msg: (n: string, t: string) => `Olá, Jesimiel.${n ? ` Sou ${n}.` : ''} Vi o seu portfólio e gostaria de falar sobre ${t}.`,
    send: 'Enviar no WhatsApp', copy: 'Copiar email', copied: 'Email copiado', cv: 'Currículo em PDF', end: 'Luanda, Angola',
  },
  dock: { inicio: 'Início', term: 'Terminal' },
};

type Copy = typeof pt;

const en: Copy = {
  nav: { visita: '3D tour', sistemas: 'Systems', experimentar: 'Try them', percurso: 'Background', jogos: 'Games', contacto: 'Contact' },
  skip: 'Skip to content', theme: 'Change theme', menu: 'Menu', tab: 'opens in a new tab', close: 'Close',
  hero: {
    badge: 'Available for new projects', lead: 'Systems for', words: ['a whole country', 'a province', 'a school', 'a company', 'a shop'],
    sub: 'Jesimiel Nóbrega, full-stack developer and tech lead at SOSOFT, in Luanda.',
    see: 'Get in the taxi', systems: 'See the systems', orbit: 'Systems in production',
  },
  tour: {
    title: 'A taxi ride through the systems', sub: 'Every building in this city is a system in production. Drive there, or tap a building and the taxi takes you.',
    start: 'Start the tour', loading: 'Getting the city ready', fail: 'This browser cannot show the city in 3D. The same systems are in the next section.', retry: 'See the systems',
    free: 'Tour', race: 'Passengers', leave: 'Leave', horn: 'Horn', go: 'Go to', where: 'Choose where to go',
    keys: 'Use the arrow keys or W A S D, or tap a building.', touch: 'Tap a building or use the joystick.',
    visit: 'Open', more: 'See details', heading: 'On the way to', map: 'City map',
    raceT: 'Take each passenger to the right system', raceB: 'Seven passengers, two minutes. Read the request, choose the building and drive there.', raceGo: 'Pick up the first passenger',
    asks: 'The passenger says', right: 'Passenger delivered.', wrong: 'Not here. Minus 5 seconds.', left: 'Time', done: 'Delivered',
    endT: 'End of the shift', endAll: 'Everyone got where they needed to go', endB: (n, t) => `${n} of 7 passengers delivered${n === 7 ? `, with ${t} seconds to spare` : ''}.`, again: 'Play again', best: 'Best result', answers: 'Where each request is solved',
    spd: 'km/h', stick: 'Driving joystick',
  },
  shell: {
    title: 'terminal', hint: 'Type a command or a question', run: 'Run', full: 'Open full screen',
    hello: 'Welcome. This terminal drives the site.', try: 'Try “is there a system for schools?” or type help.',
    help: [['tour', '3D taxi ride'], ['systems', 'systems in production'], ['open piga', 'shows a system'], ['go contact', 'goes to a section'], ['who', 'introduction'], ['stack', 'technologies'], ['theme', 'light or dark'], ['portugues', 'changes the language'], ['play', 'Bug Hunter'], ['memory', 'memory game'], ['matrix', 'code rain'], ['cv', 'CV as a PDF'], ['whatsapp', 'opens the chat'], ['clear', 'clears the screen']],
    who: 'Jesimiel Nóbrega, full-stack developer and tech lead at SOSOFT, in Luanda.',
    opened: 'Open below:', going: 'Opening section', dark: 'Dark theme.', light: 'Light theme.', game: 'Opening Bug Hunter.', pairs: 'Shuffling the cards.', tour: 'The taxi is waiting.',
    matrixOn: 'Type matrix again to stop.', matrixOff: 'Done.', cv: 'Opening the CV.', hire: 'Opening WhatsApp.',
    found: 'These match:', none: 'Unknown command. Type help for the list.', near: 'Did you mean', hi: 'Hello. Ask about schools, payroll or print shops.', thanks: 'Thank you for visiting.',
    chips: ['tour', 'systems', 'schools', 'payroll', 'play', 'matrix'],
  },
  systems: { title: 'Systems in production', sub: 'Work by the team at SOSOFT, each with a public address. Choose one to see what it does.', open: 'Open', ride: 'Go by taxi', shot: 'Landing page', pause: 'Pause rotation', play: 'Resume rotation' },
  play: {
    title: 'Try them', sub: 'Four tasks people do in these systems.',
    map: { t: 'Apply from any province', b: 'Choose a province and send a sample application to Acesso ETP.', send: 'Apply', sent: 'Sample application sent', n1: 'applications in 2026/2027', n2: 'schools taking part', n3: 'provinces', src: 'Figures published on acessoetp.ao.' },
    grade: { t: 'Working out the average', b: 'Change the grades for the three terms.', term: 'term', avg: 'average', pass: 'Passed', fail: 'Failed', note: 'Example using a plain average, from 0 to 20.' },
    shop: { t: 'Counter sale', b: 'Choose the pages and the type of print.', pages: 'Pages', color: 'Colour', big: 'A3', duplex: 'Double-sided', each: 'each', paper: 'Sheets used', total: 'Total', tier: 'Tier', note: 'Example prices, in kwanzas.' },
    pay: { t: 'Social security contributions', b: 'Choose a base salary.', base: 'Base salary', worker: 'Employee, 3%', firm: 'Employer, 8%', cost: 'Total cost to the company', note: 'Income tax depends on the table in force that month and is left out of this example.' },
  },
  about: {
    title: 'Background',
    p: ['Training in computing began at IPIL and continues at Universidade Gregório Semedo. At SOSOFT he coordinates the engineering team and follows the systems from the first meetings with the client to delivery in production.'],
    facts: [['Location', 'Luanda, on site or remote'], ['Languages', 'Portuguese and intermediate English']],
    path: [['Current', 'Tech lead and senior developer', 'SOSOFT', 'Architecture, team coordination and system delivery.'], ['Current', 'Computer Engineering', 'Universidade Gregório Semedo', 'Degree in progress.'], ['Earlier', 'Freelance developer', 'ESSJ', 'Acesso ETP and an exam-marking system.'], ['Earlier', 'Technical support and development', 'AGIM Corporate', 'User support and online shop.'], ['Training', 'Computer technician', 'IPIL', 'Industrial Polytechnic Institute of Luanda.']],
    stack: 'Technologies',
  },
  games: { title: 'Play for a while', sub: 'Your best result stays on this device.', bug: ['Bug Hunter', 'Clear the bugs before they reach production.'], pair: ['Memory game', 'Match the technologies in the shortest time.'], taxi: ['Passengers', 'Take seven people to the right system in two minutes.'], play: 'Play', best: 'Best', secs: 's' },
  contact: {
    title: 'Let’s talk', sub: 'Choose a topic and the message is ready to send.',
    name: 'Your name', about: 'Topic', topics: ['a new system', 'improving a system', 'a job on the team', 'something else'],
    msg: (n, t) => `Hello, Jesimiel.${n ? ` I’m ${n}.` : ''} I saw your portfolio and would like to talk about ${t}.`,
    send: 'Send on WhatsApp', copy: 'Copy email', copied: 'Email copied', cv: 'CV as a PDF', end: 'Luanda, Angola',
  },
  dock: { inicio: 'Home', term: 'Terminal' },
};

export const copy: Record<Lang, Copy> = { pt, en };
