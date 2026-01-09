
import React from 'react';
import { 
    Briefcase, Zap, FileText, Image, Film, Globe, Facebook, Google, 
    Music, Youtube, Users, Mail, MessageCircle, Star, Video, Target,
    ShoppingBag, PenTool, Layout
} from '../../../components/Icons';

export const FLOWS_CONFIG = [
  { 
    id: 'mestre_dos_negocios', 
    title: 'Mestre dos Negócios', 
    emoji: '👔', 
    icon: <Briefcase className="w-12 h-12 text-blue-500" />, 
    priority: 5, 
    subtitle: 'Seu consultor particular que já faturou milhões e te guia passo a passo.',
    modalText: 'Aqui você conversa direto comigo, o Mestre dos Negócios.\n\nEu vejo exatamente onde seu negócio está hoje (faturamento, custo, equipe) e te entrego o próximo passo mais inteligente pra você multiplicar agora mesmo.\n\nCriação de produto, oferta, precificação, contratação, demissão, corte de custo… tudo implantável hoje com o que você tem na mão.\n\nClica agora e sai com o plano perfeito pro seu momento.'
  },
  { 
    id: 'vendas_hoje', 
    title: 'Quero mais venda Hoje', 
    emoji: '💰', 
    priority: 5, 
    subtitle: 'Campanhas Google + Meta prontas pra rodar em 30 min.',
    modalText: 'Gera campanhas completas de Google e Meta já testadas e validadas que alunos estão rodando e vendo vendas no mesmo dia.\n\nPerfeito pra quem quer resultado rápido e sem complicação.\n\nClica agora e tenha suas campanhas prontas pra faturar hoje.'
  },
  { 
    id: 'kwai_turbinado',
    title: 'Kwai Turbinado',
    emoji: '🔥',
    icon: (
        <div className="relative w-12 h-12">
             <div className="w-full h-full bg-white rounded-xl flex items-center justify-center shadow-lg border-2 border-orange-500 overflow-hidden">
                 <span className="text-4xl font-black text-orange-500 transform -translate-y-0.5">K</span>
             </div>
             <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1 border-2 border-gray-900 shadow-sm">
                 <Zap className="w-3 h-3 text-white" />
             </div>
        </div>
    ),
    priority: 5,
    subtitle: 'Explode de views e fatura todos os dias no Kwai com a fórmula de 2025',
    modalText: '→ Em minutos você sai com 30 vídeos prontos pro Kwai (15–60 seg) usando a fórmula exata que está dando 1–15 milhões de views por vídeo em 2025.\n\nEu já sei tudo que o algoritmo do Kwai está premiando agora: gancho em 0,8 s, retenção 85 %+, música do top 3 viral, CTA físico repetido e hashtags do momento.\n\nVocê só escolhe o nicho, posta 1–3 por dia e vê Kwai Golds caindo na conta + vendas do seu produto.\n\nClica agora e domine o Kwai antes que sature.'
  },
  { 
    id: 'infoproduto_apresentacao', 
    title: 'Seu InfoProduto e Apresentação PDF', 
    emoji: '📄', 
    icon: <FileText className="w-12 h-12 text-indigo-500" />, 
    priority: 5, 
    subtitle: 'Ebook, apostila ou apresentação que impressiona e vende.',
    modalText: 'Crio seu ebook completo, apostila prática ou apresentação de workshop/mentoria/TCC em minutos.\n\nPergunto tudo, sugiro ideias milionárias se você não tiver nenhuma, escolho cores perfeitas e entrego 3 versões prontas pra vender ou tirar nota 10.\n\nClica agora e sai com seu PDF profissional hoje mesmo.'
  },
  { 
    id: 'ugc_piloto_automatico', 
    title: 'UGC Vende no Piloto Automático', 
    emoji: '🤳', 
    priority: 5, 
    subtitle: '3 roteiros validados pra vender sem aparecer.',
    modalText: 'Crio 3 roteiros de UGC (25 a 90 segundos, você escolhe) que seguem as 7 perguntas e vendem 24 h no orgânico.\n\nAlunos estão faturando 5–6 dígitos só gravando no celular.\n\nGere agora, grave hoje e comece a vender no automático.'
  },
  { 
    id: 'gerador_logomarcas', 
    title: 'Gerador de logomarcas', 
    emoji: '✒️', 
    icon: <PenTool className="w-12 h-12 text-red-600" />,
    priority: 5, 
    subtitle: 'Cria sua logo profissional que transmite autoridade e vende só de olhar.',
    modalText: 'Em 30 segundos você recebe 3 opções de logo + slogan seguindo as 7 perguntas.\n\nEscolhe a favorita e baixa em PNG, SVG, PDF, JPG, favicon – cada arquivo 5 créditos.\n\nSua nova marca vai fazer cliente comprar antes de ler qualquer texto.\n\nClica agora e sai com a logo dos seus sonhos.'
  },
  { 
    id: 'landing_page', 
    title: 'Criar Página de Vendas', 
    emoji: '🚀', 
    icon: <Layout className="w-12 h-12 text-purple-600" />,
    priority: 5, 
    subtitle: 'Estrutura completa de alta conversão em minutos.',
    modalText: 'Página de vendas inteira pronta que converte frio em cliente pagante.\n\nIdeal para perpétuo e lançamentos. Alunos estão lotando carrinho só colando o texto gerado aqui.\n\nClica agora e tenha sua página de vendas milionária hoje.'
  },
  { 
    id: 'conteudo_viral', 
    title: 'Conteúdo que viraliza', 
    emoji: '🔥', 
    priority: 5, 
    subtitle: '30 dias de Reels/TikToks com roteiros prontos.',
    modalText: '30 roteiros prontos de Reels e TikToks que explodem visualizações e vendas orgânicas.\n\nPoste 1 por dia e domine o algoritmo do zero ao milhão.\n\nComece seu calendário viral agora.'
  },
  { 
    id: 'criativos_arts', 
    title: 'Criativos e Arts', 
    emoji: '🎨', 
    icon: <Image className="w-12 h-12 text-pink-500" />, 
    priority: 5, 
    subtitle: 'Artes que fazem a pessoa parar de rolar o feed e comprar.',
    modalText: 'Em 30 segundos você tem 3 artes prontas (feed, stories, carrossel ou anúncio) seguindo as 7 perguntas.\n\nEscolhe a favorita e sai com tudo personalizado (logo, cores, link).\n\nClica agora e tenha criativos profissionais que vendem hoje.'
  },
  { 
    id: 'seo_melhorar', 
    title: 'Melhorar SEO do meu Site', 
    emoji: '📈', 
    icon: <Globe className="w-12 h-12 text-green-500" />,
    priority: 5, 
    subtitle: 'Coloca seu site no topo do Google em menos de 7 dias.',
    modalText: 'Gera título, meta description, H1–H6, texto otimizado, palavras-chave certas e estrutura completa de SEO.\n\nAlunos já estão na primeira página do Google em menos de 1 semana.\n\nClica agora e faz seu site ser encontrado por quem já quer comprar.'
  },
  {
    id: 'ugc_viral_scripts',
    title: 'Criador de Roteiros UGC Viral',
    emoji: '🎥',
    icon: <Film className="w-12 h-12 text-yellow-500" />,
    priority: 5,
    subtitle: 'Gera roteiros 100% emocionais que transformam pessoas comuns em influencers que vendem.',
    modalText: 'Este card é o cérebro emocional da plataforma.\n\nEle mapeia em tempo real as dores reais dos brasileiros, cruza com dados de vendas e gera roteiros UGC perfeitos.\n\nSem nunca citar o curso, ele cria histórias reais de transformação que conectam e vendem.\n\nClica agora e receba roteiros validados para TikTok, Reels, Shorts e Kwai.'
  },
  { 
    id: 'google_ads_zero', 
    title: 'Fazer meu Google ADS do zero', 
    emoji: '🗂️', 
    icon: <Google className="w-12 h-12" />,
    priority: 5, 
    subtitle: 'Campanhas completas do zero que trazem cliente no mesmo dia.',
    modalText: 'Crio campanhas Google Ads do zero já testadas que alunos estão rodando e vendo vendas no mesmo dia.\n\nPerfeito pra quem quer resultado rápido.\n\nClica agora e tenha suas campanhas prontas pra faturar hoje.'
  },
  { 
    id: 'meta_ads_zero', 
    title: 'Meta Ads do Zero', 
    emoji: '📱', 
    icon: <Facebook className="w-12 h-12 text-blue-500" />,
    priority: 4, 
    subtitle: 'Anúncios Meta que param o scroll e vendem desde o primeiro real.',
    modalText: 'Crio anúncios completos do Meta (criativo + copy) que param o scroll e trazem cliente desde o primeiro real investido.\n\nClica agora e comece a vender com Meta Ads hoje.'
  },
  { 
    id: 'lancamento_perfeito', 
    title: 'Lançamento perfeito', 
    emoji: '🎯', 
    priority: 5, 
    subtitle: 'Plano completo de lançamento que lota carrinho em menos de 15 dias.',
    modalText: 'Plano passo a passo de lançamento interno ou externo que alunos estão usando pra lotar carrinho em menos de 15 dias.\n\nInclui datas, copies, anúncios e tudo que você precisa.\n\nClica agora e tenha seu lançamento perfeito pronto.'
  },
  { 
    id: 'influencer_crescimento', 
    title: 'Sou Influencer – crescer/reter', 
    emoji: '🌟', 
    priority: 5, 
    subtitle: 'Estratégia completa pra explodir seguidores e vendas como influencer.',
    modalText: 'Estratégia completa pra crescer seguidores reais, engajar e vender todos os dias como influencer.\n\nAlunos estão dobrando faturamento só seguindo esse plano.\n\nClica agora e transforme sua influência em dinheiro.'
  },
  { 
    id: 'emails_venda', 
    title: 'Email Marketing Turbinado', 
    emoji: '📧', 
    priority: 4, 
    subtitle: 'Cria e-mails que vendem, recuperam e engajam no automático.',
    modalText: '→ Crio seu e-mail completo em segundos (texto puro ou HTML profissional).\n\nVocê escolhe o objetivo, coloca os links, define o domínio e sai com e-mail pronto pra disparar em qualquer ferramenta.\n\nClica agora e tenha o e-mail perfeito hoje.'
  },
  { 
    id: 'thumbnails_titulos', 
    title: 'Thumbnails e títulos', 
    emoji: '🖼️', 
    priority: 4, 
    subtitle: 'Thumbnails + títulos que dobram cliques no YouTube e TikTok.',
    modalText: 'Crio thumbnails e títulos que dobram cliques no YouTube e TikTok.\n\nAlunos estão explodindo visualizações só mudando isso.\n\nClica agora e tenha cliques explodindo hoje.'
  },
  { 
    id: 'oferta_irresistivel', 
    title: 'Criar ofertas irresistíveis', 
    emoji: '💎', 
    priority: 5, 
    subtitle: 'Ofertas que o cliente não consegue dizer não.',
    modalText: 'Crio ofertas completas que o cliente não consegue dizer não.\n\nInclui preço psicológico, bônus, escassez e tudo que vende sozinho.\n\nClica agora e tenha sua oferta irresistível pronta.'
  },
  { 
    id: 'analise_concorrente', 
    title: 'Análise de concorrentes', 
    emoji: '🔍', 
    priority: 4, 
    subtitle: 'Descubro exatamente o que seus concorrentes fazem e como você passa na frente.',
    modalText: 'Analiso seus concorrentes e te mostro exatamente o que eles fazem de certo (e errado) e como você passa na frente rapidinho.\n\nClica agora e saia na frente da concorrência hoje.'
  },
  { 
    id: 'calendario_conteudo', 
    title: 'Calendário de conteúdo', 
    emoji: '📅', 
    priority: 4, 
    subtitle: '90 dias de posts prontos que aquecem e vendem no orgânico.',
    modalText: '90 dias de posts prontos pro feed que aquecem audiência e vendem sem gastar com anúncio.\n\nPoste 1 por dia e veja vendas entrando.\n\nComece seu calendário de 90 dias agora.'
  },
  { 
    id: 'tiktok_ads', 
    title: 'Criar anúncio TikTok Ads', 
    emoji: '🎵', 
    icon: <Music className="w-12 h-12 text-pink-500" />,
    priority: 4, 
    subtitle: 'Anúncios TikTok que viralizam e vendem no piloto automático.',
    modalText: 'Crio anúncios TikTok Ads que viralizam e vendem no piloto automático.\n\nAlunos estão escalando TikTok Ads com lucro desde o primeiro dia.\n\nClica agora e comece a vender com TikTok Ads hoje.'
  },
  { 
    id: 'youtube_zero', 
    title: 'YouTube do zero', 
    emoji: '▶️', 
    icon: <Youtube className="w-12 h-12 text-red-600" />,
    priority: 4, 
    subtitle: 'Canal do zero + estratégia pra monetizar em menos de 60 dias.',
    modalText: 'Crio canal do zero + estratégia completa pra monetizar em menos de 60 dias.\n\nInclui nicho, SEO, thumbnails, títulos e tudo que você precisa.\n\nClica agora e tenha seu canal YouTube pronto pra faturar.'
  },
  { 
    id: 'equipe_trafego', 
    title: 'Gerenciar equipe de tráfego', 
    emoji: '👥', 
    priority: 3, 
    subtitle: 'Treina e gerencia sua equipe pra escalar anúncios sem dor de cabeça.',
    modalText: 'Treino e scripts pra sua equipe de tráfego escalar anúncios sem dor de cabeça.\n\nAlunos estão escalando equipes com lucro alto usando isso.\n\nClica agora e tenha sua equipe de tráfego rodando perfeito.'
  },
  { 
    id: 'recuperar_carrinho', 
    title: 'Recuperar carrinho', 
    emoji: '🛒', 
    priority: 4, 
    subtitle: 'Resgata 40–60 % das vendas que o cliente abandonou.',
    modalText: 'Sequências que recuperam 40–60 % das vendas abandonadas no automático.\n\nAlunos estão colocando dinheiro de volta no bolso todo dia com isso.\n\nAtive agora e comece a recuperar vendas hoje.'
  },
  { 
    id: 'whatsapp_1x1', 
    title: 'WhatsApp que fecha na hora', 
    emoji: '💬', 
    icon: <MessageCircle className="w-12 h-12 text-green-500" />, 
    priority: 5, 
    subtitle: 'Sequências que transformam conversa em venda em minutos.',
    modalText: 'Sequências de WhatsApp que fecham vendas em minutos.\n\nPerfeito pra atendimento, follow-up e recuperação.\n\nUse hoje mesmo e veja vendas fechando no WhatsApp.'
  },
];

