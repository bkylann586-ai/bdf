// NEEDS_NATIVE_REVIEW
import type { LocalizedPageBundle, LocalizedToolPageContent } from './types';
import { SITE_COUNTS } from '../../siteCounts';

interface ToolSeedPt {
  seoH1: string;
  directAnswerHeading: string;
  directAnswer: string;
  steps: [string, string, string, string, string, string];
  useCases: Array<[ 'Global' | 'US' | 'UK' | 'Canada' | 'Australia', string, string ]>;
  inputs: string;
  ramLimit: string;
  privacy: string;
  canDo: [string, string, string];
  limitations: [string, string, string];
  techIntro: string;
  techDetails: Array<[string, string]>;
  troubleshooting: Array<[string, string]>;
  faqs: Array<[string, string]>;
}

function buildToolPt(s: ToolSeedPt): LocalizedToolPageContent {
  return {
    seoH1: s.seoH1,
    directAnswerHeading: s.directAnswerHeading,
    directAnswer: s.directAnswer,
    howToSteps: [
      { step: '1', title: s.steps[0], description: s.steps[1] },
      { step: '2', title: s.steps[2], description: s.steps[3] },
      { step: '3', title: s.steps[4], description: s.steps[5] },
    ],
    useCases: s.useCases.map(([region, title, description]) => ({ region, title, description })),
    specsSummary: {
      supportedInputs: s.inputs,
      sizeAndMemoryLimit: s.ramLimit,
      privacyGuarantee: s.privacy,
    },
    capabilities: {
      canDo: s.canDo,
      limitations: s.limitations,
    },
    technicalIntro: s.techIntro,
    technicalDetails: s.techDetails.map(([title, content]) => ({ title, content })),
    troubleshooting: s.troubleshooting.map(([mistake, fix]) => ({ mistake, fix })),
    faqs: s.faqs.map(([question, answer]) => ({ question, answer })),
  };
}

const RAM_NOTE_PT =
  'Trava de memória 4× unificada: até 150–250 MB no computador (600–1000 MB RAM) e 40–80 MB no celular (160–320 MB RAM).';
const PRIVACY_NOTE_PT =
  'Zero envio: tudo é processado exclusivamente na memória RAM do navegador e em Web Workers locais.';

