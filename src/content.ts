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

export type SystemId = 'etp' | 'sipe' | 'piga' | 'sge' | 'reprogest' | 'ipil' | 'ipel' | 'chenes';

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
      pt: 'A plataforma do Ministério da Educação, gerida pelo INFQE, por onde se entra no ensino técnico em Angola. O candidato inscreve-se, paga, faz o teste, vê o resultado e confirma a matrícula sem mudar de sistema.',
      en: 'The Ministry of Education platform, run by INFQE, through which students enter technical education in Angola. They apply, pay, sit the test, see the result and confirm their place in a single system.',
    },
    has: { pt: ['Inscrição online', 'Pagamento por RUPE', 'Salas e testes', 'Resultados'], en: ['Online application', 'Government payments', 'Exam rooms', 'Results'] },
    stack: ['Laravel', 'Inertia', 'React', 'Python'],
    words: ['acesso', 'etp', 'inscricao', 'candidat', 'nacional', 'pais', 'country', 'ministerio', 'admission', 'apply'],
  },
  {
    id: 'sipe', name: 'SIPE', host: 'sipe.ao', shot: 'sipe', logo: 'sipe.png', tone: '#4d86f5',
    scope: { pt: 'Uma província', en: 'A province' },
    full: { pt: 'Sistema Integrado Provincial da Educação', en: 'Provincial Integrated Education System' },
    body: {
      pt: 'Põe o Gabinete Provincial da Educação de Luanda, as direcções municipais e as escolas a trabalhar sobre os mesmos dados, em nove módulos que vão das matrículas à estatística.',
      en: 'It puts the Luanda provincial education office, the municipal boards and the schools to work on the same data, in nine modules that go from enrolment to statistics.',
    },
    has: { pt: ['Escolas e turmas', 'Notas e pautas', 'Pedidos à secretaria', 'Estatística'], en: ['Schools and classes', 'Grades', 'Office requests', 'Statistics'] },
    stack: ['Laravel', 'Inertia', 'React', 'WebSockets'],
    words: ['sipe', 'gpel', 'provinc', 'governo', 'government', 'municip'],
  },
  {
    id: 'piga', name: 'PIGA', host: 'piga.ao', shot: 'piga', logo: 'piga.svg', tone: '#9b8cf5',
    scope: { pt: 'Uma escola', en: 'A school' },
    full: { pt: 'Plataforma Integrada de Gestão Académica', en: 'Integrated Academic Management Platform' },
    body: {
      pt: 'A escola inteira num só sistema, da matrícula ao certificado. Cada escola tem o seu endereço, a sua marca e a sua base de dados, e contrata só as áreas de que precisa.',
      en: 'The whole school in one system, from enrolment to certificate. Each school has its own address, brand and database, and licenses only the areas it needs.',
    },
    has: { pt: ['Matrículas', 'Horários', 'Pautas', 'Propinas', 'Certificados'], en: ['Enrolment', 'Timetables', 'Grade sheets', 'Fees', 'Certificates'] },
    stack: ['Laravel', 'Inertia', 'React', 'TypeScript'],
    words: ['piga', 'escola', 'school', 'nota', 'pauta', 'matricula', 'propina', 'grade', 'colegio', 'aluno', 'student'],
  },
  {
    id: 'sge', name: 'SGE', host: 'sge.sosoft.ao', shot: 'sge', logo: 'sge.svg', tone: '#17a5d0',
    scope: { pt: 'Uma empresa', en: 'A company' },
    full: { pt: 'Sistema de Gestão Empresarial', en: 'Business Management System' },
    body: {
      pt: 'Pessoas, salários com IRT e INSS, ausências, documentos com validade, património e despesa. A lei fica presa ao mês: reprocessar Março usa a lei de Março.',
      en: 'People, payroll with Angolan tax and social security, absences, expiring documents, assets and spending. The law stays tied to the month: reprocessing March uses March’s law.',
    },
    has: { pt: ['Salários', 'IRT e INSS', 'Documentos', 'Património'], en: ['Payroll', 'Tax and social security', 'Documents', 'Assets'] },
    stack: ['Laravel', 'PostgreSQL', 'React', 'TypeScript'],
    words: ['sge', 'empresa', 'company', 'salario', 'payroll', 'irt', 'inss', 'rh', 'funcionario', 'business'],
  },
  {
    id: 'reprogest', name: 'REPROGEST', host: 'reprogest.sosoft.ao', shot: 'reprogest', logo: 'reprogest.svg', tone: '#ee2a92',
    scope: { pt: 'O balcão de uma loja', en: 'A shop counter' },
    full: { pt: 'Gestão de reprografias e gráficas', en: 'Management for copy and print shops' },
    body: {
      pt: 'O preço vem da tabela, o papel baixa sozinho e a caixa bate no fim do dia. Corre na nuvem ou num computador da loja, sem depender da internet.',
      en: 'Prices come from the table, paper stock goes down by itself and the till balances at the end of the day. It runs in the cloud or on a computer in the shop, with no internet needed.',
    },
    has: { pt: ['Balcão', 'Caixa e turnos', 'Controlo de papel', 'Sem internet'], en: ['Counter', 'Till and shifts', 'Paper control', 'Works offline'] },
    stack: ['Laravel', 'React', 'TypeScript'],
    words: ['reprogest', 'grafica', 'loja', 'shop', 'print', 'caixa', 'balcao', 'papel', 'reprografia', 'counter'],
  },
  {
    id: 'ipil', name: 'Portal do IPIL', host: 'portal.ipil.ao', shot: 'ipil', logo: 'ipil.png', tone: '#e07b3f',
    scope: { pt: 'Um instituto', en: 'An institute' },
    full: { pt: 'Instituto Politécnico Industrial de Luanda', en: 'Industrial Polytechnic Institute of Luanda' },
    body: {
      pt: 'O portal escolar do instituto onde me formei como técnico de informática, com aplicação Android para alunos e professores.',
      en: 'The school portal of the institute where I trained as a computer technician, with an Android app for students and teachers.',
    },
    has: { pt: ['Portal escolar', 'Aplicação Android', 'Notas', 'Horários'], en: ['School portal', 'Android app', 'Grades', 'Timetables'] },
    stack: ['Node.js', 'Fastify', 'Prisma', 'React'],
    words: ['ipil', 'industrial', 'android'],
  },
  {
    id: 'ipel', name: 'Portal do IPEL', host: 'portal.ipel.ao', shot: 'ipel', logo: 'ipel.png', tone: '#6b9bd8',
    scope: { pt: 'Um instituto', en: 'An institute' },
    full: { pt: 'Instituto Politécnico de Economia de Luanda', en: 'Polytechnic Institute of Economics of Luanda' },
    body: {
      pt: 'O PIGA vestido com a marca do instituto: alunos, professores e secretaria entram pelo mesmo endereço, e cada um vê o que lhe compete.',
      en: 'PIGA wearing the institute’s brand: students, teachers and office staff come in through the same address, and each one sees what concerns them.',
    },
    has: { pt: ['Alunos', 'Professores', 'Secretaria', 'Site público'], en: ['Students', 'Teachers', 'Front office', 'Public website'] },
    stack: ['Laravel', 'Inertia', 'React', 'TypeScript'],
    words: ['ipel', 'economia', 'economics'],
  },
  {
    id: 'chenes', name: 'Chenes', host: 'chenes.ao', shot: 'chenes', logo: 'chenes.png', tone: '#a06cf0',
    scope: { pt: 'Petróleo e gás', en: 'Oil and gas' },
    full: { pt: 'Site de uma empresa de serviços petrolíferos', en: 'Website for an oil-services company' },
    body: {
      pt: 'O site institucional da Chenes, com os serviços técnicos para óleo e gás, área de investidores e notícias.',
      en: 'The corporate website of Chenes, with its technical services for oil and gas, an investors area and news.',
    },
    has: { pt: ['Site institucional', 'Investidores', 'Notícias'], en: ['Corporate site', 'Investors', 'News'] },
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
    words: ['chenes', 'petroleo', 'oil', 'gas', 'site', 'website'],
  },
];