export const FLOW_QUESTIONS: Record<string, any[]> = {
  mestre_dos_negocios: [
    { id: 'revenue', label: 'Quanto você está faturando por mês hoje?', type: 'text', placeholder: 'Ex: R$ 5.000, Zero, R$ 100.000...', required: true },
    { id: 'pain', label: 'Qual seu maior custo ou dor atual?', type: 'textarea', placeholder: 'Ex: Não tenho tempo, custo alto com equipe, não sei vender...', required: true },
    { id: 'investment', label: 'Quanto dinheiro você tem pra investir agora (ou se prefere zero investimento)?', type: 'text', placeholder: 'Ex: Zero, R$ 1.000, R$ 10.000...', required: true },
  ],
  ugc_viral_scripts: [
    { id: 'niche', label: 'Qual o nicho de atuação?', type: 'text', placeholder: 'Ex: Emagrecimento, Renda Extra, Confeitaria...', required: true },
    { id: 'product', label: 'Nome do Produto (Para contexto interno)', type: 'text', placeholder: 'Ex: Método Seca Barriga', required: false },
  ],
  vendas_hoje: [
    { id: 'productLink', label: 'Link do seu produto (Hotmart, Kiwify, etc)', type: 'text', placeholder: 'https://...', required: true },
    { id: 'dailyBudget', label: 'Quanto você quer investir por dia?', type: 'text', placeholder: 'Ex: R$ 50', required: true },
    { id: 'target', label: 'Quem é seu público alvo?', type: 'textarea', placeholder: 'Ex: Mulheres 25-45 anos que querem emagrecer...', required: true },
    { id: 'location', label: 'Onde você vende?', type: 'text', default: 'Brasil todo' },
    { id: 'urgency', label: 'Tem algum prazo ou escassez?', type: 'text', placeholder: 'Ex: Carrinho fecha domingo' },
  ],
  ugc_piloto_automatico: [
    { id: 'product', label: 'Produto ou serviço que você vende', type: 'text', placeholder: 'Ex: Curso de Inglês, Consultoria Financeira...', required: true },
    { id: 'target', label: 'Público-alvo (Opcional)', type: 'text', placeholder: 'Ex: Jovens universitários...' },
    { id: 'duration', label: 'Tempo desejado do vídeo', type: 'text', placeholder: 'Digite de 25 a 90 segundos – 35 a 70 segundos estão convertendo mais em 2025', required: true },
  ],
  whatsapp_1x1: [
    { id: 'product', label: 'Nome do seu Produto/Serviço', type: 'text', placeholder: 'Ex: Mentoria 15X', required: true },
    { id: 'category', label: 'Qual a situação do Lead?', type: 'select', options: ['Lead Quente (Interessado)', 'Lead Frio (Nunca viu)', 'Objeção de Preço (Tá caro)', 'Objeção de Tempo (Sem tempo)', 'Objeção de Confiança (Funciona pra mim?)', 'Pós-Venda (Boas-vindas)', 'Suporte/Dúvida', 'Recuperação de Boleto/Pix'], required: true },
    { id: 'context', label: 'Detalhes específicos (Opcional)', type: 'textarea', placeholder: 'Ex: O cliente disse que adorou mas o cartão não tem limite...' }
  ],
  kwai_turbinado: [
    { id: 'niche', label: 'Qual seu nicho no Kwai?', type: 'text', placeholder: 'Ex: emagrecimento, renda extra, pets, maquiagem...', required: true },
    { id: 'product', label: 'Qual seu produto/serviço ou link da bio?', type: 'text', placeholder: 'Ex: Link da bio, monetização...', required: true },
    { id: 'style', label: 'Estilo dos vídeos', type: 'select', options: ['Com Rosto (Eu apareço)', 'Sem Rosto (UGC/Backstage/Cenas)'], required: true },
    { id: 'quantity', label: 'Quantos vídeos quer hoje?', type: 'select', options: ['30 Dias (Padrão)', '15 Dias', '7 Dias'], required: true, default: '30 Dias (Padrão)' }
  ],
  criativos_arts: [
    { id: 'platform', label: 'Rede Social', type: 'select', options: ['Instagram Feed', 'Instagram Stories', 'Instagram Carrossel', 'Facebook Feed', 'TikTok', 'Reels', 'YouTube Shorts', 'Meta Ads', 'Google Ads', 'Twitter/X', 'LinkedIn'], required: true },
    { id: 'format', label: 'Formato', type: 'select', options: ['Feed (1:1)', 'Stories (9:16)', 'Carrossel (até 10 slides)', 'Vídeo vertical', 'Anúncio estático'], required: true },
    { id: 'objective', label: 'Objetivo', type: 'select', options: ['Orgânico', 'Tráfego pago'], required: true },
    { id: 'product', label: 'Produto/Serviço', type: 'text', placeholder: 'Ex: Ebook de Receitas', required: true },
    { id: 'target', label: 'Público-alvo (Idade, Gênero, Dor/Desejo)', type: 'text', placeholder: 'Ex: Mães 30+ que querem cozinhar rápido', required: true },
    { id: 'style', label: 'Estilo Visual', type: 'select', options: ['Minimalista', 'Vibrante', 'Luxuoso', 'Emocional', 'UGC real', 'Premium', 'Meme/humor'], required: true },
    { id: 'brandName', label: 'Nome da Empresa/Marca', type: 'text', placeholder: 'Ex: Sua Loja', required: true },
    { id: 'link', label: 'Link de Direcionamento', type: 'text', placeholder: 'https://...', required: true },
    { id: 'logo', label: 'Descrição do Logo (Opcional)', type: 'text', placeholder: 'Ex: Leão dourado minimalista' },
    { id: 'colors', label: 'Cores da Marca', type: 'text', placeholder: 'Ex: Roxo e Amarelo', required: true },
  ],
  gerador_logomarcas: [
    { id: 'brandName', label: 'Nome exato da empresa / marca / perfil', type: 'text', placeholder: 'Ex: Café do Futuro', required: true },
    { id: 'niche', label: 'Nicho ou segmento', type: 'text', placeholder: 'Ex: confeitaria, emagrecimento, marketing digital...', required: true },
    { id: 'colors', label: 'Cores da identidade visual', type: 'text', placeholder: 'Ex: Azul marinho e Dourado (ou "Sugira 3 paletas")', required: true },
    { id: 'style', label: 'Estilo desejado', type: 'select', options: ['Minimalista', 'Luxuoso', 'Moderno', 'Fofo', 'Vintage', 'Poderoso', 'Clean', 'Agressivo', 'Emocional', 'Premium'], required: true },
  ],
  infoproduto_apresentacao: [
    { id: 'objective', label: 'Qual o objetivo principal desse material?', type: 'select', options: ['Vender como InfoProduto (ebook, apostila, guia)', 'Apresentação de workshop ou mentoria', 'Trabalho escolar / TCC / Apresentação acadêmica'], required: true },
    { id: 'niche', label: 'Qual o nicho ou tema exato?', type: 'text', placeholder: 'Ex: Marketing Digital, História do Brasil, Direito Tributário...', required: true },
    { id: 'title', label: 'Você já tem título ou ideia? (Se não, deixe vazio que eu sugiro)', type: 'text', placeholder: 'Ex: O Guia Definitivo...' },
    { id: 'target', label: 'Público-alvo (ou Professor/Disciplina)', type: 'text', placeholder: 'Ex: Mulheres 30+, Professor Carlos de História...', required: true },
    { id: 'quantity', label: 'Quantas páginas ou slides você quer?', type: 'text', placeholder: 'Ex: 30 páginas, 50 slides, 15 páginas...', required: true },
    { id: 'colors', label: 'Cores da marca ou da escola/faculdade?', type: 'text', placeholder: 'Ex: Azul e Branco (ou "Pesquise as melhores")', required: true },
    { id: 'details', label: 'Algum detalhe especial? (ABNT, QR Code, referências...)', type: 'textarea', placeholder: 'Ex: Preciso de referências bibliográficas no final...' }
  ],
  emails_venda: [
    { 
      id: 'objective', 
      label: 'Qual o objetivo principal deste e-mail? (seleciona apenas 1)', 
      type: 'select', 
      options: [
        'Venda direta (fechar agora)',
        'Recuperar carrinho abandonado',
        'Reengajamento (lista fria)',
        'Boas-vindas (novo lead)',
        'Pós-venda / fidelização',
        'Lançamento (aquecimento ou abertura de carrinho)',
        'Convite para evento / webinar / live',
        'Recuperação de senha / acesso',
        'Upsell / Cross-sell',
        'Depoimento / prova social',
        'Outro (escreva aqui o objetivo exato)'
      ],
      required: true 
    },
    { id: 'brandName', label: 'Qual o nome da sua empresa/marca/perfil?', type: 'text', placeholder: 'Ex: Minha Loja', required: true },
    { id: 'mainLink', label: 'Qual o link principal que quer colocar? (página de vendas, checkout, webinar, WhatsApp, etc.)', type: 'text', placeholder: 'https://...', required: true },
    { id: 'extraLinks', label: 'Tem mais links?', type: 'textarea', placeholder: 'Se sim, liste aqui com a descrição. Se não, deixe em branco.' },
    { id: 'format', label: 'Quer o e-mail em:', type: 'select', options: ['Texto puro (pra copiar e colar em qualquer ferramenta)', 'HTML profissional (pronto pra importar)'], required: true },
    { id: 'domain', label: 'Qual o domínio de e-mail que você usa pra disparar? (ex: @suaempresa.com.br)', type: 'text', placeholder: 'Ex: @suaempresa.com.br' }
  ],
  landing_page: [
        { id: 'product', label: 'Nome do Produto', type: 'text', required: true },
        { id: 'niche', label: 'Nicho de Mercado', type: 'text', required: true },
        { id: 'framework', label: 'Framework de Copy', type: 'select', options: ['AIDA (Atenção, Interesse, Desejo, Ação)', 'PAS (Problema, Agitação, Solução)', 'Storytelling (Jornada do Herói)'], required: true },
        { id: 'palette', label: 'Estilo Visual / Cores', type: 'text', placeholder: 'Ex: Azul e Branco, Minimalista' }
    ],
    conteudo_viral: [
        { id: 'niche', label: 'Nicho', type: 'text', required: true },
        { id: 'platform', label: 'Plataforma Principal', type: 'select', options: ['TikTok', 'Reels', 'Shorts'], required: true }
    ],
    seo_melhorar: [
        { id: 'url', label: 'URL do Site (Opcional)', type: 'text' },
        { id: 'niche', label: 'Nicho / Palavra-chave principal', type: 'text', required: true }
    ],
    google_ads_zero: [
        { id: 'product', label: 'Produto/Serviço', type: 'text', required: true },
        { id: 'niche', label: 'Nicho', type: 'text', required: true },
        { id: 'budget', label: 'Orçamento Diário', type: 'text', placeholder: 'Ex: R$ 50,00' }
    ],
    meta_ads_zero: [
        { id: 'niche', label: 'Nicho', type: 'text', required: true },
        { id: 'product', label: 'Produto', type: 'text', required: true },
        { id: 'offer', label: 'Oferta Principal', type: 'textarea', placeholder: 'Ex: 50% de desconto...' }
    ],
    lancamento_perfeito: [
        { id: 'niche', label: 'Nicho', type: 'text', required: true },
        { id: 'type', label: 'Tipo de Lançamento', type: 'select', options: ['Semente (Teste)', 'Interno (Base)', 'Meteórico (WhatsApp)', 'Passariano (Perpétuo)'], required: true },
        { id: 'date', label: 'Data do Carrinho Aberto', type: 'text', placeholder: 'DD/MM/AAAA' }
    ],
    influencer_crescimento: [
        { id: 'niche', label: 'Nicho de Conteúdo', type: 'text', required: true },
        { id: 'current', label: 'Situação Atual', type: 'select', options: ['Começando do Zero', 'Estagnado', 'Crescendo devagar'], required: true }
    ],
    thumbnails_titulos: [
        { id: 'niche', label: 'Nicho', type: 'text', required: true },
        { id: 'topic', label: 'Tema do Vídeo', type: 'text', required: true },
        { id: 'style', label: 'Estilo', type: 'select', options: ['Clickbait Ético', 'Curiosidade', 'Medo/Urgência', 'Autoridade'], required: true }
    ],
    oferta_irresistivel: [
        { id: 'product', label: 'Nome do Produto', type: 'text', required: true },
        { id: 'price', label: 'Preço Atual', type: 'text', required: true },
        { id: 'bonus', label: 'Bônus Existentes (se houver)', type: 'textarea' }
    ],
    analise_concorrente: [
        { id: 'niche', label: 'Nicho', type: 'text', required: true },
        { id: 'competitor', label: 'Nome ou Link do Concorrente', type: 'text', required: true }
    ],
    calendario_conteudo: [
        { id: 'niche', label: 'Nicho', type: 'text', required: true },
        { id: 'frequency', label: 'Frequência de Postagem', type: 'select', options: ['1x por dia', '3x por semana', '5x por semana'], required: true }
    ],
    tiktok_ads: [
        { id: 'product', label: 'Produto', type: 'text', required: true },
        { id: 'audience', label: 'Público Alvo', type: 'text' }
    ],
    youtube_zero: [
        { id: 'niche', label: 'Nicho do Canal', type: 'text', required: true },
        { id: 'type', label: 'Tipo de Canal', type: 'select', options: ['Vlog/Lifestyle', 'Tutorial/Educação', 'Review de Produtos', 'Dark (Sem aparecer)'], required: true }
    ],
    equipe_trafego: [
        { id: 'niche', label: 'Nicho da Empresa', type: 'text', required: true },
        { id: 'budget', label: 'Verba Mensal de Tráfego', type: 'text', placeholder: 'Ex: R$ 10.000' }
    ],
    recuperar_carrinho: [
        { id: 'product', label: 'Nome do Produto', type: 'text', required: true },
        { id: 'offer', label: 'Oferta de Recuperação', type: 'text', placeholder: 'Ex: 10% de desconto extra' }
    ]
};
