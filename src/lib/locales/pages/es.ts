// NEEDS_NATIVE_REVIEW
import type { LocalizedPageBundle, LocalizedToolPageContent } from './types';
import { SITE_COUNTS } from '../../siteCounts';

interface ToolSeedEs {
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

function buildToolEs(s: ToolSeedEs): LocalizedToolPageContent {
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

const RAM_NOTE_ES =
  'Protección de memoria 4× unificada: hasta 150–250 MB en escritorio (600–1000 MB RAM) y 40–80 MB en móvil (160–320 MB RAM).';
const PRIVACY_NOTE_ES =
  'Cero subidas: los archivos se procesan únicamente en la RAM del navegador y un Web Worker local.';

export const esPages: LocalizedPageBundle = {
  home: {
    specsBadge: 'Resumen técnico y privacidad',
    specsTitle: 'Procesamiento local transparente — sin caja negra',
    specsSubtitle: 'Todo el procesamiento se ejecuta dentro de tu dispositivo con límites claros de memoria.',
    specRamTitle: 'Solo en la RAM del navegador',
    specRamDesc: 'Lectura directa con File API y búferes temporales que se liberan al cerrar la pestaña.',
    specEngineTitle: 'Web Workers y WebAssembly',
    specEngineDesc: 'Motores pdf-lib, PDF.js, qpdf-wasm y Tesseract.js alojados localmente sin colas externas.',
    specFilesTitle: 'Capacidad adaptada al dispositivo',
    specFilesDesc: 'Control de memoria 4× (hasta 150–250 MB en ordenador y 40–80 MB en móvil) para evitar cierres.',
    specOfflineTitle: 'Listo para trabajar sin conexión',
    specOfflineDesc: 'Una vez cargado, la PWA guarda las herramientas y diccionarios OCR para funcionar sin internet.',
    aeoBadge: 'Referencia rápida',
    aeoHeading: '¿Cómo edita y convierte PDFQuick sin subir tus archivos?',
    aeoDirectAnswer:
      'PDFQuick procesa cada PDF o imagen dentro de tu propio navegador usando Web Workers y bibliotecas WebAssembly locales. Seleccionas tus documentos, ajustas las opciones y descargas el resultado mediante enlaces blob: generados en la memoria del dispositivo.',
    aeoWorkflowTitle: 'Flujo en tres pasos',
    aeoWorkflowDesc: 'Elige la herramienta, selecciona tus PDFs o imágenes y descarga la copia nueva al instante.',
    aeoOutputTitle: 'Estándares internacionales',
    aeoOutputDesc: 'Compatible con US Letter, Legal, ISO A4 y textos multilingües con fuentes integradas.',
    bankingOverviewDesc:
      'Organiza estados de cuenta, aplica censura segura convirtiendo páginas en imagen y crea portadas financieras listas para imprimir en Carta o A4.',
    whyCards: [
      {
        title: 'Privacidad real en documentos sensibles',
        desc: 'Tus nóminas, declaraciones fiscales y contratos permanecen en tu equipo en lugar de viajar por servidores externos.',
      },
      {
        title: 'Respuesta inmediata sin esperas',
        desc: 'Al no depender de colas remotas ni límites por tamaño de subida, las vistas previas y exportaciones arrancan al segundo.',
      },
      {
        title: 'Sin cuentas ni marcas promocionales',
        desc: 'Todas las utilidades funcionan directamente sin registros, correos ni sellos añadidos al pie de tus documentos.',
      },
    ],
    regionalStandardsTitle: 'Compatibilidad con formatos internacionales de papel',
    regionalStandards: [
      {
        badge: 'EE. UU.',
        title: 'US Letter (8.5 × 11 pulg.)',
        desc: 'Medidas estándar para trámites fiscales, solicitudes bancarias y envíos oficiales en Norteamérica.',
      },
      {
        badge: 'Europa y Latam',
        title: 'ISO A4 (210 × 297 mm)',
        desc: 'Formato estándar internacional para contratos, facturas y expedientes administrativos.',
      },
      {
        badge: 'Legal',
        title: 'Oficio / Legal (8.5 × 14 pulg.)',
        desc: 'Preserva dimensiones alargadas al unir, numerar o aplicar encabezados en documentos notariales.',
      },
      {
        badge: 'Multilingüe',
        title: 'Fuentes integradas',
        desc: 'Soporte cuidado para español, portugués, árabe RTL y textos complejos sin caracteres rotos.',
      },
    ],
    limitsDesktopTitle: 'Equipos de escritorio y portátiles',
    limitsDesktopLines: [
      'Tope recomendado por sesión: entre 150 MB y 250 MB según la RAM disponible.',
      'La protección de memoria 4× calcula de antemano el consumo en pestaña.',
      'Admite procesamiento secuencial por lotes con cancelación inmediata.',
    ],
    limitsMobileTitle: 'Teléfonos y tabletas',
    limitsMobileLines: [
      'Límite adaptado a móviles: entre 40 MB y 80 MB por lote para proteger el navegador.',
      'Divide documentos muy extensos por rangos de páginas para mantener la fluidez.',
      'Funciona offline tras la primera visita mediante la app instalable (PWA).',
    ],
    schemaName: 'PDFQuick — Herramientas PDF en el navegador',
    schemaDescription:
      'Suite privada para unir, dividir, comprimir, firmar, censurar y convertir archivos PDF directamente en el navegador sin subidas.',
    schemaFeatures: [
      'Unir, dividir, extraer, rotar y reordenar páginas PDF',
      'Comprimir, recortar y añadir encabezados o numeración',
      'Conversión bidireccional entre JPG, PNG, WebP, Markdown y PDF',
      'OCR local, firma, cifrado AES-256 y reparación con qpdf-wasm',
    ],
    faqs: [
      {
        question: '¿Realmente no se sube ningún PDF a internet cuando uso las herramientas?',
        answer:
          'Así es. Toda la lectura y transformación se realiza en la memoria temporal (RAM) de tu navegador mediante JavaScript y WebAssembly, y puedes comprobarlo en vivo desde nuestra página /verify sin conexión.',
      },
      {
        question: '¿Las herramientas tienen límites diarios o añaden marcas de agua al PDF?',
        answer: `No. Las ${SITE_COUNTS.totalTools} utilidades de PDFQuick son gratuitas, no piden crear cuenta y nunca insertan logotipos ni marcas de agua en los documentos que descargas.`,
      },
      {
        question: '¿Qué pasa si trabajo con extractos bancarios o archivos con datos personales?',
        answer:
          'Además de procesarse todo en tu dispositivo, en el bloque de Banca y Finanzas puedes censurar secciones convirtiendo esas páginas en imágenes planas y limpiando metadatos ocultos para que el texto original no pueda recuperarse.',
      },
      {
        question: '¿Puedo usar PDFQuick en el móvil o sin cobertura Wi-Fi?',
        answer:
          'Sí. Al cargar el sitio una vez, el Service Worker guarda en caché los motores locales (incluidos los módulos OCR) para que sigas editando y convirtiendo incluso en modo avión.',
      },
      {
        question: '¿Cuál es el tamaño máximo de PDF recomendado para no bloquear la pestaña?',
        answer:
          'Aplicamos un control automático según la RAM de tu equipo: suele permitir entre 150 y 250 MB en ordenador y de 40 a 80 MB en móvil; si un archivo es más pesado, conviene dividirlo primero por bloques.',
      },
    ],
  },
  allTools: {
    pageTitle: `Todas las herramientas PDF (${SITE_COUNTS.totalTools} utilidades locales) | PDFQuick`,
    pageDescription: `Explora las ${SITE_COUNTS.coreTools} herramientas PDF y ${SITE_COUNTS.financialWorkflows} flujos financieros de PDFQuick directamente en tu navegador sin subidas.`,
    seoH1: `Todas las herramientas PDF — ${SITE_COUNTS.totalTools} utilidades en el navegador`,
    badge: 'Catálogo completo · Cero subidas',
    heroTitle: `${SITE_COUNTS.totalTools} herramientas PDF especializadas en tu navegador`,
    heroSubtitle:
      'Organiza, comprime, convierte, firma y protege tus PDFs con total privacidad desde cualquier navegador moderno.',
    aeoTitle: 'Guía rápida del catálogo',
    aeoSubtitle: 'Cómo elegir la herramienta adecuada según tu documento.',
    aeoCards: [
      {
        title: 'Edición estructural sin perder texto',
        body: 'Unir, Dividir, Extraer, Rotar, Recortar y Numerar copian objetos PDF originales manteniendo fuentes seleccionables y enlaces.',
      },
      {
        title: 'Conversión limpia y control de privacidad',
        body: 'Las conversiones desde imágenes o Markdown, el OCR, la reparación XRef y la censura se ejecutan en Web Workers aislados.',
      },
    ],
    convertersHeading: 'Conversores dedicados de imagen y formato',
    convertersSubtitle: 'Páginas específicas optimizadas para los flujos JPG, PNG, WebP y captura a imagen.',
    openConverterBtn: 'Abrir conversor',
    matrixTitle: 'Tabla comparativa rápida de herramientas',
    matrixSubtitle: 'Resumen de formatos aceptados, ejecución sin conexión y privacidad por herramienta.',
    matrixHeaders: {
      tool: 'Herramienta',
      purpose: 'Función principal',
      input: 'Entrada admitida',
      privacy: 'Privacidad',
      offline: 'Offline',
    },
    matrixOfflineYes: 'Sí (PWA)',
    matrixRows: {
      'merge-pdf': { purpose: 'Combinar varios PDF en orden', input: '2+ archivos PDF', privacy: '100% en navegador' },
      'split-pdf': { purpose: 'Separar por rangos o bloques', input: 'PDF único o lote', privacy: '100% en navegador' },
      'extract-pdf-pages': { purpose: 'Extraer páginas concretas a PDF/ZIP', input: '1 archivo PDF', privacy: '100% en navegador' },
      'crop-pdf': { purpose: 'Recortar márgenes manteniendo texto', input: '1 archivo PDF', privacy: '100% en navegador' },
      'header-footer-pdf': { purpose: 'Añadir encabezados y pies con variables', input: '1 archivo PDF', privacy: '100% en navegador' },
      'fill-pdf-form': { purpose: 'Completar formularios AcroForm', input: 'PDF con campos', privacy: '100% en navegador' },
      'compare-pdfs': { purpose: 'Comparar texto y píxeles entre 2 PDFs', input: '2 archivos PDF', privacy: '100% en navegador' },
      'repair-pdf': { purpose: 'Recuperar PDF con tabla XRef dañada', input: '1 PDF (qpdf-wasm)', privacy: '100% en navegador' },
      'markdown-to-pdf': { purpose: 'Convertir Texto/HTML/Markdown a PDF', input: 'Texto, MD o HTML', privacy: '100% en navegador' },
      'edit-pdf': { purpose: 'Añadir capas de texto, formas y dibujo', input: '1 archivo PDF', privacy: '100% en navegador' },
    },
    financialWorkflowsSubtitle: 'Flujos enfocados en extractos bancarios y documentación financiera.',
    bankingGuidesBannerTitle: 'Guía unificada de estados bancarios y privacidad',
    bankingGuidesBannerDesc:
      'Consulta recomendaciones claras para preparar extractos bancarios, ocultar números de cuenta y conservar la calidad al imprimir.',
    bankingGuidesBannerCta: 'Abrir guía bancaria',
  },
  privacyPolicy: {
    seoTitle: 'Política de Privacidad – Procesamiento Local sin Subidas | PDFQuick',
    seoDescription:
      'Conoce cómo PDFQuick protege tus archivos procesándolos en la memoria del navegador, cómo gestiona preferencias locales y el control de consentimiento.',
    seoH1: 'Política de Privacidad',
    badge: 'Arquitectura centrada en la privacidad',
    effectiveDate: 'Vigente desde: {date} · Explicación clara de privacidad y consentimiento',
    summaryHeading: 'Resumen de nuestros compromisos',
    summaryBody:
      'PDFQuick está diseñado para que manipules documentos confidenciales directamente en tu navegador sin enviar archivos a servidores remotos.',
    sections: [
      {
        heading: '1. Cero envío o almacenamiento de archivos PDF',
        paragraphs: [
          'Cuando abres un PDF o una imagen en cualquiera de nuestras herramientas, los bytes se leen en memoria mediante APIs locales del navegador (FileReader, ArrayBuffer y Web Workers).',
        ],
        bullets: [
          'No existe servidor de subida ni base de datos donde se guarden tus archivos.',
          'Al cerrar la pestaña o pulsar limpiar, las copias temporales en RAM se descartan automáticamente.',
        ],
      },
      {
        heading: '2. Preferencias guardadas solo en tu navegador',
        paragraphs: [
          'Utilizamos almacenamiento local únicamente para recordar el modo claro/oscuro, la preferencia opcional de descarga automática y tu estado de consentimiento cuando proceda.',
        ],
      },
      {
        heading: '3. Publicidad limitada exclusivamente a páginas informativas',
        paragraphs: [
          'Cuando la publicidad está habilitada, nunca se cargan scripts de anuncios ni CMP en las herramientas PDF ni en la página de verificación técnica (/verify).',
        ],
      },
      {
        heading: '4. Caché offline de la aplicación (PWA)',
        paragraphs: [
          'El Service Worker almacena en tu dispositivo únicamente los archivos estáticos de la aplicación (código, fuentes y datos OCR) para agilizar cargas y permitir el uso sin conexión.',
        ],
      },
      {
        heading: '5. Seguridad y precauciones en equipos compartidos',
        paragraphs: [
          'Ningún sitio web controla el sistema operativo o las extensiones instaladas por terceros en tu dispositivo. Si trabajas en un ordenador público, utiliza navegación privada y borra tus descargas al terminar.',
        ],
      },
    ],
    consentHeading: 'Preferencias de consentimiento (Consent Mode v2)',
    consentBody: 'Puedes revisar o modificar aquí tus ajustes locales de consentimiento en cualquier momento.',
    consentUpdatedPrefix: 'Estado actual:',
    consentAcceptBtn: 'Solo anuncios básicos (en contenido)',
    consentEssentialBtn: 'Rechazar todo (máxima privacidad)',
    contactHeading: 'Contacto sobre privacidad',
    contactBody: 'Si tienes dudas técnicas sobre este funcionamiento o quieres reportar un detalle, escríbenos a:',
    contactEmail: 'privacy@pdfquick.app',
  },
  privacyArchitecture: {
    seoTitle: 'Cómo protegemos tu privacidad: Arquitectura local | PDFQuick',
    seoDescription:
      'Explicación honesta y verificable de lo que PDFQuick ejecuta en tu navegador, cómo aísla posibles anuncios de las herramientas y qué datos nunca recolectamos.',
    seoH1: 'Cómo protegemos tu privacidad en PDFQuick',
    badge: 'Transparencia técnica · Sin promesas exageradas',
    heroSubtitle:
      'En lugar de eslóganes vacíos, aquí detallamos exactamente qué ocurre dentro de tu navegador, cómo se comportan los anuncios cuando están activos y por qué no podemos leer tus archivos.',
    heroDisclaimer:
      'Recuerda: aunque PDFQuick no envía tus documentos fuera del dispositivo, en ordenadores compartidos debes vigilar descargas locales y extensiones instaladas en el navegador.',
    pillarsHeading: 'Tres pilares verificables',
    pillars: [
      {
        badge: 'Pilar 1 · Ejecución en RAM',
        title: 'Motores PDF y WebAssembly en tu equipo',
        body: 'Bibliotecas como pdf-lib, PDF.js, qpdf-wasm y Tesseract.js se ejecutan en la memoria temporal y Web Workers del navegador. Ningún botón envía el documento a servidores propios ni de terceros.',
        note: 'Los resultados se exportan mediante URLs blob: locales en memoria.',
      },
      {
        badge: 'Pilar 2 · Aislamiento total',
        title: 'Separación estricta respecto a scripts publicitarios',
        body: 'Ninguna página de edición, firma, censura o comprobación (/verify) carga scripts de anuncios o medición externa.',
        note: 'Solo ciertas páginas informativas pueden mostrar anuncios tras consentimiento explícito cuando están activos.',
      },
      {
        badge: 'Pilar 3 · Sin cuentas ni bases de datos',
        title: 'Cero registro de archivos ni historial remoto',
        body: 'No requerimos correo electrónico ni contraseña, no almacenamos metadatos de tus documentos y no existe panel de administración con copias de usuarios.',
      },
    ],
    adsEnabledStatement:
      'La publicidad está habilitada únicamente en páginas informativas con consentimiento previo; las herramientas PDF y /verify siguen completamente aisladas.',
    adsDisabledStatement:
      'La publicidad está desactivada actualmente; cuando se habilite en el futuro aparecerá exclusivamente en páginas informativas y nunca dentro de las herramientas PDF ni en /verify.',
    notCollectedTitle: 'Lo que nunca recopilamos ni transmitimos',
    notCollectedItems: [
      'Contenido textual, imágenes o metadatos XMP de tus archivos PDF',
      'Nombres de archivo, contraseñas de desbloqueo ni firmas dibujadas',
      'Cuentas personales, correos electrónicos ni bases de datos de uso',
      'Copias ocultas o cachés en la nube tras cerrar la pestaña',
    ],
    verifyCtaTitle: 'Compruébalo tú mismo en tiempo real',
    verifyCtaBody:
      'Abre nuestra herramienta de verificación de red, suelta un PDF o activa el modo avión para observar 0 peticiones externas durante el procesamiento.',
    verifyCtaBtn: 'Abrir banco de verificación (/verify)',
    githubBtn: 'Ver repositorio en GitHub',
    faqsHeading: 'Preguntas frecuentes sobre esta arquitectura',
    faqs: [
      {
        question: '¿Cómo puedo asegurarme de que el sitio no sube mis PDFs en segundo plano?',
        answer:
          'Puedes abrir las herramientas para desarrolladores del navegador (F12 → Red/Network) o usar nuestra página /verify mientras ejecutas una prueba: verás cero transferencias externas al manipular el documento.',
      },
      {
        question: '¿Se cargan scripts de anuncios o cookies publicitarias mientras edito un PDF?',
        answer:
          'No. Todas las páginas de herramientas PDF bloquean por diseño la inyección de scripts publicitarios y de consentimiento comercial para mantener limpio el espacio de trabajo.',
      },
      {
        question: '¿Por qué dicen que ningún sitio web puede dar una garantía absoluta al 100%?',
        answer:
          'Porque nosotros garantizamos que la web no transmite tus archivos, pero no controlamos si en tu navegador tienes instaladas extensiones externas con permiso de lectura o si dejas copias en un ordenador público.',
      },
      {
        question: '¿Qué información mínima guarda PDFQuick en el navegador?',
        answer:
          'Solo preferencias de interfaz en localStorage como el tema oscuro/claro, la opción de descarga automática y tu elección de consentimiento; jamás nombres de documentos ni contenido.',
      },
      {
        question: '¿Funciona el procesamiento local si desconecto el Wi-Fi o los datos?',
        answer:
          'Sí. Gracias a los archivos guardados en la caché del Service Worker tras la primera carga, las operaciones principales y los motores WebAssembly continúan ejecutándose sin internet.',
      },
    ],
  },
  verifyPrivacy: {
    seoTitle: 'Verificar cero subidas en vivo – Inspector de red local | PDFQuick',
    seoDescription:
      'Comprueba en tiempo real desde tu navegador y Web Workers que PDFQuick procesa archivos PDF localmente sin enviar peticiones externas.',
    seoH1: 'Verificación en vivo: cero subidas al servidor',
    badge: 'Banco de comprobación en tiempo real',
    heroSubtitle:
      'Supervisa llamadas de red de la pestaña y de los Web Workers mientras procesamos un documento PDF localmente.',
    runAuditBtn: 'Ejecutar prueba local',
    resetBtn: 'Reiniciar contador',
    monitorTitle: 'Monitor de red en pestaña y Workers',
    monitorSubtitle: 'Intercepta fetch, XMLHttpRequest, sendBeacon y entradas PerformanceObserver.',
    counterLabel: 'Peticiones externas al procesar',
    engineLabel: 'Motor de ejecución',
    engineLocal: 'Web Worker local (solo RAM)',
    blockedLabel: 'Subidas de archivos',
    readyLabel: 'Monitor activo',
    dropTitle: 'Suelta un PDF real o usa un documento de prueba',
    dropSubtitle: 'También puedes activar el modo sin conexión o desconectar el Wi-Fi para verificarlo.',
    dropSampleBtn: 'Probar con PDF generado en RAM',
    dropOrChoose: 'o elige un archivo PDF de tu dispositivo',
    runningLabel: 'Ejecutando verificación en Web Worker...',
    resultSuccessTitle: 'Comprobación completada: 0 peticiones externas durante la operación',
    resultSuccessBody: 'El archivo se procesó completamente en la memoria de tu navegador.',
    resultWarningTitle: 'Se detectaron llamadas de red durante la ejecución',
    resultWarningBody: 'Revisa las filas capturadas abajo (p. ej. recursos externos o extensiones del navegador).',
    telemetryHeading: 'Registro de actividad observado en esta pestaña',
    telemetryEmpty: 'Aún no se ha registrado ninguna solicitud de red durante la prueba.',
    tableHeaders: {
      type: 'Origen',
      endpoint: 'URL o recurso',
      size: 'Tamaño',
      status: 'Estado',
    },
    devtoolsHeading: 'Cómo comprobarlo con las DevTools de tu navegador',
    devtoolsSteps: [
      {
        title: '1. Abre la pestaña Red (Network)',
        desc: 'Pulsa F12 (o Ctrl+Mayús+I) y selecciona Network / Red. Esta vista captura tanto la página principal como cualquier Web Worker.',
      },
      {
        title: '2. Limpia el historial y activa Sin conexión (opcional)',
        desc: 'Pulsa el botón de limpiar y, si deseas probar el modo offline tras haber cargado la página, marca «Offline» en el selector de red.',
      },
      {
        title: '3. Ejecuta cualquier herramienta PDF',
        desc: 'Verás que puedes unir, dividir o firmar archivos sin que aparezca ninguna petición POST ni subida hacia servidores remotos.',
      },
    ],
    archLinkLabel: 'Leer cómo protegemos tu privacidad',
    policyLinkLabel: 'Ver Política de Privacidad',
    faqsHeading: 'Preguntas frecuentes sobre la verificación',
    faqs: [
      {
        question: '¿Este comprobador vigila también los procesos internos dentro de los Web Workers?',
        answer:
          'Sí. Además de observar la pestaña principal, cada Web Worker lanzado por la aplicación envuelve sus llamadas de red y notifica en directo si se intenta realizar alguna conexión.',
      },
      {
        question: '¿Por qué no cuentan como subidas las direcciones blob: o data:?',
        answer:
          'Porque blob: y data: representan datos guardados en la memoria interna de tu navegador únicamente para mostrar vistas previas o descargar el archivo final en tu disco.',
      },
      {
        question: '¿Qué ocurre si aparece una petición causada por una extensión de Chrome o Edge?',
        answer:
          'Algunas extensiones inyectan peticiones por su cuenta. Recomendamos probar en una ventana de incógnito sin extensiones para obtener una lectura limpia de PDFQuick.',
      },
      {
        question: '¿Funciona este test si desconecto completamente el router o pongo modo avión?',
        answer:
          'Sí, siempre que los archivos principales de la PWA ya estén almacenados en caché tras visitar la página.',
      },
      {
        question: '¿El documento que suelto aquí para probar se guarda en algún lado?',
        answer:
          'No. Solo se lee en memoria, se añade un sello de verificación local y se descarta en cuanto cierras o recargas la página.',
      },
    ],
  },
  landingConverters: {
    'jpg-to-pdf': {
      helperText:
        'Suelta fotos JPG o JPEG desde tu cámara o escáner. Reordena las miniaturas, elige A4, US Letter o tamaño original y genera tu PDF en el navegador.',
      sampleLabel: 'Cargar 2 fotos JPG de ejemplo',
    },
    'png-to-pdf': {
      helperText:
        'Añade capturas PNG nítidas o gráficos con fondo transparente. Las transparencias se integran sobre papel blanco limpio antes de exportar el PDF.',
      sampleLabel: 'Cargar 2 capturas PNG de ejemplo',
    },
    'image-to-pdf': {
      helperText:
        'Convierte cualquier imagen JPG, PNG o WebP (documento de identidad, recibo o pizarra) en un PDF limpio tamaño A4, US Letter o exacto.',
      sampleLabel: 'Cargar imágenes JPG + PNG de ejemplo',
    },
    'pdf-to-jpg': {
      helperText:
        'Formato JPG preseleccionado para archivos ligeros. Suelta uno o varios PDFs, elige escala (1.5×–3.0×) y descarga fotos sueltas o un ZIP.',
      sampleLabel: 'Cargar 2 PDFs de ejemplo para JPG',
    },
    'pdf-to-png': {
      helperText:
        'PNG sin pérdida y alta resolución (2.0×) preseleccionados para conservar nitidez en textos, planos y tablas financieras.',
      sampleLabel: 'Cargar 2 PDFs de ejemplo para PNG',
    },
  },
  toolPages: {
    'merge-pdf': buildToolEs({
      seoH1: 'Unir PDF gratis online — Combina varios archivos en tu navegador',
      directAnswerHeading: '¿Cómo unir varios archivos PDF sin subirlos a un servidor?',
      directAnswer:
        'Añade dos o más archivos PDF en Unir PDF de PDFQuick, organiza su orden arrastrando o usando las flechas y pulsa «Unir archivos PDF ahora». El navegador copia todas las páginas localmente mediante pdf-lib conservando textos, enlaces y dimensiones A4 o US Letter.',
      steps: [
        'Selecciona o suelta tus PDFs',
        'Elige dos o más documentos PDF no cifrados; se cargan en la RAM de tu dispositivo al instante.',
        'Ordena y verifica rangos de página',
        'Revisa la miniatura de portada, ordena A–Z o mueve archivos viendo el rango final asignado a cada uno.',
        'Une y descarga en segundos',
        'Haz clic en unir para compilar el PDF único dentro de un Web Worker y guárdalo directamente en tu equipo.',
      ],
      useCases: [
        ['Global', 'Expedientes de contratos y facturas', 'Reúne contratos, anexos y facturas mensuales en un único PDF listo para enviar.'],
        ['US', 'Paquetes bancarios en tamaño Carta (Letter)', 'Agrupa extractos y comprobantes fiscales sin exponer información financiera en servidores.'],
        ['UK', 'Documentación administrativa ISO A4', 'Combina justificantes de domicilio e identificaciones manteniendo márgenes uniformes.'],
        ['Canada', 'Dossiers de visados y becas', 'Organiza cartas de recomendación, traducciones y formularios en el orden exigido.'],
      ],
      inputs: '2 o más documentos PDF sin cifrar (PDF 1.3 a 2.0).',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Combinar múltiples PDFs conservando el texto vectorial, marcadores y fuentes integradas',
        'Reordenar archivos con vista previa de portada, orden alfabético A–Z o botón de invertir',
        'Conservar tamaños mixtos (páginas verticales, horizontales, A4 o Carta) dentro del mismo documento',
      ],
      limitations: [
        'Los PDFs protegidos con contraseña deben desbloquearse primero en Desbloquear PDF',
        'La capacidad simultánea depende de la memoria RAM libre en el equipo o móvil',
        'Combina archivos completos en secuencia; para quitar páginas concretas usa Extraer o Eliminar páginas',
      ],
      techIntro: 'PDFQuick fusiona documentos copiando estructuras nativas de páginas directamente en memoria:',
      techDetails: [
        ['Copia de flujos sin pérdida', 'pdf-lib copia páginas y gráficos vectoriales tal cual están sin recomprimir ni degradar la nitidez.'],
        ['Cálculo en Web Worker', 'El ensamblaje corre en segundo plano para evitar congelar la pantalla en lotes extensos.'],
        ['Conservación de fuentes Unicode', 'Respeta tablas de fuentes incrustadas para que sigas seleccionando y buscando texto en cualquier idioma.'],
      ],
      troubleshooting: [
        ['Un archivo pide contraseña al añadirlo', 'Ábrelo primero con nuestra herramienta local Desbloquear PDF y vuelve a añadir la copia descifrada.'],
        ['Algunas páginas resultan más anchas que otras', 'Cada PDF conserva su tamaño original; activa «Ajustar al tamaño» al imprimir o recorta bordes antes si deseas uniformidad.'],
        ['Falla el proceso con más de 300 MB en móvil', 'Procesa por grupos de 50–70 MB en móviles para respetar la memoria del navegador.'],
      ],
      faqs: [
        ['¿Pierdo calidad o nitidez al unir dos PDFs aquí?', 'No. Las páginas se copian de forma estructural sin convertir textos en imágenes, por lo que mantienen la resolución original exacta.'],
        ['¿Puedo cambiar el orden después de seleccionar los archivos?', 'Sí. Tienes flechas para subir/bajar cada documento, botones de orden alfabético A–Z e invertir la secuencia al instante.'],
        ['¿Puedo combinar un PDF en tamaño A4 con otro en US Letter?', 'Sí, ambos tamaños conviven perfectamente dentro del archivo unido manteniendo la geometría original de cada página.'],
        ['¿Hay un máximo de documentos que pueda unir gratis?', 'No imponemos límites de cuenta ni de cantidad al día; la única frontera técnica es la RAM del navegador (150–250 MB escritorio / 40–80 MB móvil).'],
        ['¿Mis contratos o nóminas quedan guardados en algún servidor?', 'Nunca. La lectura de los archivos y la creación del PDF combinado ocurren íntegramente dentro de tu navegador.'],
      ],
    }),
    'split-pdf': buildToolEs({
      seoH1: 'Dividir PDF gratis online — Extrae rangos o páginas sueltas en ZIP',
      directAnswerHeading: '¿Cómo dividir un PDF en varios archivos o extraer un rango?',
      directAnswer:
        'Carga tu archivo en Dividir PDF, elige entre extraer un rango concreto (por ejemplo 1-3, 5 o seleccionando miniaturas), dividir en bloques iguales de N páginas o guardar cada página en PDFs individuales dentro de un ZIP. Todo se ejecuta en la memoria local de tu navegador.',
      steps: [
        'Sube uno o varios documentos PDF',
        'Arrastra un PDF para selección visual por rangos o varios archivos para división por lotes a ZIP.',
        'Escoge el modo de división',
        'Marca miniaturas manualmente, escribe intervalos (1-4, 7) o define cuántas páginas debe tener cada bloque.',
        'Descarga el PDF o ZIP resultante',
        'El Web Worker separa las páginas al instante conservando la nitidez original y las entrega listas para guardar.',
      ],
      useCases: [
        ['Global', 'Separar anexos de contratos largos', 'Extrae solo las páginas firmadas o un capítulo específico sin compartir el documento completo.'],
        ['US', 'Dividir formularios fiscales por bloques', 'Separa paquetes escaneados de 2 en 2 hojas para archivar cada documento individualmente.'],
        ['UK', 'Preparar anexos A4 independientes', 'Convierte cada página de un dossier en un archivo PDF independiente dentro de un ZIP ordenado.'],
        ['Australia', 'Reducir adjuntos para portales web', 'Divide un expediente grande en entregas más ligeras que cumplan con el límite del portal receptor.'],
      ],
      inputs: 'Uno o más archivos PDF sin cifrar.',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Selección visual haciendo clic directamente en las miniaturas de cada página',
        'División por rangos flexibles, bloques iguales cada N páginas o una página por PDF',
        'Empaquetado automático en archivo ZIP organizado cuando se generan múltiples archivos',
      ],
      limitations: [
        'El modo de rango manual trabaja sobre un PDF a la vez (para varios archivos usa bloques o todo a ZIP)',
        'Requiere desbloquear previamente los PDFs protegidos por contraseña',
        'No altera el orden interno de páginas entre sí (para eso usa Reordenar páginas)',
      ],
      techIntro: 'El motor de división crea nuevos contenedores PDF copiando solo las páginas seleccionadas:',
      techDetails: [
        ['Transferencia selectiva de objetos', 'Copia únicamente las fuentes e imágenes referenciadas por las páginas elegidas, manteniendo archivos resultantes ligeros.'],
        ['Miniaturas interactivas PDF.js', 'Renderiza previsualizaciones ligeras en canvas para evitar errores de número de página.'],
        ['Compresión ZIP en memoria', 'JSZip agrupa los PDFs generados en un único archivo ZIP para evitar decenas de descargas simultáneas.'],
      ],
      troubleshooting: [
        ['El portal indica que el rango está fuera de límites', 'Comprueba el número total de páginas mostrado en la cabecera del archivo e introduce valores desde 1 hasta ese máximo.'],
        ['El navegador bloquea varias descargas seguidas', 'Al elegir bloques o separar cada página, PDFQuick descarga automáticamente un solo archivo ZIP en lugar de múltiples ventanas emergentes.'],
        ['La miniatura aparece girada antes de dividir', 'Si el escaneo está rotado, corrígelo primero o después en nuestra herramienta Rotar PDF.'],
      ],
      faqs: [
        ['¿Puedo elegir visualmente las páginas sin memorizar sus números?', 'Sí. Al cargar un PDF verás todas sus miniaturas numeradas para activarlas o desactivarlas con un clic o usar botones rápidos como Primera mitad / Impares.'],
        ['¿Qué diferencia hay entre dividir por bloques y extraer todas a ZIP?', 'Dividir por bloques agrupa, por ejemplo, cada 2 o 5 páginas en un PDF distinto; extraer todas genera un PDF independiente por cada página dentro del ZIP.'],
        ['¿Se degrada la calidad del texto al separar un PDF?', 'No. Al tratarse de una copia directa de páginas vectoriales, las fuentes y gráficos quedan idénticos al documento original.'],
        ['¿Puedo dividir varios PDFs al mismo tiempo?', 'Sí. Sube varios archivos en lote y elige el modo de bloques o separación total para recibir un ZIP estructurado por documento.'],
        ['¿Es seguro dividir escrituras o nóminas con esta herramienta?', 'Totalmente. Todo el proceso de lectura y partición se ejecuta exclusivamente en la memoria de tu navegador.'],
      ],
    }),
    'compress-pdf': buildToolEs({
      seoH1: 'Comprimir PDF gratis online — Reduce el tamaño sin perder legibilidad',
      directAnswerHeading: '¿Cómo reducir el peso de un archivo PDF localmente en el navegador?',
      directAnswer:
        'Suelta uno o varios documentos en Comprimir PDF, escoge entre optimización Sin pérdida, Equilibrada o Máxima compresión y pulsa el botón de comprimir. El proceso optimiza flujos internos e imágenes pesadas directamente en tu equipo mostrando el porcentaje exacto ahorrado.',
      steps: [
        'Carga uno o varios PDFs',
        'Selecciona un documento pesado o una cola por lotes dentro de los límites de RAM del dispositivo.',
        'Escoge el nivel de compresión',
        'Elige Sin pérdida para texto puro, Equilibrado para uso general o Máxima compresión para escaneos pesados.',
        'Compara y descarga el resultado',
        'Revisa el comparador de tamaño original frente al optimizado y descarga el archivo o lote en ZIP.',
      ],
      useCases: [
        ['Global', 'Adjuntos de correo electrónico', 'Reduce catálogos y presupuestos pesados para enviarlos por Gmail o Outlook sin errores de cuota.'],
        ['US', 'Portales gubernamentales y universitarios', 'Ajusta PDFs escaneados para cumplir límites estrictos de 2 MB o 5 MB en trámites oficiales.'],
        ['UK', 'Archivo digital de expedientes A4', 'Ahorra espacio de almacenamiento en documentos escaneados manteniendo cifras y sellos legibles.'],
        ['Canada', 'Compresión por lotes en navegador', 'Optimiza decenas de facturas en fila de una sola vez sin exponer datos contables en la nube.'],
      ],
      inputs: '1 o varios archivos PDF sin cifrar.',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Tres perfiles claros: Sin pérdida (estructura), Equilibrado y Máxima compresión',
        'Verificación automática: si el archivo ya era óptimo, avisa y devuelve el original sin inflarlo',
        'Procesamiento por lotes con barra de progreso, cancelación y descarga en ZIP',
      ],
      limitations: [
        'Los PDFs ya muy optimizados de texto puro pueden experimentar reducciones pequeñas o nulas',
        'Equilibrado y Máximo rasterizan páginas muy densas para bajar drásticamente el tamaño de fotos escaneadas',
        'No trabaja con PDFs bloqueados por contraseña hasta desbloquearlos localmente',
      ],
      techIntro: 'La compresión combina reempaquetado de objetos y ajuste controlado de resolución:',
      techDetails: [
        ['Reconstrucción sin pérdida', 'Elimina objetos sin referencia y reempaqueta corrientes flate respetando 100% los vectores originales.'],
        ['Reescalado de imágenes en escaneos', 'Los modos con pérdida ajustan el muestreo de páginas saturadas de píxeles manteniendo el contraste de lectura.'],
        ['Protección anti-inflado', 'Compara el tamaño final contra el original antes de mostrar la descarga para evitar resultados más pesados.'],
      ],
      troubleshooting: [
        ['El PDF comprimido casi no bajó de tamaño', 'Es habitual en archivos digitales que ya tienen poco peso o solo contienen texto; prueba el modo Equilibrado si hay imágenes grandes incrustadas.'],
        ['Necesito que el texto siga siendo seleccionable tras comprimir', 'Usa siempre el modo «Optimización sin pérdida» para conservar las capas de texto vectorial intactas.'],
        ['La memoria se llena en lotes enormes desde el teléfono', 'Comprime de 3 a 5 archivos grandes por turno para mantener fluida la pestaña móvil.'],
      ],
      faqs: [
        ['¿Qué diferencia hay entre Sin pérdida y Equilibrado?', 'Sin pérdida limpia la estructura del PDF manteniendo el texto seleccionable intacto; Equilibrado reduce agresivamente imágenes pesadas para lograr archivos mucho más ligeros.'],
        ['¿Qué pasa si mi PDF ya está lo más comprimido posible?', 'PDFQuick detecta cuando la compresión no logra ahorrar espacio y te lo indica claramente recomendando conservar tu archivo original.'],
        ['¿Puedo comprimir varios documentos a la vez?', 'Sí. Añade varios PDFs en la lista y procésalos en secuencia segura descargando al final un único archivo ZIP.'],
        ['¿Puedo volver a hacer buscable un PDF muy comprimido?', 'Sí; si comprimiste un escaneo con modo Equilibrado o Máximo, siempre puedes pasar el resultado por nuestra herramienta local OCR PDF.'],
        ['¿Mis documentos salen de mi equipo al comprimirse?', 'No. Todo el cálculo ocurre en la memoria de tu navegador sin enviar archivos a ningún servidor.'],
      ],
    }),
    'images-to-pdf': buildToolEs({
      seoH1: 'Convertir imágenes a PDF gratis — JPG, PNG y WebP directo en tu navegador',
      directAnswerHeading: '¿Cómo convertir varias imágenes en un archivo PDF ordenado?',
      directAnswer:
        'Arrastra tus fotos JPG, PNG o WebP a Imágenes a PDF, ordénalas según desees que aparezcan, selecciona A4, US Letter o tamaño exacto de imagen con el margen preferido y pulsa «Convertir imágenes a PDF». Todo se ensambla en la RAM local sin subir tus fotos.',
      steps: [
        'Suelta fotos JPG, PNG o WebP',
        'Añade desde una captura hasta decenas de imágenes validando su firma binaria dentro del navegador.',
        'Configura papel, orientación y márgenes',
        'Elige Carta EE. UU., ISO A4 o Ajuste exacto a imagen, además de rotación automática o manual.',
        'Genera y descarga tu PDF',
        'Nombra tu archivo y descárgalo al instante sin marcas de agua ni pérdida innecesaria.',
      ],
      useCases: [
        ['Global', 'Justificantes y gastos de viaje', 'Agrupa fotos de recibos hechas con el teléfono en un único PDF limpio para contabilidad.'],
        ['US', 'Envíos oficiales en Carta EE. UU.', 'Encaja fotos de identificación o comprobantes en hojas estándar de 8.5 × 11 pulgadas.'],
        ['UK', 'Apuntes de pizarra y documentos A4', 'Enmarca capturas de clase o documentos escaneados en formato ISO A4 listo para imprimir.'],
        ['Australia', 'Álbumes de inspección sin recortes', 'Usa Ajuste exacto a imagen sin margen para presentar fotografías a pantalla completa.'],
      ],
      inputs: 'Imágenes JPG, JPEG, PNG y WebP (1 o múltiples archivos).',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Incrustar flujos JPEG compatibles sin recomprimir dos veces la fotografía original',
        'Aplanar transparencias PNG y decodificar imágenes WebP modernas sobre papel blanco limpio',
        'Personalizar nombre del PDF, tamaño de hoja, orientación automática y grosor del margen',
      ],
      limitations: [
        'No convierte texto manuscrito de fotos en texto editable (pásalo después por OCR PDF)',
        'Fotos HEIC de iPhone deben guardarse como JPG o PNG antes de añadirlas',
        'El límite total de imágenes por lote depende de la memoria disponible en el dispositivo',
      ],
      techIntro: 'El conversor combina codificación directa con ajuste proporcional a coordenadas PDF:',
      techDetails: [
        ['Inyección DCT directa en JPG', 'Los JPEG RGB estándar pasan directamente al PDF sin recodificación con pérdida adicional.'],
        ['Soporte WebP y transparencia PNG', 'Normaliza canales alfa sobre papel blanco y traduce WebP a flujos compatibles con todo visor PDF.'],
        ['Corrección EXIF automática', 'Respeta la orientación original de la cámara antes de calcular la escala dentro del margen elegido.'],
      ],
      troubleshooting: [
        ['El archivo .heic del iPhone es rechazado', 'En Ajustes de cámara o al compartir en iOS elige «Más compatible / JPEG» antes de arrastrarlo aquí.'],
        ['Aparecen bandas blancas arriba y abajo', 'Cambia Tamaño de página a «Ajustar a imagen» y Márgenes a «Sin margen» si no necesitas imprimir en A4 o Carta.'],
        ['El PDF resulta demasiado pesado para un correo', 'Después de crearlo, pásalo rápidamente por Comprimir PDF en modo Equilibrado.'],
      ],
      faqs: [
        ['¿Se reduce la calidad de mis fotos al pasarlas a PDF?', 'No para JPEG RGB estándar; el flujo comprimido original se incrusta directamente conservando la definición de la cámara.'],
        ['¿Admite imágenes WebP descargadas de internet?', 'Sí. Aunque los lectores PDF no soportan WebP directo, PDFQuick las decodifica en memoria local para crear un PDF compatible con cualquier visor.'],
        ['¿Cómo evito los fondos negros en logotipos PNG transparentes?', 'La herramienta compone automáticamente cualquier área transparente sobre una base blanca limpia antes de guardar el PDF.'],
        ['¿Qué margen me conviene si voy a imprimir el archivo?', 'Usa «Pequeño (0.25 pulg.)» o «Grande (0.50 pulg.)» con A4 o Carta EE. UU. para que la impresora no recorte los bordes de la foto.'],
        ['¿Las fotos de mis documentos personales se suben a la nube?', 'Nunca. Las miniaturas y el archivo PDF final se generan exclusivamente en la memoria de tu dispositivo.'],
      ],
    }),
    'pdf-to-images': buildToolEs({
      seoH1: 'PDF a Imágenes gratis online — Exporta páginas a PNG o JPG en el navegador',
      directAnswerHeading: '¿Cómo convertir páginas de un PDF a imágenes PNG o JPG sin subir el archivo?',
      directAnswer:
        'Carga uno o más archivos PDF en PDF a Imágenes, elige formato PNG sin pérdida o JPG ligero junto con la escala (1.5×, 2.0× o 3.0×) y descarga imágenes individuales o todas empaquetadas en un archivo ZIP directamente desde tu navegador.',
      steps: [
        'Suelta tu PDF o cola por lotes',
        'Añade documentos no cifrados de cualquier longitud dentro de la capacidad de memoria del equipo.',
        'Selecciona PNG o JPG y resolución',
        'Elige PNG para textos o tablas nítidas, JPG para menor peso, y define si exportas todo o un rango.',
        'Descarga páginas sueltas o un ZIP completo',
        'Obtén vistas previas al instante o guarda todas las imágenes ordenadas en un solo clic.',
      ],
      useCases: [
        ['Global', 'Diapositivas y miniaturas para web', 'Extrae portadas o gráficos concretos de un informe como imágenes listas para presentaciones o blogs.'],
        ['US', 'Formularios que exigen fotos JPG/PNG', 'Convierte permisos o certificados PDF a imagen cuando una web no admite adjuntos PDF.'],
        ['UK', 'Revisión gráfica de alta resolución', 'Genera capturas PNG 3.0× para revisar detalles finos en planos arquitectónicos o maquetas.'],
        ['Canada', 'Exportación masiva por carpetas ZIP', 'Convierte varios manuales PDF en fila y obtén carpetas numeradas organizadas en un ZIP.'],
      ],
      inputs: 'Uno o varios PDFs sin cifrar.',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Elegir entre PNG sin pérdida (máxima nitidez de texto) o JPG (90% calidad, peso reducido)',
        'Tres niveles de escala: 1.5× (~110 DPI), 2.0× (~150 DPI) y 3.0× (~220 DPI)',
        'Extraer solo páginas específicas (ej. «1, 4-6») o procesar lotes completos a ZIP',
      ],
      limitations: [
        'Renderiza cada página completa como imagen; no extrae recursos sueltos sin renderizar',
        'Las exportaciones PNG de alta escala pesan bastante más que el PDF original vectorial',
        'En documentos muy largos desde móvil conviene dividir por rangos de 15–20 páginas',
      ],
      techIntro: 'El motor PDF.js pinta cada página en un lienzo canvas aislado antes de liberar memoria:',
      techDetails: [
        ['Renderizado en Web Worker', 'Decodifica vectores y fuentes de manera local manteniendo fluida la interfaz durante el proceso.'],
        ['Limpieza inmediata de lienzo', 'Cada página libera su buffer de píxeles tras generar la imagen para mantener estable el consumo de RAM.'],
        ['Nombres numerados secuenciales', 'Nombra automáticamente como page-01, page-02 para conservar el orden correcto en cualquier galería.'],
      ],
      troubleshooting: [
        ['Los números pequeños se ven algo borrosos en JPG', 'Cambia el formato a PNG o sube la escala a 2.0× / 3.0× para bordes perfectamente nítidos.'],
        ['El móvil se ralentiza en un libro de 120 páginas a 3.0×', 'Cambia «Páginas a exportar» a «Rango específico» e indica bloques de 15 páginas por vez.'],
        ['El navegador bloquea múltiples descargas sueltas', 'Usa el botón superior «Descargar todo en ZIP» para recibir todas las imágenes juntas sin avisos repetidos.'],
      ],
      faqs: [
        ['¿Cuándo conviene elegir PNG y cuándo JPG?', 'Usa PNG para texto denso, hojas de cálculo, diagramas y planos porque no tiene pérdida; elige JPG para diapositivas o escaneos donde busques menor tamaño.'],
        ['¿Qué resolución ofrece la escala 3.0×?', 'Aproximadamente 220 DPI sobre páginas estándar, suficiente para textos legales pequeños y gráficos detallados.'],
        ['¿Puedo convertir únicamente la portada del PDF a imagen?', 'Sí. Selecciona «Rango específico» y escribe «1» para exportar solo la primera página al instante.'],
        ['¿Por qué las imágenes PNG pesan más que el propio PDF?', 'El PDF guarda tipografías como instrucciones matemáticas ligeras, mientras que una imagen PNG guarda cada píxel completo de la página.'],
        ['¿Mis documentos salen de mi equipo al convertirse en imagen?', 'No. Todo el renderizado ocurre en la memoria y Web Workers de tu propio navegador sin conexión con servidores externos.'],
      ],
    }),
    'jpg-to-pdf': buildToolEs({
      seoH1: 'Convertir JPG a PDF gratis — Une fotos JPEG en PDF sin subidas',
      directAnswerHeading: '¿Cómo convertir fotos JPG o JPEG en un PDF multipágina localmente?',
      directAnswer:
        'Añade tus imágenes .jpg o .jpeg en JPG a PDF, ajusta el orden con las flechas, selecciona Carta EE. UU., ISO A4 o Ajuste exacto a imagen y pulsa «Convertir imágenes a PDF». Los flujos JPEG estándar se incrustan directamente en memoria local sin subir fotografías.',
      steps: [
        'Agrega tus archivos JPG o JPEG',
        'Selecciona fotos de cámara o recibos escaneados; la herramienta verifica el encabezado JPEG en tu equipo.',
        'Ordena páginas y define el formato',
        'Acomoda las miniaturas y escoge papel A4, US Letter o tamaño original con el margen deseado.',
        'Descarga tu PDF combinado',
        'Guarda el documento final al instante compatible con portales oficiales y lectores PDF.',
      ],
      useCases: [
        ['US', 'Recibos de gastos en US Letter', 'Agrupa tickets fotografiados en hojas estándar de 8.5 × 11 pulgadas para reembolsos laborales.'],
        ['UK', 'Justificantes para alquiler (A4)', 'Reúne facturas y verificaciones en formato A4 limpio antes de enviarlas por correo.'],
        ['Canada', 'Álbumes cronológicos de inspección', 'Coloca fotos de peritaje página tras página en un solo archivo organizado.'],
        ['Australia', 'Archivo anual de comprobantes térmicos', 'Digitaliza recibos de papel térmico antes de que se borren en un único PDF de respaldo.'],
      ],
      inputs: '1 o más imágenes .jpg o .jpeg verificadas por cabecera SOI (0xFF 0xD8 0xFF).',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Unir tantas fotos JPG como permita el límite 4× de memoria RAM en un único PDF',
        'Incrustar flujos JPEG RGB estándar directamente sin doble compresión con pérdida',
        'Ajustar automáticamente páginas verticales y horizontales según la orientación de la foto',
      ],
      limitations: [
        'Acepta únicamente formato JPG/JPEG en esta ruta (usa PNG a PDF o Imágenes a PDF para PNG/WebP)',
        'Genera páginas basadas en imagen (puedes pasarlas luego por OCR PDF para buscar texto)',
        'Las fotos HEIC nativas de iOS deben convertirse primero a JPG antes de arrastrarlas',
      ],
      techIntro: 'El motor respeta la compresión DCT de las cámaras digitales dentro del estándar PDF:',
      techDetails: [
        ['Paso directo DCT', 'Incrusta JPEG compatibles como XObject /DCTDecode para conservar la nitidez original de cada disparo.'],
        ['Lectura de etiquetas EXIF', 'Respeta el giro guardado por el móvil al encuadrar cada fotografía dentro de la hoja.'],
        ['Márgenes blancos simétricos', 'Centra la fotografía sin recortar bordes importantes ni deformar proporciones.'],
      ],
      troubleshooting: [
        ['La foto HEIC del teléfono no se acepta', 'Exporta o comparte la imagen como JPG desde la galería antes de añadirla aquí.'],
        ['Márgenes blancos grandes en fotos panorámicas', 'Escoge «Ajustar a imagen (Tamaño real)» y «Sin margen» para que cada hoja calce exactamente con la foto.'],
        ['El archivo final supera el límite del portal', 'Muchas fotos de móvil superan los 12 MP; optimiza el PDF resultante luego con Comprimir PDF.'],
      ],
      faqs: [
        ['¿Esta herramienta vuelve a comprimir mis fotos JPG dos veces?', 'No para archivos JPEG RGB estándar: incrustamos directamente la secuencia JPEG original en el contenedor PDF para conservar todo el detalle.'],
        ['¿Por qué esta página concreta rechaza archivos PNG o HEIC?', 'Validamos estrictamente el encabezado JPG aquí para evitar confusiones tempranas; si tienes PNG o mezclas de formatos, usa PNG a PDF o Imágenes a PDF.'],
        ['¿Cómo quito los bordes blancos alrededor de una fotografía?', 'En Opciones de página selecciona «Ajustar a imagen» como tamaño y «Sin margen» para lograr un PDF sin marcos blancos.'],
        ['¿Puedo hacer que el texto de mis recibos JPG sea buscable luego?', 'Sí. Una vez descargado el PDF, ábrelo en nuestra herramienta OCR PDF para añadir una capa de texto seleccionable sin conexión.'],
        ['¿Se envían mis fotografías privadas a internet al generar el PDF?', 'No. Tanto las miniaturas como el ensamblaje binario ocurren íntegramente dentro de la memoria de tu navegador.'],
      ],
    }),
    'png-to-pdf': buildToolEs({
      seoH1: 'Convertir PNG a PDF gratis — Capturas nítidas sin bordes borrosos',
      directAnswerHeading: '¿Cómo pasar capturas PNG o gráficos con transparencia a un PDF definido?',
      directAnswer:
        'Suelta uno o varios archivos .png en PNG a PDF, elige Ajuste exacto para pantallas anchas o A4/Carta para imprimir, y pulsa «Convertir imágenes a PDF». Los píxeles sin pérdida y canales alfa se integran limpiamente sobre papel blanco dentro del navegador.',
      steps: [
        'Carga tus archivos PNG',
        'Suelta capturas de pantalla, gráficos CAD o firmas transparentes verificadas localmente.',
        'Selecciona formato de hoja y orientación',
        'Mantén la orientación automática o escoge Carta/A4 según vayas a leer en pantalla o imprimir.',
        'Genera un PDF nítido sin artefactos',
        'Obtén texto pequeño y líneas finas completamente limpios sin borrosidad JPEG.',
      ],
      useCases: [
        ['Global', 'Capturas de software y reportes', 'Reúne pantallas de alta densidad en un dosier PDF donde cada letra pequeña se lee con claridad.'],
        ['US', 'Comprobantes web en Carta EE. UU.', 'Guarda capturas de paneles contables o recibos online sobre papel Carta limpio.'],
        ['UK', 'Planos técnicos y diagramas lineales', 'Conserva el grosor exacto de líneas y cotas exportadas desde software técnico en hojas A4.'],
        ['Canada', 'Material docente y gráficos transparentes', 'Aplana diagramas con transparencia sobre fondo blanco estable en cualquier visor PDF.'],
      ],
      inputs: '1 o más archivos .png verificados por firma binaria PNG.',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Conservar bordes definidos en tipografías pequeñas, códigos QR y gráficas exportadas como PNG',
        'Componer zonas transparentes suavemente sobre blanco para evitar recuadros negros en visores clásicos',
        'Mezclar capturas verticales de móvil y horizontales de escritorio en el mismo documento',
      ],
      limitations: [
        'Admite solo PNG en esta página (usa JPG a PDF o Imágenes a PDF para fotos JPEG/WebP)',
        'Al no tener compresión con pérdida, fotografías densas en PNG generan PDFs más pesados que JPG',
        'En PNG animados (APNG) solo se incluye el primer fotograma estático',
      ],
      techIntro: 'Las capturas PNG requieren un trato distinto a las fotos de cámara por su transparencia y compresión:',
      techDetails: [
        ['Incrustación sin degradación JPEG', 'Evita convertir capturas con texto a JPEG, impidiendo halos borrosos alrededor de letras pequeñas.'],
        ['Composición de canal Alfa', 'Pre-compone los bordes semitransparentes sobre papel blanco sólido para garantizar contraste uniforme.'],
        ['Escalado preciso HiDPI / Retina', 'Convierte capturas de alta resolución a puntos PDF estándar conservando nitidez al hacer zoom.'],
      ],
      troubleshooting: [
        ['Una firma PNG transparente se veía negra en otros programas', 'Al procesarse aquí sobre lienzo blanco limpio, se eliminan las máscaras alfa problemáticas.'],
        ['La captura panorámica sale muy pequeña en A4 vertical', 'Deja la orientación en Automática o elige Ajuste a imagen para aprovechar el ancho completo.'],
        ['Un lote de 25 capturas pesa demasiado', 'Tras generar el PDF, comprímelo ligeramente con Comprimir PDF (modo Equilibrado).'],
      ],
      faqs: [
        ['¿Por qué elegir PNG en vez de JPG para capturas de pantalla?', 'Porque PNG es un formato sin pérdida: las letras pequeñas de interfaces, hojas de cálculo y gráficos quedan nítidos sin el ruido borroso que añade JPG.'],
        ['¿Cómo trata esta herramienta los fondos transparentes de un PNG?', 'Combina las zonas transparentes o semitransparentes sobre un fondo blanco uniforme para evitar bloques oscuros al abrir el PDF.'],
        ['¿Puedo incluir capturas alargadas de móvil y anchas de portátil juntas?', 'Sí. Dejando la orientación en Automática, cada página se adapta sola al formato vertical u horizontal de cada captura.'],
        ['¿Por qué el PDF hecho con PNG pesa más que con JPG?', 'Porque PNG conserva cada píxel exacto sin descarte de color; si buscas archivo liviano después puedes pasarlo por Comprimir PDF.'],
        ['¿Mis capturas privadas de trabajo se envían a internet?', 'No. Todo el procesamiento del color, la transparencia y la creación del PDF permanecen en la RAM de tu pestaña.'],
      ],
    }),
    'image-to-pdf': buildToolEs({
      seoH1: 'Convertir imagen a PDF gratis — Transforma cualquier foto JPG, PNG o WebP',
      directAnswerHeading: '¿Cómo convertir rápidamente una sola foto o imagen WebP en PDF?',
      directAnswer:
        'Abre Imagen a PDF de PDFQuick, selecciona tu foto JPG, PNG o WebP (o varias imágenes), elige un marco estándar A4, US Letter o Ajuste exacto y pulsa «Convertir imágenes a PDF». Todo se arma en memoria local sin subir documentos personales.',
      steps: [
        'Selecciona tu imagen JPG, PNG o WebP',
        'Perfecto para una fotografía de documento de identidad, pasaporte o imagen WebP bajada de internet.',
        'Escoge marco A4, Carta o sin bordes',
        'Elige formato de papel tradicional para imprimir o ajuste exacto para lectura digital limpia.',
        'Personaliza el nombre y descarga',
        'Obtén un archivo .pdf universal válido para cualquier plataforma oficial sin marcas de agua.',
      ],
      useCases: [
        ['Global', 'Documentos de identidad y firmas', 'Muchos trámites rechazan WebP o fotos sueltas y exigen PDF; convierte cualquier foto en segundos.'],
        ['US', 'Facturas WebP en Carta EE. UU.', 'Transforma gráficos guardados desde navegador en WebP a un PDF estándar listo para enviar.'],
        ['UK', 'Pizarras y notas manuscritas (A4)', 'Enmarca apuntes fotografiados en hojas A4 ordenadas con márgenes cómodos de lectura.'],
        ['Australia', 'Certificados y permisos sellados', 'Protege sellos cercanos al borde usando Ajuste exacto o márgenes pequeños de impresión.'],
      ],
      inputs: 'Imágenes JPG, JPEG, PNG y WebP (1 o varias en orden).',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Decodificar imágenes WebP modernas junto con JPG y PNG convencionales en un solo flujo',
        'Enmarcar una sola imagen en papel A4 o US Letter con márgenes seleccionables',
        'Permitir cambiar el nombre del archivo PDF antes de iniciar la conversión local',
      ],
      limitations: [
        'No recorta ni endereza automáticamente perspectiva inclinada de fotos de cámara',
        'El contenido permanece como imagen hasta que utilices OCR PDF si necesitas texto buscable',
        'Formatos RAW de cámara o HEIC requieren exportarse antes a JPG, PNG o WebP',
      ],
      techIntro: 'Puente limpio entre formatos gráficos web modernos y el estándar PDF 1.7:',
      techDetails: [
        ['Decodificación nativa WebP', 'Renderiza imágenes WebP en lienzo local antes de escribir flujos compatibles con todo visor PDF.'],
        ['Geometría exacta en puntos PDF', 'Calcula centrados milimétricos en hojas A4 (595×842 pt) y US Letter (612×792 pt).'],
        ['Lectura no destructiva', 'Inspecciona únicamente porciones binarias en memoria sin alterar jamás tu fotografía original.'],
      ],
      troubleshooting: [
        ['Un portal rechaza una imagen .webp moderna', 'Pásala por Imagen a PDF: generamos un PDF clásico aceptado por cualquier portal bancario o estatal.'],
        ['El sello del documento queda muy pegado al borde', 'Mantén márgenes en «Pequeño (0.25 pulg.)» si piensas imprimir el archivo resultante.'],
        ['La imagen aparece girada tras guardar', 'Abre el PDF resultante en nuestra herramienta Rotar PDF para corregirlo al instante en 90°.'],
      ],
      faqs: [
        ['¿Qué diferencia hay entre Imagen a PDF e Imágenes a PDF?', 'Comparten el mismo motor privado para JPG, PNG y WebP; esta página está pensada para convertir rápido una fotografía o gráfico WebP en un documento PDF (también admite varias).'],
        ['¿Puedo convertir un archivo .webp en PDF sin perder compatibilidad?', 'Sí. Dado que los lectores PDF tradicionales no abren WebP directamente, PDFQuick lo traduce en tu navegador a un flujo estándar universal.'],
        ['¿Me conviene elegir A4, US Letter o Ajuste a imagen?', 'Elige A4 o US Letter si alguien va a imprimir el archivo en papel; usa Ajuste a imagen para lectura en pantalla sin bandas blancas.'],
        ['¿Puedo ponerle nombre propio al PDF antes de descargarlo?', 'Sí. Tienes el campo «Nombre de salida» justo encima del botón de conversión para guardarlo con el nombre exacto que necesites.'],
        ['¿Es seguro convertir aquí fotos del documento de identidad o pasaporte?', 'Sí. Ni la foto ni el PDF salen de tu teléfono o PC: todo transcurre de forma temporal en la RAM del navegador.'],
      ],
    }),
    'pdf-to-jpg': buildToolEs({
      seoH1: 'PDF a JPG gratis online — Guarda páginas PDF como fotos JPEG ligeras',
      directAnswerHeading: '¿Cómo pasar páginas de un PDF a imágenes JPG ligeras localmente?',
      directAnswer:
        'En PDFQuick PDF a JPG (preconfigurado para salida JPEG compacta), arrastra tus PDFs sin contraseña, selecciona escala 1.5×, 2.0× o 3.0× y todas las páginas o un rango concreto. Un Web Worker renderiza cada hoja en imágenes JPG listas sueltas o en un único ZIP.',
      steps: [
        'Selecciona uno o más archivos PDF',
        'Añade documentos no cifrados desde tu dispositivo para exportarlos de forma individual o en lote.',
        'Confirma formato JPG y nivel de detalle',
        'La salida JPEG viene preseleccionada; elige 1.5× para compartir rápido o 2.0×–3.0× para letras pequeñas.',
        'Descarga cada JPG o el paquete ZIP',
        'Guarda imágenes concretas desde la vista previa o descarga todas juntas en un solo clic.',
      ],
      useCases: [
        ['Global', 'Portadas y recursos para presentaciones', 'Convierte páginas clave de un informe en JPG ligeros listos para diapositivas o gestores web.'],
        ['US', 'Portales que solo aceptan adjuntos JPG', 'Pasa permisos o formularios PDF a imágenes JPEG estándar en pocos segundos.'],
        ['UK', 'Adjuntos rápidos desde conexión móvil', 'Genera capturas 1.5× con cerca de un tercio del peso de un PNG para enviar rápidamente por correo.'],
        ['Canada', 'Conversión ordenada de lotes a ZIP', 'Procesa varios PDFs seguidos obteniendo carpetas numeradas dentro de un único archivo ZIP.'],
      ],
      inputs: 'Uno o varios archivos .pdf sin protección de apertura.',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Salida preseleccionada en JPEG al 90% que equilibra peso ligero y lectura clara',
        'Descargar fotos .jpg individuales desde la rejilla o todo empaquetado en un archivo ZIP',
        'Exportar rangos parciales como «1, 4-6» sin renderizar páginas innecesarias',
      ],
      limitations: [
        'Renderiza cada hoja como imagen completa; no extrae fotos incrustadas sin márgenes',
        'JPG aplica compresión con pérdida (usa PDF a PNG si necesitas bordes tipográficos ultra limpios)',
        'Los PDFs cifrados deben abrirse antes en Desbloquear PDF',
      ],
      techIntro: 'Cada página PDF se dibuja sobre fondo opaco blanco antes de codificarse como JPEG:',
      techDetails: [
        ['Fondo blanco garantizado', 'Como JPG no admite transparencia, se rellena primero papel blanco (#FFFFFF) para evitar textos ilegibles.'],
        ['Control por escala de DPI', '1.5× (~110 DPI) optimiza tamaño; 2.0× (~150 DPI) y 3.0× (~220 DPI) refuerzan textos menudos.'],
        ['Liberación de canvas página a página', 'Reinicia la memoria de cada lienzo tras exportar para procesar archivos extensos sin bloqueos.'],
      ],
      troubleshooting: [
        ['Las cifras pequeñas se ven ligeramente difusas', 'Sube la escala a 2.0× o 3.0×, o cambia a PDF a PNG si son tablas financieras muy densas.'],
        ['El móvil se queda corto al exportar 150 páginas a 3.0×', 'Limita la exportación usando «Rango específico» por tandas de 20 páginas cada una.'],
        ['Chrome pregunta permiso por cada archivo descargado', 'Usa el botón «Descargar todo en ZIP» situado arriba de las miniaturas para bajar todo en un archivo.'],
      ],
      faqs: [
        ['¿Qué escala y calidad JPEG conviene elegir aquí?', 'Codificamos JPEG al 90% por defecto. Usa 1.5× para compartir ligero por mensajería o web, y sube a 2.0×–3.0× cuando la página tenga letra pequeña.'],
        ['¿Puedo sacar solo la primera página del PDF como imagen JPG?', 'Sí. Cambia a «Rango específico», escribe «1» y obtendrás al instante únicamente la portada en JPG.'],
        ['¿Por qué el fondo de los JPG siempre sale blanco?', 'El formato JPEG no soporta fondo transparente, así que pintamos un papel blanco limpio bajo la página para mantener intacto el contraste del texto.'],
        ['¿En qué se diferencia frente a convertir PDF a PNG?', 'JPG genera archivos mucho más livianos ideales para enviar o presentar; PNG evita cualquier compresión con pérdida y es mejor para tablas o planos técnicos.'],
        ['¿Se envía mi archivo confidencial a un servidor externo para renderizarse?', 'No. El renderizado corre por completo dentro de un Web Worker aislado y la RAM de tu navegador.'],
      ],
    }),
    'pdf-to-png': buildToolEs({
      seoH1: 'PDF a PNG gratis online — Imágenes sin pérdida y alta resolución',
      directAnswerHeading: '¿Cómo exportar páginas PDF a imágenes PNG nítidas sin perder detalle?',
      directAnswer:
        'En PDFQuick PDF a PNG (configurado con PNG sin pérdida y escala 2.0× ~150 DPI), arrastra tus PDFs sin contraseña, sube a 3.0× (~220 DPI) si hay letra minúscula o elige un rango de páginas y descarga archivos .png limpios o en ZIP dentro de tu navegador.',
      steps: [
        'Carga uno o varios documentos PDF',
        'Suelta contratos, planos técnicos, hojas de cálculo o apuntes directamente en la ventana.',
        'Ajusta escala DPI (1.5× a 3.0×)',
        'PNG sin pérdida y alta calidad 2.0× arrancan activos; sube a 3.0× para notas legales o cotas pequeñas.',
        'Guarda imágenes sueltas o en ZIP',
        'Descarga directamente las hojas renderizadas sin borrosidad de compresión JPEG.',
      ],
      useCases: [
        ['Global', 'Planos CAD y diagramas vectoriales', 'Conserva trazos finos y etiquetas técnicas limpias sin halos alrededor de las líneas.'],
        ['US', 'Tablas contables y cifras compactas', 'Extrae estados financieros en PNG para que cada dígito y decimal se distinga sin distorsión.'],
        ['UK', 'Revisión editorial y pruebas gráficas', 'Exporta muestras en 3.0× para revisar acabados tipográficos y colores de impresión.'],
        ['Australia', 'Documentación técnica y wikis', 'Obtén imágenes limpias listas para pantallas de alta resolución o documentación interna.'],
      ],
      inputs: 'Uno o varios archivos .pdf sin contraseña de apertura.',
      ramLimit: RAM_NOTE_ES,
      privacy: PRIVACY_NOTE_ES,
      canDo: [
        'Formato PNG sin pérdida y escala 2.0× preconfigurados para máxima claridad tipográfica',
        'Opción 3.0× ultra nítida (~220 DPI) con suavizado de fuentes vectoriales',
        'Selección por rango de páginas y generación de archivo ZIP con Deflate en memoria',
      ],
      limitations: [
        'Los archivos PNG pesan bastante más en KB/MB que JPG, especialmente en escaneos fotográficos',
        'Exporta sobre base blanca sólida en lugar de fondo transparente para preservar contraste',
        'En teléfonos con poca RAM conviene procesar archivos largos por tramos de páginas a 3.0×',
      ],
      techIntro: 'El renderizado sin pérdida mantiene exactas las fronteras de color generadas por trazos PDF:',
      techDetails: [
        ['Cero artefactos de bloque', 'Evita el submuestreo cromático de JPEG que difumina texto rojo, azul o líneas delgadas.'],
        ['Hinting tipográfico local', 'PDF.js rasteriza fuentes incrustadas con ajuste subpíxel antes de empaquetar cada PNG.'],
        ['Ciclo controlado por página', 'Cada página se convierte a Blob y libera su canvas al instante para mantener estable el navegador.'],
      ],
      troubleshooting: [
        ['El ZIP de imágenes PNG ocupa mucho espacio', 'El formato PNG guarda píxeles sin pérdida; cambia a PDF a JPG o baja la escala a 1.5× si necesitas menos peso.'],
        ['La escala 3.0× va lenta en un informe de 60 hojas desde el móvil', 'Cambia a «Rango específico» (ej. 1-15) o usa 2.0× Alta calidad para no exigir tanta RAM.'],
        ['Esperaba PNG con fondo transparente', 'Las páginas se pintan sobre hoja blanca para evitar que títulos blancos o claros desaparezcan en fondos oscuros.'],
      ],
      faqs: [
        ['¿Por qué el texto se ve más nítido en PNG que en JPG?', 'Porque PNG no usa compresión con pérdida ni divide la imagen en bloques de 8×8 píxeles, manteniendo perfectamente definidos los bordes de cada letra.'],
        ['¿Cuál es la resolución máxima disponible en PDF a PNG?', 'Puedes elegir entre 1.5× (~110 DPI), 2.0× por defecto (~150 DPI) y 3.0× Ultra nítido (~220 DPI en páginas estándar).'],
        ['¿Por qué un PNG suele pesar más que el archivo PDF original?', 'Un PDF describe letras y gráficos como fórmulas ligeras, mientras que una imagen PNG guarda la cuadrícula completa de píxeles sin perder información.'],
        ['¿Cómo exporto solo dos gráficos sueltos de un informe de 40 páginas?', 'Cambia la opción a «Rango específico», escribe los números separados por coma (por ejemplo «8, 22») y solo se generarán esas dos imágenes.'],
        ['¿Mis contratos o planos se envían a algún servidor al convertirse en PNG?', 'No. Todo el renderizado ocurre dentro de un Web Worker local en tu dispositivo sin subir archivo alguno.'],
      ],
    }),
  },
};