export const ptPages: LocalizedPageBundle = {
  home: {
    specsBadge: 'Transparência técnica e privacidade',
    specsTitle: 'Processamento local verificável — direto no seu aparelho',
    specsSubtitle: 'Todo tratamento acontece dentro do navegador, com limites claros de memória e zero servidores de upload.',
    specRamTitle: 'Apenas na RAM do navegador',
    specRamDesc: 'Os arquivos são lidos pela File API local e descartados da memória assim que você fecha a aba.',
    specEngineTitle: 'Web Workers e WebAssembly',
    specEngineDesc: 'Motores pdf-lib, PDF.js, qpdf-wasm e Tesseract.js rodam isolados no seu navegador sem filas remotas.',
    specFilesTitle: 'Limites ajustados ao dispositivo',
    specFilesDesc: 'Verificação 4× de RAM (até 150–250 MB no PC e 40–80 MB no celular) para evitar travamentos.',
    specOfflineTitle: 'Pronto para uso offline',
    specOfflineDesc: 'Após o primeiro carregamento, o PWA mantém ferramentas e módulos OCR em cache para funcionar sem internet.',
    aeoBadge: 'Resumo prático',
    aeoHeading: 'Como o PDFQuick edita e converte PDFs sem enviar arquivos?',
    aeoDirectAnswer:
      'O PDFQuick carrega seus arquivos na memória temporária do navegador e aplica cada operação usando Web Workers e WebAssembly no próprio dispositivo. Ao concluir, você baixa o novo PDF direto por links blob: locais sem tráfego para nuvem.',
    aeoWorkflowTitle: 'Fluxo em três passos',
    aeoWorkflowDesc: 'Abra a ferramenta, escolha seus PDFs ou imagens e baixe o arquivo pronto na hora.',
    aeoOutputTitle: 'Padrões internacionais',
    aeoOutputDesc: 'Suporte completo a A4, US Letter, Legal e fontes integradas em múltiplos idiomas.',
    bankingOverviewDesc:
      'Organize extratos, oculte dados sensíveis convertendo páginas em imagens achatadas e gere folhas de resumo prontas para impressão em Carta ou A4.',
    whyCards: [
      {
        title: 'Segurança real em arquivos confidenciais',
        desc: 'Contratos, declarações fiscais e extratos bancários nunca saem do seu computador ou celular.',
      },
      {
        title: 'Agilidade sem espera de upload',
        desc: 'Sem enviar megabytes para servidores distantes, a edição e o download acontecem em segundos.',
      },
      {
        title: 'Sem cadastro nem marca d’água',
        desc: 'Use qualquer ferramenta livremente sem criar login nem receber carimbos promocionais no PDF.',
      },
    ],
    regionalStandardsTitle: 'Compatibilidade com tamanhos oficiais de papel',
    regionalStandards: [
      {
        badge: 'EUA',
        title: 'US Letter (8,5 × 11 pol.)',
        desc: 'Formato americano usado em formulários bancários, vistos e envios corporativos.',
      },
      {
        badge: 'Brasil e Europa',
        title: 'ISO A4 (210 × 297 mm)',
        desc: 'Padrão cotidiano no Brasil e na Europa para contratos, notas fiscais e documentos oficiais.',
      },
      {
        badge: 'Jurídico',
        title: 'Ofício / Legal (8,5 × 14 pol.)',
        desc: 'Preserva folhas longas ao juntar, numerar ou aplicar cabeçalhos sem cortes.',
      },
      {
        badge: 'Multilíngue',
        title: 'Fontes embutidas',
        desc: 'Preserva acentuação em português, textos RTL em árabe e caracteres especiais com legibilidade.',
      },
    ],
    limitsDesktopTitle: 'Computadores e notebooks',
    limitsDesktopLines: [
      'Faixa recomendada por operação: 150 MB a 250 MB conforme a RAM disponível.',
      'Guarda de memória 4× calcula o uso antes de iniciar o processamento.',
      'Suporte a lotes sequenciais com botão de cancelamento imediato.',
    ],
    limitsMobileTitle: 'Celulares e tablets',
    limitsMobileLines: [
      'Limite adaptado a aparelhos móveis: 40 MB a 80 MB para manter a aba estável.',
      'Divida PDFs muito longos em faixas de páginas para ganhar velocidade.',
      'Continua funcionando offline após a primeira visita via instalação PWA.',
    ],
    schemaName: 'PDFQuick — Ferramentas PDF no navegador',
    schemaDescription:
      'Conjunto privado para juntar, dividir, comprimir, assinar, ocultar dados e converter PDFs localmente no navegador.',
    schemaFeatures: [
      'Juntar, dividir, extrair, girar e reordenar páginas PDF',
      'Comprimir, cortar margens e inserir numeração ou cabeçalhos',
      'Conversão entre JPG, PNG, WebP, Markdown e PDF',
      'OCR local, assinatura, criptografia AES-256 e reparo via qpdf-wasm',
    ],
    faqs: [
      {
        question: 'Meus PDFs realmente não são enviados para nenhum servidor?',
        answer:
          'Exato. Toda leitura e edição ocorre na memória RAM da sua aba via JavaScript e WebAssembly. Você mesmo pode conferir em tempo real na nossa página /verify ou desligando o Wi-Fi.',
      },
      {
        question: 'Preciso criar conta ou pagar para remover marcas d’água?',
        answer: `Não. Todas as ${SITE_COUNTS.totalTools} ferramentas do PDFQuick funcionam gratuitamente no navegador, sem cadastro e sem adicionar selos ou rodapés nos seus arquivos.`,
      },
      {
        question: 'Posso usar com extratos bancários e documentos com CPF?',
        answer:
          'Sim. Além de não haver envio pela rede, na área de Bancos e Finanças oferecemos tarjamento seguro que transforma as páginas editadas em imagem achatada e limpa metadados ocultos.',
      },
      {
        question: 'O site funciona no celular e sem conexão com a internet?',
        answer:
          'Funciona. Após o primeiro acesso, o aplicativo web (PWA) armazena os motores locais em cache para continuar rodando mesmo em modo avião.',
      },
      {
        question: 'Existe limite máximo de tamanho para o PDF não travar o navegador?',
        answer:
          'Para proteger seu aparelho, aplicamos uma trava automática de memória: até cerca de 150–250 MB no computador e 40–80 MB no celular. Arquivos muito maiores devem ser divididos em partes.',
      },
    ],
  },
  allTools: {
    pageTitle: `Todas as ferramentas PDF (${SITE_COUNTS.totalTools} utilitários locais) | PDFQuick`,
    pageDescription: `Explore as ${SITE_COUNTS.coreTools} ferramentas PDF e ${SITE_COUNTS.financialWorkflows} fluxos financeiros do PDFQuick direto no seu navegador.`,
    seoH1: `Todas as ferramentas PDF — ${SITE_COUNTS.totalTools} funções no navegador`,
    badge: 'Catálogo completo · Zero envios',
    heroTitle: `${SITE_COUNTS.totalTools} ferramentas de PDF direto no seu navegador`,
    heroSubtitle: 'Organize, reduza, converta, assine e proteja documentos sem sair do navegador.',
    aeoTitle: 'Visão geral do catálogo',
    aeoSubtitle: 'Escolha o utilitário certo de acordo com o seu objetivo.',
    aeoCards: [
      {
        title: 'Edição estrutural com texto selecionável',
        body: 'Juntar, Dividir, Extrair, Girar, Cortar e Numerar manipulam objetos nativos do PDF preservando fontes e links.',
      },
      {
        title: 'Conversores e controle de privacidade',
        body: 'Conversões de imagens ou Markdown, OCR, reparo XRef e ocultação segura rodam isolados em Web Workers locais.',
      },
    ],
    convertersHeading: 'Conversores dedicados de imagem e formato',
    convertersSubtitle: 'Páginas preparadas para fluxos diretos em JPG, PNG, WebP e captura de páginas.',
    openConverterBtn: 'Abrir conversor',
    matrixTitle: 'Tabela comparativa de ferramentas',
    matrixSubtitle: 'Consulte entradas aceitas, processamento local e suporte offline de cada recurso.',
    matrixHeaders: {
      tool: 'Ferramenta',
      purpose: 'Função principal',
      input: 'Entrada aceita',
      privacy: 'Privacidade',
      offline: 'Offline',
    },
    matrixOfflineYes: 'Sim (PWA)',
    matrixRows: {
      'merge-pdf': { purpose: 'Unir vários PDFs em ordem', input: '2+ arquivos PDF', privacy: '100% no navegador' },
      'split-pdf': { purpose: 'Separar por faixa ou blocos', input: '1 PDF ou lote', privacy: '100% no navegador' },
      'extract-pdf-pages': { purpose: 'Extrair páginas exatas para PDF/ZIP', input: '1 arquivo PDF', privacy: '100% no navegador' },
      'crop-pdf': { purpose: 'Cortar margens mantendo o texto', input: '1 arquivo PDF', privacy: '100% no navegador' },
      'header-footer-pdf': { purpose: 'Cabeçalhos e rodapés dinâmicos', input: '1 arquivo PDF', privacy: '100% no navegador' },
      'fill-pdf-form': { purpose: 'Preencher formulários AcroForm', input: 'PDF com campos', privacy: '100% no navegador' },
      'compare-pdfs': { purpose: 'Comparar texto e visual entre 2 PDFs', input: '2 arquivos PDF', privacy: '100% no navegador' },
      'repair-pdf': { purpose: 'Reconstruir tabela XRef danificada', input: '1 PDF (qpdf-wasm)', privacy: '100% no navegador' },
      'markdown-to-pdf': { purpose: 'Converter Texto/HTML/Markdown', input: 'Texto, MD ou HTML', privacy: '100% no navegador' },
      'edit-pdf': { purpose: 'Adicionar texto, formas e traços', input: '1 arquivo PDF', privacy: '100% no navegador' },
    },
    financialWorkflowsSubtitle: 'Recursos pensados para extratos bancários e rotina financeira.',
    bankingGuidesBannerTitle: 'Guia de extratos bancários e boas práticas de privacidade',
    bankingGuidesBannerDesc:
      'Veja orientações claras sobre formatos aceitos, tarjamento seguro e organização de comprovantes sem exposição na nuvem.',
    bankingGuidesBannerCta: 'Abrir guia financeiro',
  },
  privacyPolicy: {
    seoTitle: 'Política de Privacidade – Processamento no Navegador | PDFQuick',
    seoDescription:
      'Saiba como o PDFQuick mantém seus documentos na memória do dispositivo, trata preferências locais e respeita escolhas de consentimento.',
    seoH1: 'Política de Privacidade',
    badge: 'Arquitetura focada em privacidade',
    effectiveDate: 'Vigência: {date} · Transparência de dados e escolhas de consentimento',
    summaryHeading: 'Resumo dos nossos compromissos',
    summaryBody:
      'O PDFQuick foi construído para que você edite documentos sigilosos localmente no navegador sem enviar arquivos a servidores externos.',
    sections: [
      {
        heading: '1. Nenhum envio ou guarda de arquivos PDF',
        paragraphs: [
          'Quando você escolhe um PDF ou imagem, os bytes são processados via APIs do navegador (File API e Web Workers) apenas na memória temporária do seu dispositivo.',
        ],
        bullets: [
          'Não há endpoint de upload nem banco de dados armazenando documentos.',
          'Ao fechar a aba ou limpar a lista, os dados em RAM são imediatamente liberados.',
        ],
      },
      {
        heading: '2. Preferências salvas apenas localmente',
        paragraphs: [
          'O localStorage guarda somente configurações simples da interface, como tema claro/escuro, opção de download automático e escolha de consentimento quando aplicável.',
        ],
      },
      {
        heading: '3. Anúncios restritos a páginas informativas',
        paragraphs: [
          'Mesmo quando anúncios estão habilitados no projeto, todas as páginas de ferramentas PDF e a página /verify bloqueiam por padrão qualquer script publicitário ou de medição.',
        ],
      },
      {
        heading: '4. Cache offline (PWA)',
        paragraphs: [
          'O Service Worker armazena localmente apenas os arquivos estáticos da própria aplicação (código, fontes e dados OCR) para funcionamento offline e carregamento rápido.',
        ],
      },
      {
        heading: '5. Cuidados em dispositivos compartilhados',
        paragraphs: [
          'Nenhum site controla extensões terceiras ou arquivos baixados no computador local. Ao usar computadores públicos, prefira navegação anônima e apague os downloads ao finalizar.',
        ],
      },
    ],
    consentHeading: 'Preferências de consentimento (Consent Mode v2)',
    consentBody: 'Revise ou ajuste abaixo suas escolhas locais de consentimento a qualquer instante.',
    consentUpdatedPrefix: 'Estado atual:',
    consentAcceptBtn: 'Anúncios não personalizados (só conteúdo)',
    consentEssentialBtn: 'Recusar tudo (máxima privacidade)',
    contactHeading: 'Contato sobre privacidade',
    contactBody: 'Para dúvidas técnicas ou esclarecimentos sobre privacidade, fale com nossa equipe:',
    contactEmail: 'privacy@pdfquick.app',
  },
  privacyArchitecture: {
    seoTitle: 'Como protegemos sua privacidade: Arquitetura local | PDFQuick',
    seoDescription:
      'Explicação honesta do que roda no seu navegador, como isolamos eventuais anúncios em páginas de conteúdo e o que nunca coletamos.',
    seoH1: 'Como protegemos sua privacidade no PDFQuick',
    badge: 'Transparência técnica · Sem exageros de marketing',
    heroSubtitle:
      'Em vez de promessas genéricas, explicamos aqui com clareza o que roda no seu aparelho, quando anúncios podem existir e por que não coletamos documentos.',
    heroDisclaimer:
      'Importante: nenhum site pode garantir segurança absoluta contra extensões instaladas por terceiros no seu navegador ou arquivos deixados em computadores públicos.',
    pillarsHeading: 'Três pilares verificáveis',
    pillars: [
      {
        badge: 'Pilar 1 · Execução em RAM',
        title: 'Motores PDF e WebAssembly no próprio aparelho',
        body: 'Bibliotecas como pdf-lib, PDF.js, qpdf-wasm e Tesseract.js rodam na memória e em Web Workers locais do navegador. Nenhum botão envia arquivos a servidores.',
        note: 'O download final usa URLs blob: geradas dentro da sua aba.',
      },
      {
        badge: 'Pilar 2 · Isolamento completo',
        title: 'Ferramentas livres de scripts publicitários',
        body: 'Todas as páginas de edição, assinatura, tarjamento e verificação (/verify) bloqueiam qualquer carregamento de scripts de anúncios ou CMP.',
        note: 'Quando ativos, anúncios ficam restritos apenas a páginas informativas após consentimento.',
      },
      {
        badge: 'Pilar 3 · Zero contas',
        title: 'Sem banco de dados ou histórico remoto',
        body: 'Não há cadastro de usuários, painel administrativo nem armazenamento em nuvem de nomes ou conteúdos de documentos.',
      },
    ],
    adsEnabledStatement:
      'Os anúncios estão ativados apenas nas páginas informativas mediante consentimento; todas as ferramentas PDF e /verify seguem totalmente isoladas.',
    adsDisabledStatement:
      'Os anúncios estão desativados no momento; quando ativados, aparecerão apenas em páginas de conteúdo informativo e jamais nas áreas de ferramentas PDF ou /verify.',
    notCollectedTitle: 'O que nunca coletamos ou enviamos',
    notCollectedItems: [
      'Texto, imagens, assinaturas ou metadados XMP dos seus arquivos PDF',
      'Nomes de documentos ou senhas digitadas para desbloqueio local',
      'Contas de usuário, e-mails ou registros em servidor',
      'Cópias residuais após você fechar a aba do navegador',
    ],
    verifyCtaTitle: 'Comprove na prática agora mesmo',
    verifyCtaBody:
      'Abra nossa bancada de verificação para acompanhar o contador de rede ao vivo ou fazer o teste offline com Wi-Fi desligado.',
    verifyCtaBtn: 'Abrir verificação de rede (/verify)',
    githubBtn: 'Ver projeto no GitHub',
    faqsHeading: 'Dúvidas comuns sobre nossa arquitetura',
    faqs: [
      {
        question: 'Como conferir se nenhum dado sai do navegador durante a edição?',
        answer:
          'Basta abrir o painel Rede (Network) no F12 do navegador ou usar a página /verify enquanto processa um PDF: o contador confirma zero requisições externas durante a tarefa.',
      },
      {
        question: 'Carregam anúncios ou scripts de consentimento enquanto uso as ferramentas?',
        answer:
          'Não. Todas as ferramentas PDF suprimem por completo scripts de AdSense e CMP para manter o ambiente de trabalho isolado.',
      },
      {
        question: 'Por que vocês evitam afirmar “100% garantido contra tudo”?',
        answer:
          'Porque transparência envolve admitir limites reais: nós não recebemos seus arquivos, mas não controlamos extensões que você instalou ou pastas de downloads em PCs compartilhados.',
      },
      {
        question: 'Que dados ficam salvos no localStorage do navegador?',
        answer:
          'Somente preferências de uso como tema claro/escuro, download automático e escolha de consentimento. Nomes de arquivos ou conteúdos jamais são gravados.',
      },
      {
        question: 'Consigo usar as ferramentas com a internet desligada?',
        answer:
          'Sim. Como o site funciona como PWA e guarda os módulos em cache após a primeira visita, a edição e a conversão continuam operando normalmente offline.',
      },
    ],
  },
  verifyPrivacy: {
    seoTitle: 'Verificar zero envios ao vivo – Auditoria no navegador | PDFQuick',
    seoDescription:
      'Teste ao vivo na sua aba e nos Web Workers que o PDFQuick processa documentos PDF localmente sem tráfego externo.',
    seoH1: 'Verificação ao vivo: zero envio para servidores',
    badge: 'Bancada de auditoria no navegador',
    heroSubtitle:
      'Acompanhe em tempo real todas as chamadas da aba e dos Web Workers enquanto um PDF é processado na memória.',
    runAuditBtn: 'Executar teste local',
    resetBtn: 'Zerar contador',
    monitorTitle: 'Monitor da aba e Web Workers',
    monitorSubtitle: 'Observa fetch, XMLHttpRequest, sendBeacon e eventos PerformanceObserver.',
    counterLabel: 'Requisições externas ao processar',
    engineLabel: 'Motor utilizado',
    engineLocal: 'Web Worker local (somente RAM)',
    blockedLabel: 'Envios de arquivos',
    readyLabel: 'Monitor pronto',
    dropTitle: 'Solte um PDF real ou rode um exemplo gerado em memória',
    dropSubtitle: 'Experimente também em modo avião ou com o Wi-Fi desligado para comprovar.',
    dropSampleBtn: 'Testar com PDF gerado na RAM',
    dropOrChoose: 'ou selecione um PDF do seu computador',
    runningLabel: 'Executando auditoria no Web Worker...',
    resultSuccessTitle: 'Auditoria concluída: 0 requisições externas durante o processo',
    resultSuccessBody: 'Todo o processamento ocorreu apenas na memória do navegador.',
    resultWarningTitle: 'Foram observadas chamadas externas durante a execução',
    resultWarningBody: 'Confira os registros listados abaixo (extensões do navegador também podem aparecer aqui).',
    telemetryHeading: 'Registro observado nesta aba',
    telemetryEmpty: 'Nenhuma requisição de rede registrada durante a auditoria.',
    tableHeaders: {
      type: 'Origem',
      endpoint: 'URL / Recurso',
      size: 'Tamanho',
      status: 'Status',
    },
    devtoolsHeading: 'Como confirmar manualmente pelas DevTools',
    devtoolsSteps: [
      {
        title: '1. Abra a aba Rede (Network)',
        desc: 'Pressione F12 (ou Ctrl+Shift+I) e entre na guia Network, que captura tanto a janela quanto qualquer Web Worker.',
      },
      {
        title: '2. Limpe a lista e opcionalmente ative Offline',
        desc: 'Limpe os logs anteriores e, se quiser testar sem rede depois da página carregada, marque a opção Offline.',
      },
      {
        title: '3. Execute qualquer ferramenta',
        desc: 'Junte, divida ou assine um PDF e veja que nenhum envio POST ou upload de arquivo aparece na rede.',
      },
    ],
    archLinkLabel: 'Entender nossa arquitetura de privacidade',
    policyLinkLabel: 'Ler Política de Privacidade',
    faqsHeading: 'Perguntas sobre a verificação ao vivo',
    faqs: [
      {
        question: 'Este monitor enxerga também requisições feitas dentro de Web Workers?',
        answer:
          'Sim. Além da janela principal, nossos Web Workers interceptam chamadas internas e enviam qualquer registro imediatamente para o contador da página.',
      },
      {
        question: 'Por que URLs blob: e data: não entram na contagem de envios?',
        answer:
          'Porque endereços blob: e data: vivem apenas na memória interna do navegador para gerar pré-visualizações e downloads sem passar pela internet.',
      },
      {
        question: 'E se aparecer uma requisição feita por alguma extensão instalada?',
        answer:
          'Extensões de navegador podem fazer chamadas próprias. Testar em janela anônima sem extensões garante uma leitura totalmente limpa.',
      },
      {
        question: 'O teste continua funcionando sem Wi-Fi ou dados móveis?',
        answer:
          'Sim. Após carregar o site pela primeira vez, os scripts e binários WebAssembly permanecem em cache local no navegador.',
      },
      {
        question: 'O arquivo que solto para testar fica salvo em algum lugar?',
        answer:
          'Não. Ele recebe apenas um carimbo local na RAM durante o teste e some quando você limpa a tela ou fecha a aba.',
      },
    ],
  },
  landingConverters: {
    'jpg-to-pdf': {
      helperText:
        'Solte fotos JPG ou JPEG tiradas pelo celular ou scanner. Organize a sequência, selecione A4, US Letter ou tamanho original e baixe na hora.',
      sampleLabel: 'Carregar 2 fotos JPG de exemplo',
    },
    'png-to-pdf': {
      helperText:
        'Adicione capturas PNG nítidas ou diagramas transparentes. Fundos transparentes são mesclados sobre papel branco limpo antes de gerar o PDF.',
      sampleLabel: 'Carregar 2 capturas PNG de exemplo',
    },
    'image-to-pdf': {
      helperText:
        'Converta uma foto JPG, PNG ou WebP (RG, recibo ou anotação) ou um conjunto de imagens em PDF tamanho A4, Carta ou exato.',
      sampleLabel: 'Carregar fotos JPG + PNG de exemplo',
    },
    'pdf-to-jpg': {
      helperText:
        'Saída JPG pré-selecionada para arquivos leves. Solte seus PDFs, escolha escala (1.5×–3.0×) e baixe fotos individuais ou em ZIP.',
      sampleLabel: 'Carregar 2 PDFs de exemplo para JPG',
    },
    'pdf-to-png': {
      helperText:
        'PNG sem perdas e escala 2.0× já selecionados para manter fontes pequenas, plantas e tabelas sempre nítidas.',
      sampleLabel: 'Carregar 2 PDFs de exemplo para PNG',
    },
  },
  toolPages: {
    'merge-pdf': buildToolPt({
      seoH1: 'Juntar PDF grátis online — Una arquivos direto no navegador',
      directAnswerHeading: 'Como juntar vários arquivos PDF sem enviá-los para servidores?',
      directAnswer:
        'Adicione dois ou mais PDFs em Juntar PDF do PDFQuick, organize a ordem pelas setas ou arrastando os cards e clique em «Juntar arquivos PDF agora». O navegador copia cada página via pdf-lib preservando textos, links e formatos A4 ou Letter.',
      steps: [
        'Escolha ou solte seus PDFs',
        'Adicione 2 ou mais documentos não criptografados diretamente na memória do navegador.',
        'Defina a ordem e confira páginas',
        'Veja o resumo da primeira página, ordene A–Z ou inverta conferindo a faixa final de páginas.',
        'Junte e baixe na hora',
        'Processe tudo dentro de um Web Worker local e salve seu novo PDF imediatamente.',
      ],
      useCases: [
        ['Global', 'Contratos, anexos e notas fiscais', 'Reúna documentos comerciais e comprovantes em um único PDF organizado.'],
        ['US', 'Dossiês em tamanho Carta (Letter)', 'Monte pacotes financeiros sem expor extratos na internet.'],
        ['UK', 'Arquivos administrativos em A4', 'Organize comprovantes e formulários A4 em ordem limpa para envio.'],
        ['Canada', 'Documentação para vistos e bolsas', 'Agrupe passaporte, traduções e cartas em sequência exata.'],
      ],
      inputs: '2 ou mais PDFs sem senha (PDF 1.3 a 2.0).',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Combinar vários PDFs preservando texto selecionável, fontes e links',
        'Reordenar arquivos por arrasto, setas, ordenação A–Z ou inversão rápida',
        'Manter tamanhos variados (retrato, paisagem, A4 ou Carta) no mesmo arquivo',
      ],
      limitations: [
        'Arquivos com senha devem passar antes por Desbloquear PDF',
        'Quantidade simultânea respeita a RAM disponível no aparelho',
        'Une arquivos inteiros; para recortar páginas use Extrair ou Excluir páginas',
      ],
      techIntro: 'O PDFQuick une documentos copiando estruturas nativas de página diretamente na RAM:',
      techDetails: [
        ['Cópia sem recompressão', 'pdf-lib transfere vetores e imagens embutidas sem perder nitidez.'],
        ['Execução em Web Worker', 'Mantém a interface fluida mesmo em filas grandes de arquivos.'],
        ['Fontes preservadas', 'Tabelas de codificação continuam íntegras para busca e cópia de texto.'],
      ],
      troubleshooting: [
        ['Erro ao adicionar PDF com senha', 'Desbloqueie primeiro na ferramenta local Desbloquear PDF e tente novamente.'],
        ['Páginas com larguras diferentes no arquivo final', 'Cada documento mantém seu formato original para evitar distorções de texto.'],
        ['Lento ao passar de 250 MB no celular', 'Junte em blocos menores de cerca de 40–60 MB em aparelhos móveis.'],
      ],
      faqs: [
        ['Juntar PDFs aqui reduz a qualidade do documento?', 'Não. As páginas são copiadas estruturalmente, preservando nitidez original de textos, gráficos e tabelas.'],
        ['Consigo mudar a ordem dos arquivos depois de carregar?', 'Sim. Você pode arrastar, usar as setas ou clicar em Ordenar A–Z e Inverter antes de juntar.'],
        ['Posso juntar PDF em A4 junto com outro em US Letter?', 'Pode sim. Cada página mantém suas dimensões originais dentro do PDF unificado.'],
        ['Há limite diário de uso ou marca d’água?', 'Não há limite diário nem marca d’água; respeitamos apenas a trava automática de memória do seu dispositivo.'],
        ['Meus documentos ficam armazenados em algum servidor?', 'Nunca. Todo o processo roda exclusivamente na memória temporária da sua aba.'],
      ],
    }),
    'split-pdf': buildToolPt({
      seoH1: 'Dividir PDF grátis online — Extraia faixas de páginas ou salve em ZIP',
      directAnswerHeading: 'Como dividir um arquivo PDF em partes menores localmente?',
      directAnswer:
        'Carregue o arquivo em Dividir PDF, escolha entre extrair páginas específicas (digitando «1-3, 5» ou clicando nas miniaturas), dividir em blocos fixos ou salvar cada página como um PDF separado dentro de um ZIP direto no navegador.',
      steps: [
        'Carregue um ou mais PDFs',
        'Use um único arquivo para seleção visual de faixas ou vários PDFs em lote.',
        'Escolha como deseja dividir',
        'Clique nas miniaturas, informe intervalos exatos ou defina blocos de N páginas.',
        'Baixe o PDF ou ZIP gerado',
        'O Worker separa tudo rapidamente mantendo a qualidade intacta do texto.',
      ],
      useCases: [
        ['Global', 'Separar páginas assinadas de contratos', 'Envie apenas as páginas solicitadas sem expor anexos internos.'],
        ['US', 'Quebrar pacotes digitalizados em blocos', 'Separe lotes de 2 em 2 folhas para arquivamento individual organizado.'],
        ['UK', 'Páginas avulsas A4 em ZIP', 'Gere cada página do documento como PDF próprio dentro de um arquivo ZIP único.'],
        ['Australia', 'Adequação a limites de portais', 'Divida arquivos pesados em anexos menores sem recomprimir textos.'],
      ],
      inputs: 'Um ou vários documentos PDF sem criptografia.',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Selecionar páginas clicando direto nas miniaturas visuais',
        'Extrair intervalos personalizados, dividir em blocos fixos ou exportar todas em ZIP',
        'Gerar arquivo ZIP organizado automaticamente ao criar múltiplos PDFs',
      ],
      limitations: [
        'Faixas manuais funcionam com 1 arquivo por vez (em lote use blocos ou todas para ZIP)',
        'Arquivos protegidos precisam ser desbloqueados localmente antes',
        'Para trocar a ordem das páginas entre si, utilize Reordenar páginas',
      ],
      techIntro: 'O motor cria novos documentos copiando apenas as referências das páginas escolhidas:',
      techDetails: [
        ['Cópia seletiva leve', 'Inclui apenas fontes e recursos usados pelas páginas selecionadas.'],
        ['Miniaturas via PDF.js', 'Facilita conferir visualmente o número certo antes de exportar.'],
        ['Empacotamento ZIP em RAM', 'Evita dezenas de janelas de download simultâneas no navegador.'],
      ],
      troubleshooting: [
        ['Aviso de página fora do intervalo', 'Confira o total de páginas exibido no topo e use números entre 1 e o total.'],
        ['Navegador bloqueando downloads seguidos', 'Ao gerar vários arquivos, entregamos automaticamente tudo reunido em um só arquivo ZIP.'],
        ['Página aparece de lado na prévia', 'Ajuste a orientação antes ou depois na ferramenta Girar PDF.'],
      ],
      faqs: [
        ['Preciso saber os números exatos das páginas antes?', 'Não. Ao abrir um PDF você vê miniaturas de cada página para selecionar clicando ou usar botões como Primeira metade e Ímpares.'],
        ['Qual a diferença entre dividir em blocos e extrair todas para ZIP?', 'Por blocos, você escolhe quantas páginas ficam juntas em cada PDF (ex.: de 2 em 2). Extraindo todas, cada página vira um PDF próprio.'],
        ['O texto continua selecionável após a divisão?', 'Sim, 100%. As páginas são copiadas diretamente sem virar imagem.'],
        ['Consigo dividir vários PDFs de uma só vez?', 'Sim. Adicione vários arquivos em lote e escolha o modo de blocos ou separação total para receber um ZIP organizado.'],
        ['É seguro dividir documentos pessoais por aqui?', 'Sim. O arquivo é aberto apenas na memória do seu aparelho e nunca enviado pela rede.'],
      ],
    }),
    'compress-pdf': buildToolPt({
      seoH1: 'Comprimir PDF grátis online — Diminua o tamanho mantendo a leitura',
      directAnswerHeading: 'Como diminuir o tamanho de um PDF localmente no navegador?',
      directAnswer:
        'Solte um ou vários PDFs em Comprimir PDF, escolha entre Sem perda, Equilibrado ou Compressão máxima e clique em comprimir. Você visualiza o ganho exato antes e depois sem enviar documentos para servidores.',
      steps: [
        'Selecione um ou mais PDFs',
        'Carregue um documento pesado ou uma fila em lote dentro da RAM do aparelho.',
        'Defina a intensidade',
        'Use Sem perda para manter texto vetorial ou Equilibrado/Máximo para reduzir escaneamentos pesados.',
        'Confira a economia e baixe',
        'Compare o tamanho original com o final e baixe direto ou em ZIP.',
      ],
      useCases: [
        ['Global', 'Envio leve por e-mail', 'Encaixe catálogos e apresentações dentro do limite de anexos sem complicações.'],
        ['US', 'Portais com teto rígido de megabytes', 'Reduza digitalizações pesadas para caber em limites de 2 MB ou 5 MB.'],
        ['UK', 'Arquivamento digital econômico', 'Diminua pastas de documentos preservando legibilidade de datas e valores.'],
        ['Canada', 'Otimização em lote com privacidade', 'Processe vários arquivos fiscais seguidos em sequência no próprio navegador.'],
      ],
      inputs: '1 ou mais arquivos PDF sem senha.',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Três níveis claros: Sem perda, Equilibrado (recomendado) e Compressão máxima',
        'Proteção inteligente: se o PDF já estava menor, devolve o arquivo original sem inflar',
        'Suporte a fila em lote com progresso, cancelamento e pacote ZIP',
      ],
      limitations: [
        'PDFs de texto puro já otimizados têm pouca margem adicional de redução',
        'Modos com perda convertem páginas em imagem compactada para derrubar peso de scans pesados',
        'Documentos com senha exigem desbloqueio prévio',
      ],
      techIntro: 'A ferramenta combina limpeza estrutural com ajuste controlado de imagens:',
      techDetails: [
        ['Reorganização sem perda', 'Remove objetos órfãos e otimiza fluxos internos mantendo letras vetoriais intactas.'],
        ['Reamostragem em modos fortes', 'Reduz páginas pesadas mantendo nitidez suficiente para leitura confortável.'],
        ['Bloqueio contra aumento de tamanho', 'Verifica o tamanho final antes de oferecer o arquivo comprimido.'],
      ],
      troubleshooting: [
        ['O arquivo quase não reduziu de tamanho', 'Provavelmente já era um PDF vetorial bem compacto; use Equilibrado se contiver muitas fotos.'],
        ['Preciso manter o texto selecionável após comprimir', 'Selecione sempre «Otimização sem perda» para não rasterizar páginas.'],
        ['Lentidão no celular em fila enorme', 'Processe lotes menores de 3 a 5 arquivos grandes por vez em smartphones.'],
      ],
      faqs: [
        ['Qual a diferença entre Sem perda e Equilibrado?', 'Sem perda preserva texto selecionável e vetores intactos; Equilibrado compacta imagens pesadas para alcançar reduções muito maiores.'],
        ['E se o meu PDF não conseguir ficar menor?', 'O sistema identifica automaticamente e avisa, mantendo seu arquivo original sem desperdiçar espaço.'],
        ['Posso comprimir vários arquivos juntos?', 'Sim. Você pode colocar vários PDFs na fila e baixar todos comprimidos em um único ZIP.'],
        ['Dá para tornar um arquivo bem comprimido pesquisável depois?', 'Sim. Basta abrir o arquivo resultante em nosso OCR PDF local para adicionar camada de texto.'],
        ['Meus arquivos confidenciais vão para a nuvem?', 'De forma alguma. Tudo acontece apenas na memória RAM do navegador.'],
      ],
    }),
    'images-to-pdf': buildToolPt({
      seoH1: 'Imagens para PDF grátis — Converta JPG, PNG e WebP no navegador',
      directAnswerHeading: 'Como transformar várias fotos em um documento PDF organizado?',
      directAnswer:
        'Arraste suas imagens JPG, PNG ou WebP para Imagens para PDF, ordene como preferir, escolha tamanho A4, US Letter ou original e clique em «Converter imagens para PDF». Todo o processo ocorre localmente sem enviar suas fotos.',
      steps: [
        'Adicione fotos JPG, PNG ou WebP',
        'Selecione uma captura ou várias fotos verificadas localmente por assinatura de arquivo.',
        'Escolha tamanho, orientação e margens',
        'Configure ISO A4, Carta EUA ou Ajuste à imagem e defina margens confortáveis.',
        'Gere e baixe seu PDF',
        'Personalize o nome final do arquivo e salve sem marca d’água.',
      ],
      useCases: [
        ['Global', 'Relatórios de recibos de viagem', 'Junte fotos de notas fiscais do celular em um PDF único para prestação de contas.'],
        ['US', 'Anexos padronizados em US Letter', 'Acomode imagens de documentos no padrão 8,5 × 11 polegadas em segundos.'],
        ['UK', 'Quadros e anotações de aula em A4', 'Enquadre fotos em páginas A4 limpas com margens para impressão.'],
        ['Australia', 'Vistorias e fotos em tela cheia', 'Use Ajuste à imagem sem margem para exibir fotos nas dimensões exatas.'],
      ],
      inputs: 'Imagens JPG, JPEG, PNG e WebP (uma ou várias).',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Incorporar JPEGs compatíveis diretamente sem recomprimir a foto duas vezes',
        'Converter PNGs transparentes e arquivos WebP modernos sobre fundo branco limpo',
        'Definir nome de saída, papel, orientação automática e largura das margens',
      ],
      limitations: [
        'Não transforma texto fotografado em texto editável (aplique OCR PDF em seguida se precisar)',
        'Fotos HEIC do iPhone precisam ser exportadas como JPG antes do envio',
        'O total de fotos simultâneas respeita a RAM disponível no dispositivo',
      ],
      techIntro: 'Combina passagem direta de fluxos JPEG com ajuste preciso em pontos PDF:',
      techDetails: [
        ['Injeção direta de JPEG', 'Mantém a nitidez original da câmera evitando segunda compressão com perda.'],
        ['Suporte completo a WebP e alfa PNG', 'Garante compatibilidade em qualquer leitor PDF sem fundos escuros indesejados.'],
        ['Correção automática EXIF', 'Respeita a rotação salva na foto ao calcular a escala da folha.'],
      ],
      troubleshooting: [
        ['Foto HEIC do iPhone não é aceita', 'Exporte ou compartilhe como JPG/JPEG na galeria antes de arrastar para cá.'],
        ['Espaço branco acima e abaixo de fotos largas', 'Escolha «Ajustar à imagem» e «Sem margem» se não precisar imprimir em A4.'],
        ['PDF gerado ficou muito pesado', 'Após salvar, passe o arquivo por Comprimir PDF para reduzir o tamanho final.'],
      ],
      faqs: [
        ['A qualidade da foto diminui ao virar PDF?', 'Para JPEGs RGB padrão, não: o fluxo original entra direto no PDF mantendo a definição da câmera.'],
        ['Aceita arquivos WebP salvos da web?', 'Sim. Como leitores PDF não abrem WebP nativamente, convertemos dentro do navegador para um PDF universal.'],
        ['O que acontece com logotipos PNG de fundo transparente?', 'A transparência é mesclada sobre papel branco limpo para não criar blocos pretos na visualização.'],
        ['Qual margem escolher para impressão?', 'Margem Pequena (0,25 pol.) ou Grande (0,50 pol.) protege as bordas da imagem contra cortes da impressora.'],
        ['Minhas fotos de documentos pessoais saem do dispositivo?', 'Nunca. Tudo roda em memória local no seu navegador sem upload para servidores.'],
      ],
    }),
    'pdf-to-images': buildToolPt({
      seoH1: 'PDF para Imagens grátis — Salve páginas em PNG ou JPG no navegador',
      directAnswerHeading: 'Como transformar páginas de um PDF em imagens PNG ou JPG localmente?',
      directAnswer:
        'Carregue um ou mais arquivos PDF em PDF para Imagens, escolha PNG sem perdas ou JPG compacto, defina a escala (1.5×, 2.0× ou 3.0×) e baixe imagens individuais ou todas juntas em ZIP direto da memória do navegador.',
      steps: [
        'Selecione um ou vários PDFs',
        'Adicione documentos sem senha para conversão individual ou em fila.',
        'Defina formato e resolução',
        'Escolha PNG para máxima nitidez de textos ou JPG para menor peso, além de todas as páginas ou faixa.',
        'Baixe páginas avulsas ou ZIP',
        'Salve diretamente pela grade de prévias ou baixe todas organizadas em um arquivo ZIP.',
      ],
      useCases: [
        ['Global', 'Slides e imagens para apresentações', 'Extraia páginas de relatórios em imagens prontas para redes, sites e apresentações.'],
        ['US', 'Portais que exigem JPG/PNG', 'Converta comprovantes PDF em segundos quando o sistema receptor não aceita PDF.'],
        ['UK', 'Provas em alta definição (3.0×)', 'Gere PNGs nítidos para revisar textos miúdos, tabelas financeiras ou desenhos técnicos.'],
        ['Canada', 'Conversão de lotes organizados em ZIP', 'Processe vários arquivos PDF em sequência com pastas numeradas dentro do ZIP.'],
      ],
      inputs: 'Um ou vários arquivos PDF sem senha de abertura.',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Alternar entre PNG sem perda e JPG leve com qualidade equilibrada (90%)',
        'Três escalas: 1.5× (~110 DPI), 2.0× (~150 DPI) e 3.0× (~220 DPI)',
        'Converter páginas específicas (ex.: «1, 4-6») ou lotes inteiros direto para ZIP',
      ],
      limitations: [
        'Renderiza cada página completa como imagem em vez de extrair fotos internas isoladas',
        'Arquivos PNG em alta escala pesam mais que PDFs puramente textuais',
        'Em celulares, divida arquivos com mais de 100 páginas em intervalos menores ao usar 3.0×',
      ],
      techIntro: 'O motor PDF.js desenha página por página em canvas isolado e libera a memória em seguida:',
      techDetails: [
        ['Renderização via Web Worker', 'Mantém a tela responsiva enquanto processa páginas complexas no dispositivo.'],
        ['Descarte imediato de buffers', 'Limpa cada canvas após exportar a imagem para manter o uso de memória sob controle.'],
        ['Nomes sequenciais ordenados', 'Salva como page-01, page-02 garantindo ordem exata em qualquer pasta ou galeria.'],
      ],
      troubleshooting: [
        ['Texto pequeno ligeiramente embaçado no JPG', 'Aumente a escala para 2.0× ou mude para PNG para manter letras e linhas bem definidas.'],
        ['Navegador lento em livro longo a 3.0× no celular', 'Use «Intervalo específico» em grupos de 15 a 20 páginas por vez.'],
        ['Muitos pedidos de confirmação ao baixar', 'Clique em «Baixar tudo em ZIP» no topo do resultado para salvar todas as páginas em um só arquivo.'],
      ],
      faqs: [
        ['Devo escolher PNG ou JPG para páginas de PDF?', 'Escolha PNG quando houver textos pequenos, planilhas ou diagramas que precisem de nitidez máxima; escolha JPG para arquivos leves e apresentações.'],
        ['Qual resolução a opção 3.0× entrega?', 'Cerca de 220 DPI sobre páginas padrão, ideal para leitura confortável até de notas de rodapé.'],
        ['Consigo extrair somente a primeira página como imagem?', 'Sim. Em «Páginas a converter» selecione intervalo específico e digite «1».'],
        ['Por que um arquivo PNG fica maior que o PDF original?', 'Porque o PDF armazena fontes e traços como vetores compactos, enquanto o PNG guarda cada pixel da imagem inteira sem perda.'],
        ['Os arquivos enviados passam por algum servidor remoto?', 'Não. Toda a renderização roda exclusivamente no Web Worker do seu navegador.'],
      ],
    }),
    'jpg-to-pdf': buildToolPt({
      seoH1: 'JPG para PDF grátis — Junte fotos JPEG direto no navegador',
      directAnswerHeading: 'Como transformar fotos JPG em um PDF multipágina localmente?',
      directAnswer:
        'Adicione uma ou mais fotos .jpg ou .jpeg em JPG para PDF, ajuste a ordem pelas setas, escolha A4, US Letter ou Ajuste à imagem e clique em «Converter imagens para PDF». Os fluxos JPEG compatíveis entram direto no PDF dentro da RAM do navegador.',
      steps: [
        'Selecione seus arquivos JPG',
        'Carregue fotos da câmera ou scanner; verificamos a assinatura binária JPEG localmente.',
        'Organize a ordem e o tamanho do papel',
        'Escolha Carta EUA, A4 ou dimensão original da foto e defina a margem desejada.',
        'Baixe seu PDF unificado',
        'Salve o PDF pronto em segundos com total privacidade.',
      ],
      useCases: [
        ['US', 'Recibos de viagem em US Letter', 'Reúna fotos de notas em folhas de 8,5 × 11 polegadas para envio financeiro.'],
        ['UK', 'Comprovantes de endereço em A4', 'Organize fotos de faturas e documentos em A4 limpo antes de enviar por e-mail.'],
        ['Canada', 'Álbuns de vistoria em ordem cronológica', 'Coloque registros fotográficos em sequência exata dentro de um único documento.'],
        ['Australia', 'Arquivo de cupons térmicos', 'Digitalize recibos antes que apaguem em um PDF organizado por data.'],
      ],
      inputs: '1 ou mais imagens .jpg / .jpeg validadas pelo cabeçalho JPEG (0xFF 0xD8 0xFF).',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Combinar dezenas de fotos JPG até o limite 4× de RAM em um PDF ordenado',
        'Incorporar JPEGs RGB padrão diretamente sem dupla compressão com perda',
        'Orientar automaticamente fotos verticais e horizontais dentro da página',
      ],
      limitations: [
        'Aceita estritamente JPG/JPEG nesta rota (use PNG para PDF ou Imagens para PDF para outros formatos)',
        'Cria PDF baseado em imagem (passe por OCR PDF depois se quiser texto selecionável)',
        'Arquivos HEIC de iPhone devem ser salvos como JPG antes de soltar aqui',
      ],
      techIntro: 'Preserva a eficiência dos dados DCT gerados por câmeras e celulares:',
      techDetails: [
        ['Passagem direta de fluxo DCT', 'Injeta JPEGs padrão no pdf-lib sem reencodar novamente a foto.'],
        ['Respeito a tags EXIF', 'Ajusta a orientação da imagem conforme os metadados originais da câmera.'],
        ['Centralização proporcional', 'Acomoda a foto dentro das margens escolhidas sem cortar as bordas.'],
      ],
      troubleshooting: [
        ['Arquivo HEIC recusado ao tentar adicionar', 'Compartilhe ou exporte a imagem como JPG na galeria do iPhone antes.'],
        ['Faixas brancas em fotos panorâmicas no A4', 'Selecione «Ajustar à imagem» e «Sem margem» para página sem bordas brancas.'],
        ['Arquivo final ultrapassa limite de portal', 'Passe o PDF gerado por Comprimir PDF caso as fotos tenham muitos megapixels.'],
      ],
      faqs: [
        ['Converter JPG para PDF recomprime minhas fotos duas vezes?', 'Não para JPEGs RGB padrão: o fluxo original entra diretamente no PDF preservando a qualidade da foto.'],
        ['Por que esta página específica não aceita PNG ou HEIC?', 'Aqui validamos estritamente o formato JPG para evitar trocas acidentais; para capturas PNG ou formatos mistos, use PNG para PDF ou Imagens para PDF.'],
        ['Como tirar as bordas brancas em volta da foto?', 'Escolha «Ajustar à imagem (Tamanho original)» e margem «Sem margem» para casar exatamente com as dimensões da foto.'],
        ['Consigo tornar pesquisável o texto de recibos fotografados?', 'Sim. Depois de baixar o PDF, abra-o na nossa ferramenta local OCR PDF para reconhecer o texto.'],
        ['Minhas fotos saem do dispositivo durante o processo?', 'Não. Leitura, pré-visualização e criação do PDF ocorrem apenas na memória do seu navegador.'],
      ],
    }),
    'png-to-pdf': buildToolPt({
      seoH1: 'PNG para PDF grátis — Capturas e diagramas com nitidez total',
      directAnswerHeading: 'Como converter capturas de tela PNG em PDF sem borrões?',
      directAnswer:
        'Adicione um ou vários arquivos .png em PNG para PDF, escolha Ajuste à imagem para telas widescreen ou A4/Carta para impressão e clique em «Converter imagens para PDF». Pixels sem perda e fundos transparentes vão para fundo branco limpo localmente.',
      steps: [
        'Solte seus arquivos PNG',
        'Carregue capturas de sistema, planilhas ou assinaturas transparentes verificadas localmente.',
        'Defina o formato e a orientação',
        'Deixe a orientação automática ou escolha A4 / US Letter conforme o uso.',
        'Exporte o PDF sem perdas',
        'Textos pequenos, linhas finas e QR codes permanecem nítidos sem ruído JPEG.',
      ],
      useCases: [
        ['Global', 'Telas de sistema e relatórios de bugs', 'Empacote capturas de tela em alta resolução mantendo números e textos pequenos legíveis.'],
        ['US', 'Capturas contábeis em US Letter', 'Monte comprovantes de tela e painéis financeiros no formato Carta americano.'],
        ['UK', 'Plantas arquitetônicas e gráficos CAD', 'Mantenha linhas finas e cotas precisas em folhas A4 para impressão.'],
        ['Canada', 'Slides e diagramas transparentes', 'Garanta fundo branco uniforme sob gráficos transparentes em qualquer leitor PDF.'],
      ],
      inputs: '1 ou mais arquivos .png validados pela assinatura PNG.',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Preservar bordas definidas em fontes pequenas, códigos QR e gráficos de interface',
        'Converter áreas transparentes suavemente sobre fundo branco sem blocos pretos',
        'Combinar capturas verticais de celular e horizontais de computador no mesmo PDF',
      ],
      limitations: [
        'Aceita somente PNG nesta rota (use JPG para PDF ou Imagens para PDF para JPEG/WebP)',
        'Por ser sem perda, fotos cheias em PNG geram arquivos maiores do que JPEG',
        'Em PNGs animados (APNG), apenas o primeiro quadro estático é incorporado',
      ],
      techIntro: 'Trata especificamente transparência alfa e pixels sem perda de capturas de tela:',
      techDetails: [
        ['Sem compressão JPEG', 'Evita halos borrados em volta de textos pequenos de 10–12px.'],
        ['Composição do canal alfa', 'Mescla transparências sobre papel branco sólido para exibição consistente.'],
        ['Escala HiDPI / Retina', 'Converte capturas densas para pontos PDF mantendo clareza ao aplicar zoom.'],
      ],
      troubleshooting: [
        ['Logo ou assinatura transparente ficava preta em outros leitores', 'A composição automática sobre branco evita falhas de máscara alfa.'],
        ['Captura larga aparece pequena em A4 retrato', 'Mantenha a orientação em Automática ou selecione Ajuste à imagem.'],
        ['Lote com muitas capturas ficou pesado', 'Use Comprimir PDF em modo Equilibrado após gerar o documento caso precise reduzir o peso.'],
      ],
      faqs: [
        ['Por que preferir PNG em vez de JPG para capturas de tela?', 'O PNG usa compressão sem perdas, mantendo textos de tela, grades e linhas de gráficos nítidos sem o borrão que o JPEG cria em volta das letras.'],
        ['Como o PDFQuick lida com fundos transparentes no PNG?', 'Todas as áreas transparentes ou semitransparentes são aplicadas sobre uma folha branca limpa para nunca gerar blocos escuros.'],
        ['Posso juntar prints verticais de celular e telas largas de notebook no mesmo arquivo?', 'Sim. Com a orientação em Automática, cada página se ajusta à proporção da respectiva imagem.'],
        ['Por que o PDF vindo de PNG pesa mais que o de JPG?', 'Porque o PNG preserva todos os pixels exatos sem descartar detalhes; se o tamanho for prioridade depois, rode em Comprimir PDF.'],
        ['Minhas capturas de trabalho vão para algum servidor?', 'Não. Tudo fica restrito à memória da sua aba no navegador.'],
      ],
    }),
    'image-to-pdf': buildToolPt({
      seoH1: 'Imagem para PDF grátis — Transforme qualquer foto JPG, PNG ou WebP',
      directAnswerHeading: 'Como transformar rapidamente uma foto ou arquivo WebP em PDF?',
      directAnswer:
        'Escolha sua imagem JPG, PNG ou WebP em Imagem para PDF, selecione o enquadramento A4, US Letter ou Ajuste exato e clique em «Converter imagens para PDF». O documento é montado na memória do navegador sem enviar sua foto.',
      steps: [
        'Escolha sua imagem',
        'Carregue uma foto de documento, folha assinada ou imagem WebP salva da internet.',
        'Defina o formato ou ajuste exato',
        'Use A4 / Carta para imprimir ou Ajuste à imagem para encaixe sem bordas brancas.',
        'Renomeie e baixe o PDF',
        'Salve um arquivo PDF padrão pronto para envio sem marcas d’água.',
      ],
      useCases: [
        ['Global', 'Envio de documentos e passaportes', 'Portais costumam recusar WebP ou fotos soltas e exigir PDF; resolva em segundos localmente.'],
        ['US', 'Especificações WebP em Carta EUA', 'Converta imagens WebP recentes em anexos PDF aceitos por qualquer computador.'],
        ['UK', 'Anotações e quadros brancos em A4', 'Enquadre fotos de estudo e reuniões em páginas A4 limpas com margens.'],
        ['Australia', 'Certificados e carteiras sem corte', 'Proteja carimbos nas bordas usando ajuste exato ou margens pequenas.'],
      ],
      inputs: 'Imagens JPG, JPEG, PNG e WebP (arquivo único ou vários).',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Converter imagens WebP junto com fotos JPG e PNG tradicionais em um clique',
        'Enquadrar fotos individuais em A4 ou Carta com escolha de margens',
        'Definir nome personalizado do arquivo antes de baixar',
      ],
      limitations: [
        'Não recorta nem corrige perspectiva inclinada da foto automaticamente',
        'Gera página visual; utilize OCR PDF se precisar copiar texto da foto',
        'Arquivos RAW ou HEIC precisam ser salvos primeiro em JPG, PNG ou WebP',
      ],
      techIntro: 'Conecta formatos web atuais como WebP ao padrão universal PDF 1.7:',
      techDetails: [
        ['Ponte de decodificação WebP', 'Converte pixels WebP via Canvas local para fluxos aceitos em qualquer leitor PDF.'],
        ['Cálculo preciso em pontos PDF', 'Centraliza perfeitamente dentro de folhas A4 e US Letter.'],
        ['Leitura não destrutiva', 'Sua imagem original no disco permanece intacta e nunca é alterada.'],
      ],
      troubleshooting: [
        ['Um site oficial recusou minha imagem .webp', 'Converta aqui para um PDF padrão universal aceito em qualquer portal.'],
        ['Carimbo muito próximo da borda na impressão', 'Mantenha margem «Pequena (0,25 pol.)» para evitar cortes na impressora.'],
        ['Foto apareceu de lado no resultado', 'Use Girar PDF em seguida caso a câmera não tenha gravado a tag de orientação.'],
      ],
      faqs: [
        ['Qual a diferença entre Imagem para PDF e Imagens para PDF?', 'Ambos rodam no mesmo motor local compatível com JPG, PNG e WebP; esta página foca em converter rápido uma foto ou gráfico WebP, também aceitando várias.'],
        ['Consigo converter um arquivo .webp para PDF padrão aqui?', 'Sim. Como leitores de PDF não aceitam WebP bruto, decodificamos no navegador e gravamos um PDF totalmente compatível.'],
        ['É melhor escolher A4, US Letter ou Ajuste à imagem?', 'Escolha A4 ou US Letter quando o destino for impressão; use Ajuste à imagem para leitura em tela sem bordas brancas.'],
        ['Posso personalizar o nome do PDF antes de salvar?', 'Sim. Altere o campo «Nome do arquivo final» logo acima do botão de conversão.'],
        ['É seguro converter fotos de RG ou passaporte aqui?', 'Sim. Nenhuma imagem sai do computador ou celular; tudo acontece só na memória temporária da aba.'],
      ],
    }),
    'pdf-to-jpg': buildToolPt({
      seoH1: 'PDF para JPG grátis — Salve páginas PDF como JPEGs leves',
      directAnswerHeading: 'Como converter páginas PDF para imagens JPG sem enviar o arquivo?',
      directAnswer:
        'Em PDF para JPG (pré-configurado para saída JPEG compacta), solte seus PDFs sem senha, escolha escala 1.5×, 2.0× ou 3.0× e todas as páginas ou um intervalo. O Web Worker renderiza tudo localmente para download unitário ou em ZIP.',
      steps: [
        'Carregue um ou vários PDFs',
        'Escolha documentos não criptografados para processamento único ou em sequência.',
        'Confirme JPG e resolução',
        'O formato JPEG já vem marcado para menor tamanho; defina escala e páginas desejadas.',
        'Baixe os JPGs ou o ZIP',
        'Salve páginas específicas pelas prévias ou baixe todas reunidas em um só ZIP.',
      ],
      useCases: [
        ['Global', 'Miniaturas e slides para web', 'Extraia capas e páginas de relatórios como arquivos .jpg leves para apresentações.'],
        ['US', 'Cadastros que exigem JPG', 'Transforme documentos PDF em imagens JPEG rapidamente quando o formulário bloqueia PDF.'],
        ['UK', 'Anexos leves no celular', 'Gere snapshots 1.5× com cerca de um terço do peso de um PNG para enviar rápido por rede móvel.'],
        ['Canada', 'Exportação em lote organizada', 'Processe vários catálogos em sequência recebendo pastas numeradas dentro de um único ZIP.'],
      ],
      inputs: 'Um ou vários arquivos .pdf sem senha.',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Qualidade JPEG 90% predefinida equilibrando arquivo pequeno e boa nitidez',
        'Salvar imagens .jpg isoladas ou todas empacotadas em um ZIP rápido',
        'Extrair apenas intervalos desejados (ex.: «1, 4-6») sem processar o resto',
      ],
      limitations: [
        'Renderiza a aparência da página inteira em vez de extrair imagens internas brutas',
        'JPEG tem perda de detalhe; prefira PDF para PNG se o texto miúdo for prioridade',
        'PDFs com senha exigem desbloqueio prévio na ferramenta Desbloquear PDF',
      ],
      techIntro: 'Cada página é desenhada sobre papel branco opaco antes da codificação JPEG:',
      techDetails: [
        ['Fundo branco sólido', 'Preenche #FFFFFF sob o conteúdo porque o formato JPG não possui transparência.'],
        ['Controle de escala e peso', '1.5× (~110 DPI) prioriza agilidade; 2.0× e 3.0× deixam textos menores mais definidos.'],
        ['Descarte imediato de canvas', 'Libera a memória de cada página assim que a imagem termina de ser gerada.'],
      ],
      troubleshooting: [
        ['Planilha densa ficou levemente turva em JPG', 'Suba a escala para 2.0× / 3.0× ou troque para PDF para PNG para bordas sem perdas.'],
        ['Celular lento ao exportar 150 páginas em 3.0×', 'Use intervalo específico em lotes menores (ex.: 1-20) para aliviar a RAM móvel.'],
        ['Navegador pede confirmação para cada foto', 'Clique em «Baixar tudo em ZIP» no topo do cartão de resultado para salvar tudo de uma vez.'],
      ],
      faqs: [
        ['Qual escala e qualidade escolher ao passar PDF para JPG?', 'Exportamos JPG com 90% de qualidade. Use 1.5× para compartilhamento leve e rápido ou 2.0×–3.0× quando houver letras pequenas.'],
        ['Consigo salvar somente a capa (página 1) em JPG?', 'Sim. Mude para intervalo específico, informe «1» e baixe apenas a primeira página na hora.'],
        ['Por que o fundo das páginas sai branco e não transparente?', 'O padrão JPG não suporta transparência, então pintamos uma base branca limpa para que texto escuro continue sempre legível.'],
        ['Qual a vantagem frente a PDF para PNG?', 'Arquivos JPG ficam bem menores para enviar por e-mail ou mensageiros, enquanto PNG entrega nitidez absoluta sem perdas para tabelas e CAD.'],
        ['Meus documentos vão para algum servidor de imagens?', 'Não. Toda renderização ocorre localmente em um Web Worker e Canvas do seu navegador.'],
      ],
    }),
    'pdf-to-png': buildToolPt({
      seoH1: 'PDF para PNG grátis — Imagens sem perda em alta resolução',
      directAnswerHeading: 'Como extrair imagens PNG nítidas de um PDF sem perder detalhes?',
      directAnswer:
        'Em PDF para PNG (já configurado com PNG sem perdas e escala 2.0× ~150 DPI), solte seus PDFs sem senha, eleve para 3.0× se precisar ou selecione páginas exatas e baixe arquivos .png limpos ou em ZIP diretamente do navegador.',
      steps: [
        'Solte seus PDFs sem senha',
        'Carregue contratos, plantas, tabelas ou apostilas direto no navegador.',
        'Ajuste a escala DPI (1.5×–3.0×)',
        'PNG sem perdas e alta qualidade 2.0× iniciam ativos; escolha 3.0× para detalhes finíssimos.',
        'Baixe imagens soltas ou ZIP',
        'Salve páginas individuais pela prévia ou baixe tudo empacotado sem ruído JPEG.',
      ],
      useCases: [
        ['Global', 'Plantas CAD e wireframes', 'Mantém traços finos e cotas perfeitas sem artefatos de compressão nas bordas.'],
        ['US', 'Planilhas financeiras densas', 'Garante dígitos monetários e colunas pequenas bem nítidos na tela.'],
        ['UK', 'Provas gráficas e artigos acadêmicos', 'Gere provas em 3.0× para revisar fontes e ilustrações pixel a pixel.'],
        ['Australia', 'Documentação e apresentações HD', 'Exporte slides nítidos prontos para telas Retina e manuais digitais.'],
      ],
      inputs: 'Um ou vários PDFs sem criptografia de abertura.',
      ramLimit: RAM_NOTE_PT,
      privacy: PRIVACY_NOTE_PT,
      canDo: [
        'Saída PNG sem perda e escala 2.0× pré-marcadas para excelente definição de texto',
        'Opção 3.0× ultra nítida (~220 DPI) com suavização de fontes vetoriais',
        'Seleção por intervalo de páginas e empacotamento automático em ZIP',
      ],
      limitations: [
        'Arquivos PNG ficam consideravelmente maiores que JPG em PDFs com muitas fotos escaneadas',
        'Usa papel branco opaco no fundo para manter contraste seguro em qualquer visor',
        'Para documentos extensos em 3.0× no celular, processe por intervalos menores de páginas',
      ],
      techIntro: 'A extração sem perdas preserva contornos exatos de vetores e fontes do PDF:',
      techDetails: [
        ['Zero artefatos de compressão', 'Deflate reproduz cada pixel exatamente como desenhado sem borrões em tintas coloridas.'],
        ['Suavização subpixel de fontes', 'O PDF.js aplica hinting nas fontes antes de exportar o bitmap PNG final.'],
        ['Ciclo controlado por página', 'Cada página é liberada da memória após gerar o arquivo, evitando estouro de heap.'],
      ],
      troubleshooting: [
        ['Arquivo PNG baixado maior que o PDF original', 'Textos vetoriais ocupam poucos bytes no PDF, enquanto PNG armazena todos os pixels; troque para JPG se precisar de arquivo leve.'],
        ['Modo 3.0× lento no celular em relatório grande', 'Filtre por intervalo específico (ex.: «1-10») ou use 2.0× para rodar folgado na memória móvel.'],
        ['Esperava fundo transparente no PNG', 'Aplicamos fundo branco padrão para que elementos claros não sumam em temas escuros.'],
      ],
      faqs: [
        ['Por que letras e linhas ficam mais nítidas em PNG do que em JPG?', 'Porque o PNG é totalmente sem perdas e mantém transições exatas ao redor de letras e traços finos, enquanto o JPG cria blocos que suavizam as bordas.'],
        ['Qual a maior escala DPI disponível em PDF para PNG?', 'Oferecemos 1.5× (~110 DPI), 2.0× padrão nesta página (~150 DPI) e 3.0× Ultra nítido (~220 DPI).'],
        ['Por que as imagens PNG ficam maiores que meu PDF?', 'O PDF guarda textos como curvas matemáticas supercompactas; já o PNG salva cada pixel da folha desenhada sem perda.'],
        ['Posso converter só dois gráficos de um arquivo de 40 páginas?', 'Sim. Troque para «Intervalo específico», digite os números (ex.: «8, 22») e apenas essas páginas serão convertidas.'],
        ['Meus documentos vão para algum servidor ao exportar PNG?', 'Não. A renderização acontece exclusivamente dentro de um Web Worker no seu dispositivo.'],
      ],
    }),
  },
};