export const marquee = [
  ['React', 'react'], ['React Native', 'reactnative'], ['Laravel', 'laravel'], ['Node.js', 'nodejs'], ['TypeScript', 'typescript'],
  ['JavaScript', 'javascript'], ['Python', 'python'], ['Tailwind CSS', 'tailwindcss'], ['Next.js', 'nextjs'], ['PHP', 'php'],
  ['Docker', 'docker'], ['Git', 'git'], ['PostgreSQL', 'postgresql'], ['MySQL', 'mysql'], ['MongoDB', 'mongodb'], ['C#', 'csharp'],
  ['Figma', 'figma'], ['SQLite', 'sqlite'],
] as const;

const pt = {
  nav: { sistemas: 'Sistemas', experimentar: 'Experimentar', sobre: 'Sobre', jogos: 'Jogos', contacto: 'Contacto' },
  skip: 'Saltar para o conteúdo', theme: 'Mudar o tema', menu: 'Menu', tab: 'abre num separador novo', close: 'Fechar',
  hero: {
    badge: 'Disponível para novos projectos',
    lead: 'Construo sistemas para',
    words: ['um país inteiro', 'uma província', 'uma escola', 'uma empresa', 'uma loja'],
    sub: 'Sou o Jesimiel Nóbrega, programador fullstack e líder técnico na SOSOFT, em Luanda. Pergunte ao terminal o que quiser, ou toque num dos sistemas à volta.',
    see: 'Ver os sistemas', cv: 'Ver CV', orbit: 'Sistemas em que trabalho',
  },
  shell: {
    title: 'jesimiel: terminal', hint: 'Escreva um comando ou uma pergunta', run: 'Executar', full: 'Abrir em ecrã inteiro',
    hello: 'Olá. Este terminal comanda o site.',
    try: 'Experimente «fez algo para escolas?» ou escreva ajuda.',
    help: [['sistemas', 'a lista do que está em produção'], ['abrir piga', 'mostra esse sistema'], ['ir contacto', 'leva-o a uma secção'], ['quem', 'quem eu sou'], ['stack', 'com que trabalho'], ['tema', 'claro ou escuro'], ['english', 'muda a língua'], ['jogar', 'caça aos bugs'], ['memoria', 'jogo dos pares'], ['matrix', 'veja por si'], ['cv', 'o meu currículo'], ['sudo contratar', 'fala comigo no WhatsApp'], ['limpar', 'limpa o ecrã']],
    who: 'Jesimiel Nóbrega, programador fullstack e líder técnico na SOSOFT. Vivo em Luanda e construo plataformas para o Estado, escolas e empresas.',
    opened: 'Aberto em baixo:', going: 'A caminho:', dark: 'Tema escuro.', light: 'Tema claro.', game: 'A abrir o Bug Hunter. Boa caçada.', pairs: 'A baralhar as cartas.',
    matrixOn: 'Siga o coelho branco. Escreva matrix para sair.', matrixOff: 'De volta à realidade.', cv: 'A abrir o currículo.', hire: 'Permissão concedida. A abrir o WhatsApp.',
    found: 'Tenho isto:', none: 'Não conheço esse comando. Escreva ajuda para ver a lista.', near: 'Queria dizer', hi: 'Olá! Pergunte-me por escolas, salários ou gráficas.', thanks: 'Obrigado eu pela visita.',
    chips: ['sistemas', 'escolas', 'salários', 'jogar', 'matrix', 'sudo contratar'],
  },
  systems: { title: 'Escolha um sistema', sub: 'Todos têm endereço próprio e estão em uso. Toque num e veja-o por dentro.', open: 'Abrir', shot: 'Página de entrada', pause: 'Parar a rotação', play: 'Retomar a rotação' },
  play: {
    title: 'Agora mexa neles', sub: 'Quatro pedaços do que estes sistemas fazem todos os dias, a funcionar aqui na página.',
    map: { t: 'Uma inscrição sai de qualquer província', b: 'Toque numa província e envie uma candidatura para o Acesso ETP.', sent: 'Candidatura enviada', n1: 'inscrições em 2026/2027', n2: 'escolas aderentes', n3: 'províncias', src: 'Números publicados em acessoetp.ao.' },
    grade: { t: 'A pauta faz as contas', b: 'Mexa nas notas dos três trimestres.', term: 'trimestre', avg: 'média', pass: 'Aprovado', fail: 'Não aprovado', note: 'Exemplo com média simples, de 0 a 20.' },
    shop: { t: 'O papel baixa sozinho', b: 'Monte uma venda de balcão.', pages: 'páginas', color: 'A cores', big: 'A3', duplex: 'Frente e verso', each: 'cada', paper: 'folhas saem do stock', total: 'Total', tier: 'Escalão', note: 'Preços de exemplo, em kwanzas.' },
    pay: { t: 'O INSS separa-se do salário', b: 'Escolha um vencimento base.', base: 'Vencimento base', worker: 'INSS do funcionário, 3%', firm: 'INSS da empresa, 8%', cost: 'Custo para a empresa', note: 'O IRT sai da tabela em vigor no mês e fica fora deste exemplo.' },
  },
  about: {
    title: 'Quem está do outro lado',
    p: ['Comecei a programar no IPIL, onde me formei como técnico de informática. Hoje lidero a equipa técnica da SOSOFT, do primeiro desenho à entrega em produção.', 'O que mais gosto é de apanhar um processo que vive em papel e filas e devolvê-lo como um ecrã que qualquer pessoa entende.'],
    facts: [['Onde', 'Luanda, ou à distância'], ['Línguas', 'Português e inglês intermédio'], ['A estudar', 'Engenharia Informática']],
    path: [['Hoje', 'Líder técnico e programador sénior', 'SOSOFT', 'Arquitectura, equipa e entrega das plataformas que viu acima.'], ['Hoje', 'Engenharia Informática', 'Universidade Gregório Semedo', 'Licenciatura em curso.'], ['Antes', 'Programador freelancer', 'ESSJ', 'Acesso ETP e sistema de correcção de provas.'], ['Antes', 'Apoio técnico e desenvolvimento', 'AGIM Corporate', 'Suporte e loja online da empresa.'], ['Início', 'Técnico de informática', 'IPIL', 'Onde tudo começou.']],
    stack: 'As ferramentas mudam, a engenharia fica. Estas são as que tenho à mão.',
  },
  games: { title: 'Uma pausa?', sub: 'Dois jogos feitos por mim. O recorde fica guardado neste aparelho.', bug: ['Bug Hunter', 'Uma nave, bugs a cair e a produção para salvar.'], pair: ['Logic Architect', 'Encontre os pares da stack no menor tempo.'], play: 'Jogar', best: 'Recorde', secs: 's' },
  contact: {
    title: 'Vamos construir o próximo', sub: 'Escolha o assunto e a mensagem escreve-se sozinha. Só falta enviar.',
    name: 'O seu nome', about: 'Assunto', topics: ['um sistema novo', 'melhorar um sistema', 'uma vaga na equipa', 'outra coisa'],
    msg: (n: string, t: string) => `Olá Jesimiel${n ? `, sou ${n}` : ''}. Vi o seu portfólio e quero falar sobre ${t}.`,
    send: 'Enviar no WhatsApp', copy: 'Copiar email', copied: 'Email copiado', end: 'Feito em Luanda',
  },
  dock: { term: 'Terminal', bug: 'Bug Hunter', pair: 'Pares', cv: 'CV', wa: 'WhatsApp' },
};

type Copy = typeof pt;

const en: Copy = {
  nav: { sistemas: 'Systems', experimentar: 'Try them', sobre: 'About', jogos: 'Games', contacto: 'Contact' },
  skip: 'Skip to content', theme: 'Change theme', menu: 'Menu', tab: 'opens in a new tab', close: 'Close',
  hero: {
    badge: 'Available for new projects', lead: 'I build systems for', words: ['a whole country', 'a province', 'a school', 'a company', 'a shop'],
    sub: 'I’m Jesimiel Nóbrega, full-stack developer and tech lead at SOSOFT, in Luanda. Ask the terminal anything, or tap one of the systems going around.',
    see: 'See the systems', cv: 'View CV', orbit: 'Systems I work on',
  },
  shell: {
    title: 'jesimiel: terminal', hint: 'Type a command or a question', run: 'Run', full: 'Open full screen',
    hello: 'Hello. This terminal drives the site.', try: 'Try “anything for schools?” or type help.',
    help: [['systems', 'everything in production'], ['open piga', 'shows that system'], ['go contact', 'takes you to a section'], ['who', 'who I am'], ['stack', 'what I work with'], ['theme', 'light or dark'], ['portugues', 'changes the language'], ['play', 'hunt some bugs'], ['memory', 'the pairs game'], ['matrix', 'see for yourself'], ['cv', 'my CV'], ['sudo hire', 'talk to me on WhatsApp'], ['clear', 'clears the screen']],
    who: 'Jesimiel Nóbrega, full-stack developer and tech lead at SOSOFT. I live in Luanda and build platforms for government, schools and companies.',
    opened: 'Open below:', going: 'On the way:', dark: 'Dark theme.', light: 'Light theme.', game: 'Opening Bug Hunter. Good hunting.', pairs: 'Shuffling the cards.',
    matrixOn: 'Follow the white rabbit. Type matrix to leave.', matrixOff: 'Back to reality.', cv: 'Opening the CV.', hire: 'Permission granted. Opening WhatsApp.',
    found: 'I have this:', none: 'I don’t know that command. Type help for the list.', near: 'Did you mean', hi: 'Hi! Ask me about schools, payroll or print shops.', thanks: 'Thank you for stopping by.',
    chips: ['systems', 'schools', 'payroll', 'play', 'matrix', 'sudo hire'],
  },
  systems: { title: 'Pick a system', sub: 'Each one has its own address and is in use. Tap one to look inside.', open: 'Open', shot: 'Landing page', pause: 'Pause rotation', play: 'Resume rotation' },
  play: {
    title: 'Now play with them', sub: 'Four pieces of what these systems do every day, working right here on the page.',
    map: { t: 'An application can leave from any province', b: 'Tap a province and send an application to Acesso ETP.', sent: 'Application sent', n1: 'applications in 2026/2027', n2: 'schools taking part', n3: 'provinces', src: 'Figures published on acessoetp.ao.' },
    grade: { t: 'The grade sheet does the sums', b: 'Move the grades for the three terms.', term: 'term', avg: 'average', pass: 'Pass', fail: 'Fail', note: 'Example using a plain average, from 0 to 20.' },
    shop: { t: 'Paper stock goes down by itself', b: 'Put together a counter sale.', pages: 'pages', color: 'Colour', big: 'A3', duplex: 'Double-sided', each: 'each', paper: 'sheets leave the stock', total: 'Total', tier: 'Tier', note: 'Example prices, in kwanzas.' },
    pay: { t: 'Social security comes out of the salary', b: 'Choose a base salary.', base: 'Base salary', worker: 'Employee share, 3%', firm: 'Company share, 8%', cost: 'Cost to the company', note: 'Income tax follows the table in force that month and is left out here.' },
  },
  about: {
    title: 'Who is on the other side',
    p: ['I started programming at IPIL, where I trained as a computer technician. Today I lead the engineering team at SOSOFT, from the first drawing to delivery in production.', 'What I enjoy most is taking a process that lives on paper and in queues, and handing it back as a screen anyone understands.'],
    facts: [['Where', 'Luanda, or remote'], ['Languages', 'Portuguese and intermediate English'], ['Studying', 'Computer Engineering']],
    path: [['Now', 'Tech lead and senior developer', 'SOSOFT', 'Architecture, team and delivery of the platforms you saw above.'], ['Now', 'Computer Engineering', 'Universidade Gregório Semedo', 'Degree in progress.'], ['Before', 'Freelance developer', 'ESSJ', 'Acesso ETP and the exam-marking system.'], ['Before', 'Technical support and development', 'AGIM Corporate', 'Support and the company’s online shop.'], ['Start', 'Computer technician', 'IPIL', 'Where it all began.']],
    stack: 'Tools change, engineering stays. These are the ones I keep at hand.',
  },
  games: { title: 'Need a break?', sub: 'Two games I made. Your best score stays on this device.', bug: ['Bug Hunter', 'One ship, falling bugs and production to save.'], pair: ['Logic Architect', 'Match the stack in the shortest time.'], play: 'Play', best: 'Best', secs: 's' },
  contact: {
    title: 'Let’s build the next one', sub: 'Pick a topic and the message writes itself. All that’s left is to send it.',
    name: 'Your name', about: 'Topic', topics: ['a new system', 'improving a system', 'a job on your team', 'something else'],
    msg: (n, t) => `Hello Jesimiel${n ? `, I’m ${n}` : ''}. I saw your portfolio and I’d like to talk about ${t}.`,
    send: 'Send on WhatsApp', copy: 'Copy email', copied: 'Email copied', end: 'Made in Luanda',
  },
  dock: { term: 'Terminal', bug: 'Bug Hunter', pair: 'Pairs', cv: 'CV', wa: 'WhatsApp' },
};

export const copy: Record<Lang, Copy> = { pt, en };
