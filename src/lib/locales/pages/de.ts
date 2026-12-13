// NEEDS_NATIVE_REVIEW
import type { LocalizedPageBundle, LocalizedToolPageContent } from './types';
import { SITE_COUNTS } from '../../siteCounts';

interface ToolSeedDe {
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

function buildToolDe(s: ToolSeedDe): LocalizedToolPageContent {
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

const RAM_NOTE_DE =
  'Einheitlicher 4×-Speicherschutz: bis 150–250 MB am Desktop (600–1000 MB RAM) und 40–80 MB mobil (160–320 MB RAM).';
const PRIVACY_NOTE_DE =
  'Kein Upload: Sämtliche Verarbeitungsschritte laufen im Browser-RAM und lokalen Web Workern.';

export const dePages: LocalizedPageBundle = {
  home: {
    specsBadge: 'Technik & Datenschutz im Klartext',
    specsTitle: 'Transparente lokale Ausführung — direkt auf Ihrem Gerät',
    specsSubtitle: 'Alle Werkzeuge laufen vollständig in Ihrem Browser, mit klaren Speichergrenzen und ohne Upload-Server.',
    specRamTitle: 'Nur im Browser-RAM',
    specRamDesc: 'Dateien werden über die lokale File-API eingelesen und beim Schließen des Tabs wieder freigegeben.',
    specEngineTitle: 'Web Worker & WebAssembly',
    specEngineDesc: 'pdf-lib, PDF.js, qpdf-wasm und Tesseract.js arbeiten isoliert auf Ihrem Gerät ohne Server-Warteschlange.',
    specFilesTitle: 'Geräteabhängige Schutzgrenzen',
    specFilesDesc: 'Die 4×-RAM-Prüfung (150–250 MB Desktop / 40–80 MB mobil) verhindert Abstürze bei großen PDFs.',
    specOfflineTitle: 'Offline einsatzbereit',
    specOfflineDesc: 'Nach dem ersten Aufruf speichert die PWA Kerndateien und OCR-Module lokal für die Nutzung ohne Netz.',
    aeoBadge: 'Kurzüberblick',
    aeoHeading: 'Wie bearbeitet PDFQuick Dokumente, ohne Dateien hochzuladen?',
    aeoDirectAnswer:
      'PDFQuick lädt PDFs oder Bilder direkt in den Arbeitsspeicher Ihres Browsers und führt alle Schritte per JavaScript, Web Worker und WebAssembly auf Ihrem eigenen Gerät aus. Den fertigen Download erhalten Sie lokal über eine blob:-URL.',
    aeoWorkflowTitle: 'Drei einfache Schritte',
    aeoWorkflowDesc: 'Werkzeug wählen, Dateien ablegen und das Ergebnis sofort ohne Wartezeit speichern.',
    aeoOutputTitle: 'Internationale Papierformate',
    aeoOutputDesc: 'Volle Unterstützung für DIN A4, US Letter, Legal sowie eingebettete Schriften.',
    bankingOverviewDesc:
      'Ordnen Sie Kontoauszüge lokal, schwärzen Sie sensible Zeilen durch Rasterung in Bilder inklusive XMP-Bereinigung und erzeugen Sie druckreife Finanzvorlagen.',
    whyCards: [
      {
        title: 'Verlässlicher Schutz für sensible Unterlagen',
        desc: 'Kontoauszüge, Steuerbelege, Verträge und Ausweiskopien verlassen zu keinem Zeitpunkt Ihr Gerät.',
      },
      {
        title: 'Sofortiges Ergebnis ohne Upload-Wartezeit',
        desc: 'Kein Übertragen großer Scans an Cloud-Server — Vorschau und Export starten unmittelbar im Browser.',
      },
      {
        title: 'Ohne Konto und ohne Wasserzeichen',
        desc: 'Alle Werkzeuge lassen sich frei nutzen — ohne Registrierung und ohne Werbestempel im Ergebnis-PDF.',
      },
    ],
    regionalStandardsTitle: 'Kompatibel mit gängigen Papierstandards',
    regionalStandards: [
      {
        badge: 'DACH & EU',
        title: 'ISO / DIN A4 (210 × 297 mm)',
        desc: 'Das europäische Standardmaß für Verträge, Behördenformulare, Rechnungen und Bewerbungen.',
      },
      {
        badge: 'USA',
        title: 'US Letter (8,5 × 11 Zoll)',
        desc: 'Nordamerikanisches Standardformat für Steuerunterlagen, Banken und behördliche Anträge.',
      },
      {
        badge: 'Notariat',
        title: 'Legal (8,5 × 14 Zoll)',
        desc: 'Behält überlange Seiten beim Zusammenfügen, Nummerieren und Beschriften unverändert bei.',
      },
      {
        badge: 'Mehrsprachig',
        title: 'Eingebettete Schriften',
        desc: 'Saubere Darstellung von Umlauten, arabischem RTL-Text und Sonderzeichen im Browser wie im PDF.',
      },
    ],
    limitsDesktopTitle: 'Desktop-PCs & Notebooks',
    limitsDesktopLines: [
      'Empfohlenes Sitzungslimit: 150 MB bis 250 MB je nach verfügbarem Arbeitsspeicher.',
      'Der 4×-Speicherschutz prüft vorab, ob genügend Puffer im Browser vorhanden ist.',
      'Unterstützt sequenzielle Stapelverarbeitung mit jederzeit möglichem Abbruch.',
    ],
    limitsMobileTitle: 'Smartphones & Tablets',
    limitsMobileLines: [
      'Angepasstes Mobil-Limit: 40 MB bis 80 MB für stabile Browser-Tabs.',
      'Sehr umfangreiche PDFs am besten vorab in kleinere Seitenbereiche aufteilen.',
      'Funktioniert nach dem ersten Laden über die PWA auch komplett offline.',
    ],
    schemaName: 'PDFQuick — PDF-Werkzeuge direkt im Browser',
    schemaDescription:
      'Datenschutzfreundliche Suite zum Zusammenfügen, Teilen, Komprimieren, Signieren, Schwärzen und Konvertieren von PDFs lokal im Browser.',
    schemaFeatures: [
      'PDFs zusammenfügen, teilen, Seiten extrahieren, drehen und sortieren',
      'Komprimieren, Ränder zuschneiden sowie Seitenzahlen & Kopfzeilen einfügen',
      'Konvertierung zwischen JPG, PNG, WebP, Markdown und PDF',
      'Lokales OCR, Signatur, AES-256-Schutz und Reparatur per qpdf-wasm',
    ],
    faqs: [
      {
        question: 'Werden meine PDF-Dokumente tatsächlich nicht auf einen Server hochgeladen?',
        answer:
          'Ja. Sämtliche Verarbeitungsschritte laufen per JavaScript und WebAssembly im flüchtigen Arbeitsspeicher Ihres Browsers. Auf unserer Seite /verify oder bei getrenntem WLAN lässt sich das direkt überprüfen.',
      },
      {
        question: 'Sind die Werkzeuge dauerhaft kostenlos und frei von Wasserzeichen?',
        answer: `Ja. Alle ${SITE_COUNTS.totalTools} Funktionen von PDFQuick stehen ohne Anmeldung bereit und fügen Ihren fertigen PDFs keinerlei Logos oder Werbehinweise hinzu.`,
      },
      {
        question: 'Eignet sich PDFQuick für Kontoauszüge oder Ausweisdokumente?',
        answer:
          'Neben der lokalen Verarbeitung ohne Upload bietet der Bereich Banking & Finanzen eine sichere Schwärzungsfunktion, die betroffene Seiten in flache Bilder umwandelt und XMP-Metadaten entfernt.',
      },
      {
        question: 'Funktioniert die App auch unterwegs ohne Internetverbindung?',
        answer:
          'Ja. Nach dem ersten Aufruf speichert der Service Worker der Web-App (PWA) alle benötigten Skripte und OCR-Daten lokal, sodass Sie im Flugzeug oder ohne Netz weiterarbeiten können.',
      },
      {
        question: 'Wie groß dürfen meine Dateien sein, damit der Browser stabil bleibt?',
        answer:
          'Unser automatischer RAM-Schutz erlaubt typischerweise bis zu 150–250 MB am Desktop und 40–80 MB auf Mobilgeräten. Größere Dokumente teilen Sie am besten zunächst abschnittsweise auf.',
      },
    ],
  },
  allTools: {
    pageTitle: `Alle PDF-Tools (${SITE_COUNTS.totalTools} lokale Werkzeuge) | PDFQuick`,
    pageDescription: `Alle ${SITE_COUNTS.coreTools} PDF-Basiswerkzeuge und ${SITE_COUNTS.financialWorkflows} Finanz-Workflows von PDFQuick direkt im Browser ohne Upload nutzen.`,
    seoH1: `Alle PDF-Werkzeuge — ${SITE_COUNTS.totalTools} Funktionen im Browser`,
    badge: 'Komplettübersicht · Ohne Upload',
    heroTitle: `${SITE_COUNTS.totalTools} spezialisierte PDF-Tools direkt im Browser`,
    heroSubtitle: 'Dokumente ordnen, verkleinern, konvertieren, signieren und schützen — lokal auf Ihrem Gerät.',
    aeoTitle: 'Schnellorientierung im Katalog',
    aeoSubtitle: 'Welches Werkzeug für Ihre Aufgabe am besten passt.',
    aeoCards: [
      {
        title: 'Strukturelle Bearbeitung mit scharfem Text',
        body: 'Zusammenfügen, Teilen, Extrahieren, Drehen, Zuschneiden und Nummerieren kopieren echte PDF-Objekte und erhalten Markierbarkeit.',
      },
      {
        title: 'Konverter & Datenschutzfunktionen im Worker',
        body: 'Bild-/Markdown-Konvertierung, OCR-Texterkennung, XRef-Reparatur und sicheres Schwärzen laufen sauber getrennt im Web Worker.',
      },
    ],
    convertersHeading: 'Spezialisierte Bild- & Formatkonverter',
    convertersSubtitle: 'Direkte Einstiegsseiten für JPG, PNG, WebP sowie den Export einzelner Seiten als Bild.',
    openConverterBtn: 'Konverter öffnen',
    matrixTitle: 'Kurzvergleich aller Werkzeuge',
    matrixSubtitle: 'Überblick über unterstützte Eingaben, Offline-Verfügbarkeit und lokale Verarbeitung.',
    matrixHeaders: {
      tool: 'Werkzeug',
      purpose: 'Hauptfunktion',
      input: 'Eingabeformat',
      privacy: 'Verarbeitung',
      offline: 'Offline',
    },
    matrixOfflineYes: 'Ja (PWA)',
    matrixRows: {
      'merge-pdf': { purpose: 'Mehrere PDFs geordnet vereinen', input: '2+ PDF-Dateien', privacy: '100% im Browser' },
      'split-pdf': { purpose: 'Nach Seitenbereich oder Block teilen', input: '1 PDF oder Stapel', privacy: '100% im Browser' },
      'extract-pdf-pages': { purpose: 'Einzelne Seiten als PDF/ZIP sichern', input: '1 PDF-Datei', privacy: '100% im Browser' },
      'crop-pdf': { purpose: 'Ränder zuschneiden mit Vektortext', input: '1 PDF-Datei', privacy: '100% im Browser' },
      'header-footer-pdf': { purpose: 'Dynamische Kopf- & Fußzeilen', input: '1 PDF-Datei', privacy: '100% im Browser' },
      'fill-pdf-form': { purpose: 'AcroForm-Felder lokal ausfüllen', input: 'Formular-PDF', privacy: '100% im Browser' },
      'compare-pdfs': { purpose: 'Text- & Pixelvergleich zweier PDFs', input: '2 PDF-Dateien', privacy: '100% im Browser' },
      'repair-pdf': { purpose: 'Defekte XRef-Tabellen reparieren', input: '1 PDF (qpdf-wasm)', privacy: '100% im Browser' },
      'markdown-to-pdf': { purpose: 'Text/HTML/Markdown als PDF', input: 'Text, MD, HTML', privacy: '100% im Browser' },
      'edit-pdf': { purpose: 'Ebenen für Text, Formen & Zeichnung', input: '1 PDF-Datei', privacy: '100% im Browser' },
    },
    financialWorkflowsSubtitle: 'Spezialisierte Abläufe für Kontoauszüge und Finanzunterlagen.',
    bankingGuidesBannerTitle: 'Leitfaden für Kontoauszüge & sicheres Schwärzen',
    bankingGuidesBannerDesc:
      'Erfahren Sie, wie Sie Bankdokumente übersichtlich zusammenstellen, Kontodaten bildbasiert schwärzen und sauber drucken.',
    bankingGuidesBannerCta: 'Bank-Leitfaden öffnen',
  },
  privacyPolicy: {
    seoTitle: 'Datenschutzerklärung – Lokale Verarbeitung im Browser | PDFQuick',
    seoDescription:
      'Transparente Erklärung, wie PDFQuick Dokumente im Arbeitsspeicher Ihres Browsers verarbeitet, Einstellungen speichert und Einwilligungen handhabt.',
    seoH1: 'Datenschutzerklärung',
    badge: 'Datenschutz durch Architektur',
    effectiveDate: 'Stand: {date} · Klare Angaben zu lokaler Ausführung & Einwilligung',
    summaryHeading: 'Unsere wichtigsten Grundsätze im Überblick',
    summaryBody:
      'PDFQuick verarbeitet vertrauliche Dokumente direkt in Ihrem Browser, ohne Dateien auf fremde Server hochzuladen oder dort zu speichern.',
    sections: [
      {
        heading: '1. Kein Upload und keine Speicherung von PDF-Dateien',
        paragraphs: [
          'Beim Öffnen einer PDF- oder Bilddatei liest Ihr Browser die Daten ausschließlich über lokale Schnittstellen (FileReader, ArrayBuffer und Web Worker) in den flüchtigen Arbeitsspeicher.',
        ],
        bullets: [
          'Es gibt weder einen Upload-Endpunkt noch eine Datenbank für Benutzerdokumente.',
          'Beim Schließen des Browser-Tabs oder Leeren der Liste werden die Daten aus dem RAM freigegeben.',
        ],
      },
      {
        heading: '2. Lokale Einstellungen im Browser',
        paragraphs: [
          'Im localStorage werden ausschließlich Komforteinstellungen wie Hell-/Dunkelmodus, optionaler automatischer Download sowie gegebenenfalls Ihre Einwilligungsentscheidung abgelegt.',
        ],
      },
      {
        heading: '3. Anzeigen strikt auf Informationsseiten begrenzt',
        paragraphs: [
          'Selbst wenn Werbung im Projekt aktiviert ist, blockieren sämtliche PDF-Arbeitsbereiche sowie /verify konsequent das Laden von Werbe- oder CMP-Skripten.',
        ],
      },
      {
        heading: '4. Offline-Cache der Web-App (PWA)',
        paragraphs: [
          'Der Service Worker speichert ausschließlich statische App-Bestandteile (Skripte, Schriften und OCR-Sprachdaten) lokal zwischen, damit Werkzeuge schneller laden und offline nutzbar bleiben.',
        ],
      },
      {
        heading: '5. Hinweise für geteilte Computer',
        paragraphs: [
          'Keine Webseite kontrolliert lokal installierte Browser-Erweiterungen oder den Download-Ordner Ihres Betriebssystems. Nutzen Sie auf öffentlichen PCs ein privates Fenster und löschen Sie heruntergeladene Dateien anschließend.',
        ],
      },
    ],
    consentHeading: 'Einwilligungs-Einstellungen (Consent Mode v2)',
    consentBody: 'Hier können Sie Ihre lokalen Einwilligungssignale jederzeit prüfen oder anpassen.',
    consentUpdatedPrefix: 'Aktueller Status:',
    consentAcceptBtn: 'Nur nicht-personalisierte Anzeigen (Infoseiten)',
    consentEssentialBtn: 'Alles ablehnen (minimaler Modus)',
    contactHeading: 'Kontakt zum Datenschutz',
    contactBody: 'Bei technischen Fragen oder Hinweisen erreichen Sie uns unter:',
    contactEmail: 'privacy@pdfquick.app',
  },
  privacyArchitecture: {
    seoTitle: 'Wie wir Ihre Privatsphäre schützen: Lokale Architektur | PDFQuick',
    seoDescription:
      'Ehrliche technische Aufschlüsselung: Was lokal im Browser läuft, wie Anzeigen von Werkzeugen getrennt bleiben und welche Daten nicht erhoben werden.',
    seoH1: 'Wie wir Ihre Privatsphäre bei PDFQuick schützen',
    badge: 'Ehrliche Technik · Keine leeren Werbeversprechen',
    heroSubtitle:
      'Statt pauschaler Schlagworte erklären wir Ihnen hier offen, was auf Ihrem Gerät ausgeführt wird, wie wir mögliche Anzeigen isolieren und warum kein Server Ihre PDFs kennt.',
    heroDisclaimer:
      'Transparenz-Hinweis: PDFQuick sendet keine Dokumente über das Netz; für installierte Browser-Add-ons oder Downloads auf gemeinsam genutzten Rechnern bleiben jedoch Ihre lokalen Geräteeinstellungen maßgeblich.',
    pillarsHeading: 'Drei nachprüfbare Grundpfeiler',
    pillars: [
      {
        badge: 'Pfeiler 1 · RAM-Ausführung',
        title: 'PDF- & WebAssembly-Engines auf Ihrem Gerät',
        body: 'Bibliotheken wie pdf-lib, PDF.js, qpdf-wasm und Tesseract.js laufen im lokalen Speicher und Web Workern. Keine Schaltfläche sendet ein Dokument an Server.',
        note: 'Fertige Dateien werden ausschließlich über lokale blob:-URLs gespeichert.',
      },
      {
        badge: 'Pfeiler 2 · Strikte Trennung',
        title: 'Keine Werbeskripte in Arbeitsbereichen',
        body: 'Jede PDF-Bearbeitungsseite und /verify unterdrücken zuverlässig sämtliche Anzeigen- oder CMP-Skripte.',
        note: 'Falls aktiviert, erscheinen Anzeigen nur auf redaktionellen Informationsseiten nach Zustimmung.',
      },
      {
        badge: 'Pfeiler 3 · Ohne Konten',
        title: 'Keine Benutzerdatenbank und kein Dateiverlauf',
        body: 'Es existieren weder Login-Pflicht noch Admin-Bereich oder serverseitige Kopien Ihrer Unterlagen.',
      },
    ],
    adsEnabledStatement:
      'Werbung ist derzeit ausschließlich auf Informationsseiten nach Einwilligung aktiv; alle PDF-Werkzeuge und /verify bleiben vollständig abgeschottet.',
    adsDisabledStatement:
      'Werbung ist derzeit deaktiviert; bei einer späteren Aktivierung erscheint sie ausschließlich auf Informationsseiten und niemals in PDF-Werkzeugen oder unter /verify.',
    notCollectedTitle: 'Was wir niemals erheben oder übertragen',
    notCollectedItems: [
      'Textinhalte, Bilder, Unterschriften oder XMP-Metadaten aus Ihren PDFs',
      'Dateinamen oder Passwörter zum lokalen Entsperren von Dokumenten',
      'Benutzerkonten, E-Mail-Adressen oder serverseitige Aktivitätslisten',
      'Versteckte Kopien nach dem Schließen des Browser-Tabs',
    ],
    verifyCtaTitle: 'Live im Browser selbst überprüfen',
    verifyCtaBody:
      'Öffnen Sie unsere Prüfseite, legen Sie ein Testdokument ab oder schalten Sie das WLAN aus, um 0 ausgehende Anfragen während der Verarbeitung zu beobachten.',
    verifyCtaBtn: 'Live-Prüfung öffnen (/verify)',
    githubBtn: 'Repository auf GitHub ansehen',
    faqsHeading: 'Häufige Fragen zur Datenschutz-Architektur',
    faqs: [
      {
        question: 'Wie kann ich selbst prüfen, dass im Hintergrund nichts hochgeladen wird?',
        answer:
          'Öffnen Sie mit F12 den Netzwerk-Tab (Network) Ihres Browsers oder nutzen Sie direkt unsere Seite /verify: Während ein PDF bearbeitet wird, werden dort null externe Anfragen registriert.',
      },
      {
        question: 'Werden beim Arbeiten in einem PDF-Tool Werbe- oder Tracking-Skripte geladen?',
        answer:
          'Nein. Alle PDF-Werkzeugseiten und die Verifizierungsseite verhindern technisch das Nachladen von Anzeigen- und CMP-Skripten.',
      },
      {
        question: 'Warum verzichten Sie auf absolute Aussagen wie „100 % unknackbar“?',
        answer:
          'Ehrliche Dokumentation benennt auch die Grenzen außerhalb unseres Einflusses — etwa installierte Browser-Erweiterungen Dritter oder heruntergeladene Dateien auf einem fremden PC.',
      },
      {
        question: 'Welche kleinen Einstellungen verbleiben im localStorage?',
        answer:
          'Lediglich Ihre gewählte Oberfläche (hell/dunkel), die Option für automatische Downloads und ggf. Ihre Einwilligungsauswahl — niemals Dateinamen oder Dokumentinhalte.',
      },
      {
        question: 'Funktioniert alles auch komplett offline ohne Netzwerk?',
        answer:
          'Ja. Da der Service Worker nach dem ersten Besuch Skripte, Schriften und WebAssembly-Module lokal puffert, laufen die Tools auch ohne aktive Internetverbindung.',
      },
    ],
  },
  verifyPrivacy: {
    seoTitle: 'Zero-Upload live prüfen – Netzwerk-Monitor im Browser | PDFQuick',
    seoDescription:
      'Überprüfen Sie direkt im Tab und in den Web Workern, dass PDFQuick PDF-Dateien ohne externe Netzwerkverbindungen lokal verarbeitet.',
    seoH1: 'Live-Prüfung: Null Server-Uploads',
    badge: 'Echtzeit-Netzwerk-Monitor',
    heroSubtitle:
      'Überwachen Sie sämtliche Netzwerkaufrufe des Browser-Tabs und aller Web Worker während einer realen PDF-Verarbeitung im RAM.',
    runAuditBtn: 'Lokalen Test starten',
    resetBtn: 'Zähler zurücksetzen',
    monitorTitle: 'Tab- & Web-Worker-Netzwerkmonitor',
    monitorSubtitle: 'Prüft fetch, XMLHttpRequest, sendBeacon sowie PerformanceObserver-Einträge.',
    counterLabel: 'Externe Anfragen beim Verarbeiten',
    engineLabel: 'Ausführungsort',
    engineLocal: 'Lokaler Web Worker (nur RAM)',
    blockedLabel: 'Datei-Uploads',
    readyLabel: 'Monitor aktiv',
    dropTitle: 'Eigenes PDF ablegen oder Testdatei aus dem RAM prüfen',
    dropSubtitle: 'Alternativ können Sie auch den Flugmodus oder Offline-Modus aktivieren.',
    dropSampleBtn: 'Mit Test-PDF im RAM prüfen',
    dropOrChoose: 'oder eine PDF-Datei vom Gerät wählen',
    runningLabel: 'Prüfung läuft im Web Worker...',
    resultSuccessTitle: 'Prüfung bestanden: 0 externe Anfragen während der Verarbeitung',
    resultSuccessBody: 'Die gesamte Verarbeitung fand ausschließlich im Arbeitsspeicher Ihres Browsers statt.',
    resultWarningTitle: 'Während des Laufs wurden Netzwerkaufrufe erfasst',
    resultWarningBody: 'Prüfen Sie die Liste unten (auch Browser-Erweiterungen können Aufrufe auslösen).',
    telemetryHeading: 'Beobachtetes Aktivitätsprotokoll dieses Tabs',
    telemetryEmpty: 'Während des Tests wurden keine ausgehenden Netzwerkanfragen protokolliert.',
    tableHeaders: {
      type: 'Quelle',
      endpoint: 'URL / Ziel',
      size: 'Größe',
      status: 'Status',
    },
    devtoolsHeading: 'Unabhängige Kontrolle über die Browser-DevTools',
    devtoolsSteps: [
      {
        title: '1. Netzwerk-Panel öffnen',
        desc: 'Drücken Sie F12 (oder Strg+Umschalt+I) und wechseln Sie zu Network; dort erscheinen Anfragen der Seite sowie aller Web Worker.',
      },
      {
        title: '2. Liste leeren & optional Offline wählen',
        desc: 'Leeren Sie bisherige Einträge und schalten Sie nach dem Seitenaufbau auf Wunsch auf „Offline“ um.',
      },
      {
        title: '3. Beliebiges PDF-Tool ausführen',
        desc: 'Fügen Sie PDFs zusammen, teilen oder signieren Sie sie — im Protokoll taucht kein POST-Upload nach außen auf.',
      },
    ],
    archLinkLabel: 'Mehr zur Datenschutz-Architektur',
    policyLinkLabel: 'Datenschutzerklärung lesen',
    faqsHeading: 'Häufige Fragen zur Live-Überprüfung',
    faqs: [
      {
        question: 'Erfasst dieser Monitor auch Anfragen innerhalb von Web Workern?',
        answer:
          'Ja. Neben dem Hauptfenster überwachen unsere Web Worker ihre eigenen Netzwerkschnittstellen und melden jeden Versuch direkt an diese Anzeige.',
      },
      {
        question: 'Warum zählen blob:- und data:-Adressen nicht als Upload?',
        answer:
          'blob:- und data:-URLs existieren rein lokal im Arbeitsspeicher Ihres Browsers, um Vorschauen darzustellen oder fertige Dateien abzuspeichern.',
      },
      {
        question: 'Was bedeutet ein Eintrag, der von einem Browser-Add-on stammt?',
        answer:
          'Manche Erweiterungen senden im Hintergrund eigene Anfragen. Ein Test im privaten Inkognito-Fenster ohne Add-ons liefert ein völlig unverfälschtes Bild.',
      },
      {
        question: 'Funktioniert der Test auch bei komplett ausgeschaltetem WLAN?',
        answer:
          'Ja. Sobald die statischen App-Dateien und WebAssembly-Module durch einen vorherigen Besuch im Cache liegen, läuft der Test auch völlig offline.',
      },
      {
        question: 'Bleibt die Testdatei irgendwo gespeichert?',
        answer:
          'Nein. Sie erhält nur im Arbeitsspeicher einen lokalen Prüfvermerk und verschwindet, sobald Sie die Ansicht zurücksetzen oder schließen.',
      },
    ],
  },
  landingConverters: {
    'jpg-to-pdf': {
      helperText:
        'Legen Sie JPG- oder JPEG-Fotos von Kamera oder Scanner hier ab. Ordnen Sie die Reihenfolge, wählen Sie A4, US Letter oder Originalgröße und exportieren Sie offline.',
      sampleLabel: '2 Beispiel-JPG-Fotos laden',
    },
    'png-to-pdf': {
      helperText:
        'Wählen Sie scharfe PNG-Screenshots oder transparente Grafiken. Transparenzen werden sauber auf weißes Papier gelegt, bevor das PDF entsteht.',
      sampleLabel: '2 Beispiel-PNG-Screenshots laden',
    },
    'image-to-pdf': {
      helperText:
        'Verwandeln Sie ein einzelnes JPG-, PNG- oder WebP-Bild (Ausweis, Beleg, Tafelbild) oder eine Bildserie in ein sauberes PDF im gewünschten Format.',
      sampleLabel: 'Beispielbilder (JPG + PNG) laden',
    },
    'pdf-to-jpg': {
      helperText:
        'JPG ist für kompakte Dateigrößen vorausgewählt. Laden Sie ein oder mehrere PDFs, wählen Sie 1.5×–3.0× und speichern Sie Bilder einzeln oder als ZIP.',
      sampleLabel: '2 Beispiel-PDFs für JPG laden',
    },
    'pdf-to-png': {
      helperText:
        'Verlustfreies PNG und hohe Qualität (2.0×) sind voreingestellt, damit kleine Schriften, CAD-Linien und Tabellen gestochen scharf bleiben.',
      sampleLabel: '2 Beispiel-PDFs für PNG laden',
    },
  },
  toolPages: {
    'merge-pdf': buildToolDe({
      seoH1: 'PDF zusammenfügen kostenlos — Mehrere Dateien lokal im Browser vereinen',
      directAnswerHeading: 'Wie fügt man mehrere PDFs zusammen, ohne sie hochzuladen?',
      directAnswer:
        'Fügen Sie zwei oder mehr PDFs in PDFQuick „PDF zusammenfügen“ hinzu, ordnen Sie die Reihenfolge per Drag-and-Drop oder Pfeiltasten und klicken Sie auf „PDFs jetzt zusammenfügen“. pdf-lib kopiert alle Seiten direkt im Arbeitsspeicher unter Beibehaltung von Texten, Links und A4/Letter-Maßen.',
      steps: [
        'PDF-Dateien auswählen oder ablegen',
        'Fügen Sie mindestens zwei unverschlüsselte PDFs hinzu — sie bleiben direkt in Ihrem Geräte-RAM.',
        'Reihenfolge & Seitenumfang prüfen',
        'Prüfen Sie das Titelbild jeder Datei, sortieren Sie A–Z oder kehren Sie die Reihenfolge um.',
        'Zusammenfügen und sofort laden',
        'Der lokale Web Worker erstellt Ihr Gesamtdokument in Sekunden ohne Qualitätsverlust.',
      ],
      useCases: [
        ['Global', 'Verträge, Anhänge & Belege bündeln', 'Fassen Sie Verträge, Anhänge und Rechnungen vor dem Versand in einem geordneten PDF zusammen.'],
        ['US', 'Finanzpakete im Format US Letter', 'Kombinieren Sie Kontoauszüge und Steuerbelege sicher lokal ohne Cloud-Upload.'],
        ['UK', 'Unterlagen im DIN-/ISO-A4-Format', 'Sortieren Sie Nachweise und Anträge einheitlich in einem druckfertigen Dokument.'],
        ['Canada', 'Visum- & Bewerbungsmappen', 'Ordnen Sie Passkopien, Übersetzungen und Empfehlungsschreiben in der gewünschten Abfolge.'],
      ],
      inputs: '2 oder mehr unverschlüsselte PDF-Dateien (PDF 1.3 bis 2.0).',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Beliebig viele PDFs innerhalb des Gerätespeichers verlustfrei mit auswählbarem Text vereinen',
        'Reihenfolge bequem per Vorschaukarte, Pfeilen, A–Z-Sortierung oder Umkehrung steuern',
        'Gemischte Seitenformate (Hochformat, Querformat, A4, Letter) unverfälscht kombinieren',
      ],
      limitations: [
        'Passwortgeschützte PDFs müssen vorab mit „PDF entsperren“ lokal geöffnet werden',
        'Maximale Gesamtgröße richtet sich nach dem freien Browser-RAM auf Ihrem Gerät',
        'Kombiniert vollständige Dateien; zum Entfernen einzelner Seiten nutzen Sie „Seiten löschen“ oder „Extrahieren“',
      ],
      techIntro: 'PDFQuick verknüpft Dokumente, indem native Seitenobjekte direkt im Arbeitsspeicher kopiert werden:',
      techDetails: [
        ['Verlustfreie Übernahme', 'pdf-lib kopiert Vektoren, Schriften und eingebettete Grafiken ohne erneute Kompression.'],
        ['Web-Worker-Ausführung', 'Hält die Bedienoberfläche auch bei langen Dateilisten flüssig und reaktionsschnell.'],
        ['Erhalt von Unicode-Schriften', 'Eingebettete Zeichentabellen bleiben intakt, sodass Texte weiter durchsuchbar sind.'],
      ],
      troubleshooting: [
        ['Datei wird wegen Passwortschutz abgelehnt', 'Entsperren Sie die Datei zuerst über unser Tool „PDF entsperren“ und laden Sie das Ergebnis erneut.'],
        ['Seiten wirken im Gesamtdokument unterschiedlich breit', 'Jedes Ausgangs-PDF behält sein Originalmaß; beim Drucken hilft „An Seite anpassen“.'],
        ['Mobilbrowser meldet Speichergrenze bei sehr großen Scans', 'Teilen Sie die Zusammenstellung am Smartphone auf Pakete unter 60 MB auf.'],
      ],
      faqs: [
        ['Leidet die Schärfe von Texten oder Bildern beim Zusammenfügen?', 'Nein. Alle Seiten werden strukturell übernommen — Schriften, Vektorgrafiken und Fotos behalten exakt ihre Ausgangsqualität.'],
        ['Kann ich die Reihenfolge nach dem Hochladen noch ändern?', 'Ja. Mit Pfeiltasten, Drag-and-Drop sowie den Buttons für A–Z-Sortierung und Umkehrung ordnen Sie die Liste jederzeit neu.'],
        ['Lassen sich DIN-A4- und US-Letter-PDFs kombinieren?', 'Ja, beide Papierformate bleiben seitenweise in ihren ursprünglichen Maßen erhalten.'],
        ['Gibt es ein Tageslimit oder ein Wasserzeichen?', 'Nein. Es gibt weder Begrenzungen der Nutzung noch eingefügte Wasserzeichen; allein Ihr Gerätespeicher setzt die technische Grenze.'],
        ['Werden meine vertraulichen Unterlagen irgendwo zwischengespeichert?', 'Niemals. Sämtliche Schritte laufen ausschließlich im flüchtigen Arbeitsspeicher Ihres Browsers.'],
      ],
    }),
    'split-pdf': buildToolDe({
      seoH1: 'PDF teilen kostenlos — Seitenbereiche oder Einzelseiten im Browser extrahieren',
      directAnswerHeading: 'Wie teilt man eine PDF-Datei lokal in einzelne Seiten oder Abschnitte?',
      directAnswer:
        'Laden Sie Ihre Datei in „PDF teilen“, wählen Sie zwischen einem Seitenbereich (z. B. „1-3, 5“ oder per Klick auf Miniaturansichten), festen Paketen von N Seiten oder dem Export jeder einzelnen Seite in ein ZIP-Archiv — komplett im lokalen Browser-RAM.',
      steps: [
        'Ein oder mehrere PDFs laden',
        'Nutzen Sie eine Einzeldatei für visuelle Seitenwahl oder mehrere PDFs für die Stapelteilung.',
        'Teilungsmodus festlegen',
        'Klicken Sie Seitenbilder an, tippen Sie einen Bereich ein oder legen Sie Seiten pro Teilstück fest.',
        'PDF oder ZIP direkt speichern',
        'Der Worker trennt die gewünschten Seiten verlustfrei und stellt sofort Ihren Download bereit.',
      ],
      useCases: [
        ['Global', 'Unterschriftenseiten aus Verträgen lösen', 'Versenden Sie gezielt nur benötigte Seiten statt umfangreicher Anhänge.'],
        ['US', 'Scan-Stapel alle 2 Seiten trennen', 'Zerlegen Sie fortlaufend gescannte Belegstapel automatisch in einzelne Teil-PDFs.'],
        ['UK', 'Einzelne DIN-A4-Blätter als ZIP', 'Sichern Sie jede Dokumentseite separat benannt innerhalb eines aufgeräumten ZIP-Archivs.'],
        ['Australia', 'Große PDFs für Portale verkleinern', 'Teilen Sie umfangreiche Unterlagen sauber auf erlaubte Upload-Größen auf.'],
      ],
      inputs: 'Ein oder mehrere unverschlüsselte PDF-Dokumente.',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Visuelle Auswahl per Direktklick auf nummerierte Seitenvorschauen',
        'Drei Modi: Eigener Bereich, gleiche Seitenblöcke oder jede Seite als Einzel-PDF im ZIP',
        'Automatische Bündelung mehrerer Ausgabedateien in ein praktisches ZIP-Archiv',
      ],
      limitations: [
        'Manuelle Seitenbereiche gelten jeweils für 1 PDF (im Stapel nutzen Sie Blöcke oder Alle in ZIP)',
        'Passwortgeschützte PDFs müssen vorab lokal entsperrt werden',
        'Zum Ändern der Seitenreihenfolge nutzen Sie das Tool „PDF-Seiten sortieren“',
      ],
      techIntro: 'Beim Teilen werden nur ausgewählte Seitenobjekte in neue PDF-Container übernommen:',
      techDetails: [
        ['Schlanke Ressourcenübernahme', 'Übernimmt nur Schriften und Bilder der tatsächlich ausgewählten Seiten.'],
        ['Vorschau per PDF.js', 'Miniaturansichten verhindern Zahlendreher vor dem Export.'],
        ['ZIP-Erstellung im Speicher', 'JSZip packt mehrere Teil-PDFs sauber zusammen, statt dutzende Download-Fenster auszulösen.'],
      ],
      troubleshooting: [
        ['Meldung über Bereich außerhalb der Seitenzahl', 'Orientieren Sie sich an der angezeigten Gesamtseitenzahl und verwenden Sie Zahlen ab 1 bis dorthin.'],
        ['Browser blockiert viele Einzeldonateien', 'Bei Block- und Einzelseiten-Export bündelt PDFQuick automatisch alles in genau einer ZIP-Datei.'],
        ['Vorschau zeigt eine Seite verdreht', 'Drehen Sie das Ergebnis danach einfach mit dem Tool „PDF drehen“.'],
      ],
      faqs: [
        ['Muss ich vorher alle Seitenzahlen aufschreiben?', 'Nein. Beim Öffnen einer Datei erscheinen alle Seiten als klickbare Miniaturansichten samt Schnellbuttons wie „Erste Hälfte“ oder „Ungerade“.'],
        ['Worin liegt der Unterschied zwischen „Blöcke“ und „Alle in ZIP“?', 'Bei Blöcken bündeln Sie z. B. jeweils 2 oder 4 Seiten in einem PDF; bei „Alle in ZIP“ wird aus jeder einzelnen Seite eine eigene PDF-Datei.'],
        ['Bleibt der Text nach dem Teilen markierbar?', 'Ja, vollständig. Es handelt sich um eine direkte Seitenkopie ohne Umwandlung in Pixelbilder.'],
        ['Kann ich auch mehrere PDF-Dateien gleichzeitig aufteilen?', 'Ja. Ziehen Sie mehrere PDFs in die Warteschlange und wählen Sie Blockteilung oder Einzelseiten-Export für alle.'],
        ['Ist das Teilen von Gehaltsabrechnungen oder Verträgen hier sicher?', 'Ja. Keine Datei verlässt Ihren Browser — das Lesen und Aufteilen erfolgt rein im Gerätespeicher.'],
      ],
    }),
    'compress-pdf': buildToolDe({
      seoH1: 'PDF komprimieren kostenlos — Dateigröße direkt im Browser reduzieren',
      directAnswerHeading: 'Wie verkleinert man PDF-Dateien lokal ohne Cloud-Upload?',
      directAnswer:
        'Legen Sie ein oder mehrere PDFs in „PDF komprimieren“ ab, wählen Sie zwischen Verlustfrei, Ausgewogen oder Maximaler Komprimierung und starten Sie den Vorgang. Der Browser optimiert Struktur oder Bilddaten direkt lokal und zeigt Ihnen das exakte Einsparergebnis.',
      steps: [
        'Ein oder mehrere PDFs laden',
        'Fügen Sie eine große Einzeldatei oder eine ganze Warteschlange innerhalb der RAM-Grenzen hinzu.',
        'Komprimierungsstufe festlegen',
        'Verlustfrei für reine Textdokumente, Ausgewogen für den Alltag oder Maximal für schwere Scans.',
        'Ersparnis prüfen & herunterladen',
        'Sehen Sie den Vorher-Nachher-Vergleich und laden Sie das PDF oder ZIP direkt herunter.',
      ],
      useCases: [
        ['Global', 'Kompakte E-Mail-Anhänge', 'Verkleinern Sie Präsentationen und Angebote passend für Postfächer und Messenger.'],
        ['US', 'Strenge Upload-Grenzen bei Behörden', 'Reduzieren Sie gescannte Anträge auf typische Limits wie 2 MB oder 5 MB.'],
        ['UK', 'Platzsparendes digitales Archiv', 'Schrumpfen Sie große Belegordner bei weiter klar lesbaren Zahlen und Stempeln.'],
        ['Canada', 'Stapeloptimierung ohne Datenabfluss', 'Komprimieren Sie Buchhaltungs-PDFs nacheinander direkt auf Ihrem Rechner.'],
      ],
      inputs: '1 oder mehrere unverschlüsselte PDF-Dateien.',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Drei klare Stufen: Verlustfrei, Ausgewogen (Empfohlen) und Maximale Komprimierung',
        'Anti-Aufbläh-Schutz: Ist Ihr Original bereits kleiner, erhalten Sie dieses unverändert zurück',
        'Stapelverarbeitung mit Live-Fortschritt, Abbruchmöglichkeit und ZIP-Export',
      ],
      limitations: [
        'Reine Text-PDFs mit moderner Komprimierung bieten strukturell oft wenig weiteres Einsparpotenzial',
        'Ausgewogen und Maximal rastern bildlastige Seiten herab, um die Dateigröße spürbar zu senken',
        'Verschlüsselte PDFs erfordern vorab „PDF entsperren“',
      ],
      techIntro: 'Verbindet verlustfreie Objektbereinigung mit kontrollierter Bildneuberechnung:',
      techDetails: [
        ['Verlustfreie Strukturpackung', 'Entfernt ungenutzte Objekte und packt Datenströme neu, während Vektortext exakt bleibt.'],
        ['Bild-Herunterskalierung bei Scans', 'Reduziert übergroße Scan-Auflösungen bei weiterhin guter Lesbarkeit von Zahlen und Text.'],
        ['Größenkontrolle vor Export', 'Prüft die erreichte Bytegröße gegen die Ausgangsdatei, um unnötige Vergrößerung auszuschließen.'],
      ],
      troubleshooting: [
        ['Die Dateigröße hat sich kaum verändert', 'Bei bereits gut komprimierten Text-PDFs normal; nutzen Sie „Ausgewogen“, falls große Fotos eingebettet sind.'],
        ['Text soll weiterhin markierbar bleiben', 'Wählen Sie konsequent die Stufe „Verlustfrei optimieren“, damit keine Seiten gerastert werden.'],
        ['Smartphone wird bei vielen großen Scans träge', 'Verarbeiten Sie mobil jeweils 3 bis 5 große PDFs pro Durchgang.'],
      ],
      faqs: [
        ['Worin unterscheiden sich Verlustfrei und Ausgewogen?', 'Verlustfrei räumt die PDF-Struktur auf und lässt Vektortexte unangetastet; Ausgewogen reduziert schwere Bilddaten deutlich stärker für viel kleinere Dateien.'],
        ['Was passiert, wenn sich mein PDF nicht weiter verkleinern lässt?', 'PDFQuick erkennt das sofort, informiert Sie transparent und empfiehlt die Beibehaltung Ihrer Originaldatei.'],
        ['Kann ich mehrere PDFs in einem Durchgang komprimieren?', 'Ja. Fügen Sie beliebig viele PDFs innerhalb des Speicherlimits in die Liste ein und laden Sie alle am Ende als ZIP herunter.'],
        ['Lässt sich ein stark komprimierter Scan später wieder durchsuchbar machen?', 'Ja. Führen Sie dazu einfach anschließend unsere lokale Funktion „OCR PDF“ auf der verkleinerten Datei aus.'],
        ['Werden meine vertraulichen Dokumente zur Komprimierung hochgeladen?', 'Nein. Alle Analysen und Neuberechnungen finden ausschließlich im RAM Ihres Browsers statt.'],
      ],
    }),
    'images-to-pdf': buildToolDe({
      seoH1: 'Bilder in PDF umwandeln kostenlos — JPG, PNG & WebP im Browser',
      directAnswerHeading: 'Wie macht man aus mehreren Fotos ein geordnetes PDF?',
      directAnswer:
        'Ziehen Sie Ihre JPG-, PNG- oder WebP-Bilder in „Bilder in PDF“, ordnen Sie die Reihenfolge, wählen Sie A4, US Letter oder Originalgröße mit gewünschtem Rand und klicken Sie auf „Bilder in PDF umwandeln“. Alles wird lokal im Arbeitsspeicher zusammengefügt.',
      steps: [
        'JPG-, PNG- oder WebP-Bilder laden',
        'Wählen Sie einzelne oder viele Fotos; deren Header werden lokal auf Echtheit geprüft.',
        'Papierformat, Ausrichtung & Rand wählen',
        'Bestimmen Sie DIN A4, US Letter oder exakte Bildgröße sowie automatische oder feste Ausrichtung.',
        'Fertiges PDF herunterladen',
        'Geben Sie bei Bedarf einen Dateinamen an und speichern Sie Ihr PDF ohne Wasserzeichen.',
      ],
      useCases: [
        ['Global', 'Reisekostenbelege zusammenfassen', 'Bündeln Sie abfotografierte Quittungen unterwegs in einem sauber sortierten PDF.'],
        ['US', 'Nachweise im US-Letter-Format', 'Platzieren Sie Ausweis- oder Belegfotos passgenau auf 8,5 × 11 Zoll Bögen.'],
        ['UK', 'Tafelbilder & Mitschriften auf A4', 'Rahmen Sie abfotografierte Notizen einheitlich mit druckfähigen Seitenrändern ein.'],
        ['Australia', 'Randlose Dokumentationsfotos', 'Nutzen Sie „An Bild anpassen“ ohne Rand für verlustfreie Vollbilddarstellung.'],
      ],
      inputs: 'JPG-, JPEG-, PNG- und WebP-Dateien (einzeln oder mehrere).',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Standard-JPEGs direkt einbetten ohne zweifache verlustbehaftete Neukomprimierung',
        'Transparente PNGs auf weißem Papier glätten und moderne WebP-Bilder direkt verarbeiten',
        'Dateinamen, Papiergröße, automatische Ausrichtung und Randbreite flexibel einstellen',
      ],
      limitations: [
        'Macht fotografierten Text nicht direkt bearbeitbar (nutzen Sie danach OCR PDF bei Bedarf)',
        'iPhone-HEIC-Fotos müssen vorab als JPG gespeichert werden',
        'Die maximale Bildmenge pro Durchgang hängt vom verfügbaren Browser-RAM ab',
      ],
      techIntro: 'Kombiniert direkte JPEG-Durchleitung mit präziser PDF-Punktberechnung:',
      techDetails: [
        ['DCT-Pass-Through bei JPG', 'Reicht kompatible RGB-JPEGs direkt an pdf-lib weiter, sodass Kameraschärfe erhalten bleibt.'],
        ['WebP-Brücke & PNG-Alpha', 'Wandelt WebP lokal via Canvas um und entfernt schwarze Artefakte bei transparenten Grafiken.'],
        ['EXIF-Drehung berücksichtigen', 'Erkennt Kameradrehung automatisch vor dem Skalieren in die gewählten Seitenränder.'],
      ],
      troubleshooting: [
        ['iPhone-HEIC-Bild wird abgelehnt', 'Teilen oder exportieren Sie das Foto auf dem iPhone vorab als JPEG (.jpg).'],
        ['Breite Balken bei Panoramafotos auf A4', 'Wählen Sie bei Seitenformat „An Bild anpassen“ und „Kein Rand“ für passgenaue Seiten.'],
        ['PDF aus Kamerafotos ist zu groß für E-Mail', 'Verkleinern Sie die erzeugte Datei direkt danach mit „PDF komprimieren“ (Ausgewogen).'],
      ],
      faqs: [
        ['Verringert sich die Fotoqualität beim Umwandeln in PDF?', 'Bei standardkonformen RGB-JPEGs nicht: Der originale Datenstrom wandert unverändert in die PDF-Datei.'],
        ['Kann ich auch moderne .webp-Bilder aus dem Web einfügen?', 'Ja. Da herkömmliche PDF-Reader kein WebP lesen, dekodiert PDFQuick WebP direkt in Ihrem Browser zu kompatiblen PDF-Bildern.'],
        ['Was passiert bei transparenten PNG-Logos oder Unterschriften?', 'Transparente Stellen werden sauber auf ein weißes Papierblatt gelegt, damit nirgendwo schwarze Kästchen entstehen.'],
        ['Welchen Rand empfiehlt man für den Ausdruck?', 'Für Drucker eignet sich „Schmal (0,25 Zoll)“ oder „Breit (0,50 Zoll)“ auf A4/Letter, damit keine Bildränder abgeschnitten werden.'],
        ['Werden meine Ausweis- oder Privatfotos ins Internet gesendet?', 'Nein. Vorschau und PDF-Erzeugung laufen vollständig im lokalen Arbeitsspeicher Ihres Browsers.'],
      ],
    }),
    'pdf-to-images': buildToolDe({
      seoH1: 'PDF in Bilder umwandeln kostenlos — PNG oder JPG direkt im Browser',
      directAnswerHeading: 'Wie exportiert man PDF-Seiten lokal als PNG- oder JPG-Bilder?',
      directAnswer:
        'Laden Sie ein oder mehrere PDFs in „PDF in Bilder“, wählen Sie verlustfreies PNG oder kompaktes JPG samt Auflösung (1.5×, 2.0× oder 3.0×) und laden Sie einzelne Seiten oder alles gebündelt als ZIP-Datei lokal herunter.',
      steps: [
        'Ein oder mehrere PDFs laden',
        'Ziehen Sie unverschlüsselte PDFs einzeln oder als ganze Stapelliste in das Feld.',
        'Format & Auflösung festlegen',
        'Wählen Sie PNG für scharfe Schriften oder JPG für kleine Dateien sowie alle oder einzelne Seiten.',
        'Einzelbilder oder ZIP speichern',
        'Laden Sie gewünschte Seiten über die Vorschau oder das komplette Paket in einem Klick.',
      ],
      useCases: [
        ['Global', 'Folien & Grafiken für Web/Präsentation', 'Speichern Sie Deckblätter oder Diagramme als Bilddateien für Websites und Slides.'],
        ['US', 'Online-Portale mit reiner JPG/PNG-Pflicht', 'Wandeln Sie Nachweise sekundenschnell um, wenn Formulare keine PDF-Anhänge akzeptieren.'],
        ['UK', 'Detailgenaue Prüfvorlagen in 3.0× PNG', 'Exportieren Sie Pläne oder feinen Tabellentext ohne Kompressionsartefakte.'],
        ['Canada', 'Stapel-Export mehrerer Broschüren', 'Verarbeiten Sie mehrere PDFs hintereinander und erhalten Sie sortierte Ordner im ZIP.'],
      ],
      inputs: 'Ein oder mehrere unverschlüsselte PDF-Dokumente.',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Freie Wahl zwischen verlustfreiem PNG und platzsparendem JPG (90 % Qualität)',
        'Drei Auflösungsstufen: 1.5× (~110 DPI), 2.0× (~150 DPI) und 3.0× (~220 DPI)',
        'Gezielte Seitenbereiche (z. B. „1, 4-6“) oder komplette Stapel in einem ZIP-Archiv',
      ],
      limitations: [
        'Rendert die gesamte Seite als Rasterbild statt eingebettete Einzelfotos herauszulösen',
        'Hochauflösende PNGs belegen deutlich mehr Speicher als reine Text-PDFs',
        'Auf Smartphones lange Dokumente bei 3.0× am besten in 15–20-Seiten-Schritten exportieren',
      ],
      techIntro: 'PDF.js zeichnet jede Seite auf ein isoliertes Canvas und räumt den Speicher sofort wieder frei:',
      techDetails: [
        ['Web-Worker-Rendering', 'Verarbeitet Vektoren und Schriften lokal, ohne den Browser-Tab einzufrieren.'],
        ['Sofortige Canvas-Freigabe', 'Jede Seite leert ihren Bildpuffer direkt nach dem Export für konstanten RAM-Verbrauch.'],
        ['Saubere Nummerierung', 'Erzeugt geordnete Dateinamen wie page-01, page-02 für jede Bildergalerie.'],
      ],
      troubleshooting: [
        ['Kleine Tabellenzahlen wirken im JPG leicht unscharf', 'Erhöhen Sie auf 2.0×/3.0× oder wechseln Sie zu PNG für gestochen scharfe Kanten.'],
        ['Mobilgerät stockt bei 120 Seiten mit 3.0×', 'Nutzen Sie „Bestimmter Bereich“ und exportieren Sie in Blöcken von 15–20 Seiten.'],
        ['Browser fragt bei jeder Bilddatei nach dem Speicherort', 'Klicken Sie oben auf „Alles als ZIP laden“, um alle Seiten auf einmal herunterzuladen.'],
      ],
      faqs: [
        ['Wann lohnt sich PNG und wann JPG beim PDF-Export?', 'Wählen Sie PNG für dichte Texte, Tabellen, CAD-Linien und Diagramme ohne Schärfeverlust; JPG eignet sich optimal für kompakte E-Mail-Anhänge und Präsentationen.'],
        ['Welche Detailtiefe erreicht die Stufe 3.0×?', 'Bei Standardseiten etwa 220 DPI — klar genug selbst für kleingedruckte Fußnoten und feine Linien.'],
        ['Kann ich nur die Titelseite eines PDFs als Bild speichern?', 'Ja. Wählen Sie bei den Seiten „Bestimmter Bereich“, geben Sie „1“ ein und exportieren Sie gezielt Seite 1.'],
        ['Warum sind PNG-Bilder oft größer als das Ausgangs-PDF?', 'Ein PDF beschreibt Schrift und Formen mathematisch auf kleinstem Raum, während ein PNG-Bild das gesamte Raster aus Millionen Pixeln verlustfrei ablegt.'],
        ['Gehen meine PDFs zum Rendern an einen Bild-Server?', 'Nein. Das gesamte Rendering findet ausschließlich im Web Worker und HTML5-Canvas Ihres Browsers statt.'],
      ],
    }),
    'jpg-to-pdf': buildToolDe({
      seoH1: 'JPG in PDF umwandeln kostenlos — JPEG-Fotos lokal vereinen',
      directAnswerHeading: 'Wie wandelt man JPG-Fotos lokal in ein mehrseitiges PDF um?',
      directAnswer:
        'Fügen Sie eine oder mehrere .jpg- bzw. .jpeg-Dateien in „JPG in PDF“ ein, ordnen Sie die Reihenfolge per Pfeiltaste, wählen Sie A4, US Letter oder Originalgröße und klicken Sie auf „Bilder in PDF umwandeln“. Kompatible JPEGs fließen direkt ohne Server-Upload ins PDF.',
      steps: [
        'JPG- oder JPEG-Dateien hinzufügen',
        'Wählen Sie Smartphone-Fotos oder Scans; die JPEG-Signatur wird direkt lokal geprüft.',
        'Reihenfolge & Papiergröße festlegen',
        'Sortieren Sie die Seiten und entscheiden Sie sich für DIN A4, US Letter oder die originale Bildgröße.',
        'PDF-Dokument speichern',
        'Das fertige PDF wird direkt im Arbeitsspeicher gebaut und sofort heruntergeladen.',
      ],
      useCases: [
        ['US', 'Spesenbelege auf US Letter', 'Fügen Sie fotografierte Quittungen zu einem sauberen 8,5 × 11-Zoll-PDF für die Abrechnung zusammen.'],
        ['UK', 'Adressnachweise im Format A4', 'Bündeln Sie fotografierte Rechnungen und Schreiben ordentlich auf einheitlichen DIN-A4-Blättern.'],
        ['Canada', 'Chronologische Schadens- & Prüfdokus', 'Ordnen Sie Fotos Seite für Seite zeitlich passend in einer einzigen Datei an.'],
        ['Australia', 'Archiv für Thermopapier-Kassenbons', 'Sichern Sie abfotografierte Belege vor dem Verblassen dauerhaft in einem Jahres-PDF.'],
      ],
      inputs: '1 oder mehrere .jpg-/.jpeg-Bilder mit gültigem JPEG-Header (0xFF 0xD8 0xFF).',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Zahlreiche JPG-Fotos bis zum 4×-RAM-Schutzlimit geordnet in einem PDF bündeln',
        'Standard-RGB-JPEGs direkt einbetten, ohne sie doppelt verlustbehaftet zu komprimieren',
        'Hoch- und Querformatfotos automatisch passend innerhalb von A4 oder Letter ausrichten',
      ],
      limitations: [
        'Auf dieser Seite ausschließlich für JPG/JPEG freigegeben (nutzen Sie „Bilder in PDF“ für PNG/WebP)',
        'Erzeugt ein bildbasiertes PDF; für durchsuchbaren Text hilft danach „OCR PDF“',
        'Apple-HEIC-Dateien müssen vorab als JPG gespeichert werden',
      ],
      techIntro: 'Nutzt die vorhandene DCT-Kompression von Kameras direkt innerhalb der PDF-Struktur:',
      techDetails: [
        ['Direkter DCT-Durchlauf', 'Fügt standardkonforme JPEGs als /DCTDecode-Stream ein, um die Fotoschärfe zu bewahren.'],
        ['EXIF-Orientierung', 'Wertet Kamera-Drehungsflags aus, bevor Seitenränder berechnet werden.'],
        ['Symmetrischer Weißrand', 'Zentriert Motive maßstabsgetreu ohne Beschnitt an den Bildrändern.'],
      ],
      troubleshooting: [
        ['iPhone-HEIC-Datei wird nicht angenommen', 'Exportieren Sie das Bild in iOS als JPEG (.jpg) und ziehen Sie es anschließend hier hinein.'],
        ['Weiße Balken über und unter Panoramafotos', 'Wählen Sie bei Seitenformat „An Bild anpassen“ und „Kein Rand“.'],
        ['Ausgabedatei überschreitet ein Portal-Limit', 'Optimieren Sie sehr hochauflösende Handyfotos anschließend mit „PDF komprimieren“.'],
      ],
      faqs: [
        ['Komprimiert JPG zu PDF meine Kamerafotos doppelt?', 'Bei standardkonformen RGB-JPEGs nein: PDFQuick bindet die originale JPEG-Codierung direkt ins PDF ein, damit die volle Bildschärfe erhalten bleibt.'],
        ['Warum akzeptiert /jpg-to-pdf keine .png- oder .heic-Dateien?', 'Diese Spezialseite prüft gezielt auf JPEG-Signaturen, um Verwechslungen vorzubeugen. Für PNGs oder gemischte Bilder nutzen Sie „PNG in PDF“ bzw. „Bilder in PDF“.'],
        ['Wie entferne ich den weißen Rand rund um das Foto?', 'Stellen Sie als Seitenformat „An Bild anpassen (Originalmaße)“ und bei Rändern „Kein Rand“ ein.'],
        ['Kann der Text in abfotografierten Quittungen später durchsucht werden?', 'Ja. Laden Sie das erzeugte PDF herunter und verarbeiten Sie es anschließend lokal mit unserem Tool „OCR PDF“.'],
        ['Werden meine privaten JPEG-Bilder auf irgendeinen Server übertragen?', 'Nein. Dateiprüfung, Miniaturansichten und PDF-Erstellung laufen ausschließlich in Ihrem Browser.'],
      ],
    }),
    'png-to-pdf': buildToolDe({
      seoH1: 'PNG in PDF umwandeln kostenlos — Scharfe Screenshots ohne Unschärfe',
      directAnswerHeading: 'Wie macht man aus PNG-Screenshots oder Grafiken ein gestochen scharfes PDF?',
      directAnswer:
        'Legen Sie eine oder mehrere .png-Dateien in „PNG in PDF“ ab, wählen Sie Originalgröße für breite Monitoraufnahmen oder A4/Letter für den Ausdruck und klicken Sie auf „Bilder in PDF umwandeln“. Verlustfreie Pixel und Transparenzen landen sauber auf weißem Hintergrund im lokalen Browser-RAM.',
      steps: [
        'PNG-Dateien ablegen',
        'Fügen Sie UI-Screenshots, Tabellen oder transparente Unterschriften hinzu (PNG-Header wird geprüft).',
        'Format & Ränder bestimmen',
        'Nutzen Sie „An Bild anpassen“ für 16:9-Monitore oder DIN A4 / US Letter für Papierunterlagen.',
        'Verlustfreies PDF herunterladen',
        'Kleine Texte, Barcodes und dünne Linien erscheinen randscharf ohne JPEG-Rauschen.',
      ],
      useCases: [
        ['Global', 'Software-Oberflächen & Fehlerberichte', 'Bündeln Sie hochauflösende Screenshots zu einem sauber lesbaren Review-PDF ohne verschwommene Schrift.'],
        ['US', 'Tabellen & Beleg-Captures auf US Letter', 'Platzieren Sie Buchhaltungsansichten ordentlich auf amerikanischen Letter-Seiten.'],
        ['UK', 'CAD-Pläne & Strichzeichnungen (A4)', 'Erhalten Sie feine Linienstärken aus Zeichenprogrammen auf druckfertigem DIN A4.'],
        ['Canada', 'Vorlesungsfolien mit Transparenz', 'Betten Sie transparente Diagramme stabil auf Weiß ein, sodass dunkle Viewer nichts invertieren.'],
      ],
      inputs: '1 oder mehrere .png-Bilder mit 8-Byte-PNG-Signatur.',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Gestochen scharfe Kanten bei kleiner UI-Schrift, QR-Codes und feinen Diagrammlinien bewahren',
        'Transparente PNG-Bereiche sauber ohne schwarze Kästen auf Weiß abbilden',
        'Hochformat-Handyscreenshots und breite Desktop-Aufnahmen gemischt kombinieren',
      ],
      limitations: [
        'Akzeptiert auf dieser Seite nur PNG-Dateien (für JPEG/WebP bitte „JPG in PDF“ oder „Bilder in PDF“ nutzen)',
        'Durch verlustfreie Speicherung werden dichte Foto-PNGs größer als JPEGs',
        'Bei animierten APNGs wird nur das erste statische Einzelbild verwendet',
      ],
      techIntro: 'Berücksichtigt speziell verlustfreie Deflate-Daten und Alpha-Transparenzen:',
      techDetails: [
        ['Ohne JPEG-Kompressionshöfe', 'Vermeidet ausgefranste Ränder um 10–12px kleine Buchstaben in Screenshots.'],
        ['Saubere Alpha-Mischung', 'Legt halbtransparente Kanten gleichmäßig auf weißes Papier für einheitliche Darstellung.'],
        ['HiDPI- / Retina-Skalierung', 'Rechnet hochdichte Bildschirmaufnahmen passend auf Standard-PDF-Punkte um.'],
      ],
      troubleshooting: [
        ['Transparente Unterschrift erschien in alten Readern schwarz', 'Das feste Compositing auf Weiß behebt defekte Alpha-Masken vollständig.'],
        ['Widescreen-Screenshot wirkt winzig auf Hochformat-A4', 'Belassen Sie die Ausrichtung auf „Automatisch“ oder wählen Sie „An Bild anpassen“.'],
        ['20 große Screenshots ergeben ein sehr schweres PDF', 'Reduzieren Sie das fertige PDF bei Bedarf nachträglich über „PDF komprimieren“ (Ausgewogen).'],
      ],
      faqs: [
        ['Warum sollte man für Screenshots PNG statt JPG nehmen?', 'PNG arbeitet verlustfrei: Kleine Programmtexte, Zellränder in Tabellen und dünne Linien bleiben absolut scharf ohne die typischen JPEG-Artefakte.'],
        ['Wie geht PDFQuick mit transparenten PNG-Hintergründen um?', 'Transparente und halbtransparente Bereiche werden sauber auf eine weiße PDF-Seite gezeichnet, sodass Logos oder Signaturen nie schwarze Balken erzeugen.'],
        ['Kann ich schmale Handy-Screenshots und breite Laptop-Bilder mischen?', 'Ja. Mit automatischer Ausrichtung passt sich jede einzelne Seite selbstständig an das Seitenverhältnis des jeweiligen PNGs an.'],
        ['Warum werden PNG-zu-PDF-Dateien größer als JPG-zu-PDF?', 'Weil PNG jedes einzelne Pixel exakt ohne Verluste sichert; sofern Dateigröße wichtiger ist, hilft danach „PDF komprimieren“.'],
        ['Werden interne Arbeits-Screenshots an einen Server geschickt?', 'Nein. Farbaufbereitung und PDF-Bau laufen ausschließlich im Speicher Ihres eigenen Browser-Tabs.'],
      ],
    }),
    'image-to-pdf': buildToolDe({
      seoH1: 'Bild in PDF umwandeln kostenlos — JPG, PNG oder WebP sofort konvertieren',
      directAnswerHeading: 'Wie macht man aus einem Foto oder einer WebP-Datei ein kompatibles PDF?',
      directAnswer:
        'Öffnen Sie „Bild in PDF“, wählen Sie Ihr JPG-, PNG- oder WebP-Bild (oder mehrere Aufnahmen), entscheiden Sie sich für DIN A4, US Letter oder exakte Bildanpassung und klicken Sie auf „Bilder in PDF umwandeln“. Die Erstellung erfolgt komplett lokal im Gerätespeicher.',
      steps: [
        'Bilddatei auswählen',
        'Fügen Sie ein einzelnes Ausweisfoto, einen unterschriebenen Zettel oder ein WebP-Bild ein.',
        'Blattformat oder exakte Größe wählen',
        'Nutzen Sie A4 / US Letter für den Ausdruck oder „An Bild anpassen“ für randlose Darstellung.',
        'Dateinamen anpassen & speichern',
        'Laden Sie ein universell lesbares PDF herunter — ganz ohne Wasserzeichen.',
      ],
      useCases: [
        ['Global', 'Ausweis-, Pass- & Formularfotos', 'Viele Portale lehnen WebP oder rohe Fotos ab und verlangen PDF — hier in Sekunden erledigt.'],
        ['US', 'WebP-Belege auf US Letter', 'Verwandeln Sie modern gespeicherte WebP-Grafiken in standardisierte Letter-Anhänge.'],
        ['UK', 'Tafelbilder & handschriftliche Notizen (A4)', 'Rahmen Sie Lern- und Besprechungsfotos sauber mit Druckrändern auf DIN A4 ein.'],
        ['Australia', 'Zertifikate & Urkunden ohne Beschnitt', 'Schützen Sie Stempel nahe am Rand über die exakte Größenanpassung.'],
      ],
      inputs: 'JPG-, JPEG-, PNG- und WebP-Bilder (Einzeldatei oder Liste).',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Moderne WebP-Bilder gemeinsam mit klassischen JPGs und PNGs direkt verarbeiten',
        'Einzelfotos sauber auf DIN A4 oder US Letter mit wählbaren Druckrändern einpassen',
        'Eigenen Ausgabedateinamen direkt vor dem Herunterladen festlegen',
      ],
      limitations: [
        'Entzerrt schief fotografierte Dokumente nicht automatisch (vorher zuschneiden falls nötig)',
        'Erzeugt eine Bildseite im PDF; für markierbaren Text danach OCR PDF ausführen',
        'Kamera-RAW oder HEIC müssen zunächst als JPG, PNG oder WebP gespeichert sein',
      ],
      techIntro: 'Schlägt die Brücke zwischen modernen Web-Bildformaten wie WebP und dem PDF-1.7-Standard:',
      techDetails: [
        ['WebP-Dekodierung im Browser', 'Rendert WebP-Pixel sicher über Canvas, da klassische PDF-Viewer kein WebP direkt öffnen.'],
        ['Punktgenaue Zentrierung', 'Berechnet Abstände exakt in PDF-Punkten auf A4 (595×842 pt) und Letter (612×792 pt).'],
        ['Nur-Lese-Zugriff auf Originale', 'Ihre Ausgangsdatei auf der Festplatte bleibt jederzeit vollständig unverändert.'],
      ],
      troubleshooting: [
        ['Behördenportal weist eine .webp-Datei zurück', 'Durch die lokale Konvertierung hier entsteht ein klassisches PDF für jedes Portal.'],
        ['Stempel stößt beim Drucken an den Papierrand', 'Wählen Sie mindestens „Schmal (0,25 Zoll)“ als Seitenrand, damit der Drucker nichts abschneidet.'],
        ['Foto liegt im PDF quer', 'Korrigieren Sie fehlende Kamera-Rotation mit einem Klick über unser Tool „PDF drehen“.'],
      ],
      faqs: [
        ['Worin liegt der Unterschied zwischen „Bild in PDF“ und „Bilder in PDF“?', 'Beide nutzen dieselbe datenschutzfreundliche Engine für JPG, PNG und WebP; diese Seite ist gezielt auf das schnelle Umwandeln eines einzelnen Fotos oder WebP-Bildes zugeschnitten (unterstützt aber auch mehrere).'],
        ['Kann ich eine .webp-Datei hier in ein normales PDF konvertieren?', 'Ja. Da übliche PDF-Reader rohes WebP nicht darstellen können, dekodiert PDFQuick WebP sauber im Browser-Speicher und schreibt ein überall lesbares PDF.'],
        ['Soll ich A4, US Letter oder „An Bild anpassen“ wählen?', 'Für Ausdrucke auf Büropapier empfiehlt sich A4 oder US Letter; für reine Bildschirmansicht ohne weiße Ränder wählen Sie „An Bild anpassen“.'],
        ['Lässt sich der Name des fertigen PDFs vorher ändern?', 'Ja. Im Feld „Ausgabename“ direkt über der Schaltfläche tragen Sie einfach Ihren Wunschnamen ein.'],
        ['Ist das Umwandeln von Ausweisen oder Reisepassfotos hier unbedenklich?', 'Ja. Weder das Foto noch das PDF verlassen Ihren PC oder Ihr Smartphone — alles verbleibt in der RAM-Sitzung Ihres Browsers.'],
      ],
    }),
    'pdf-to-jpg': buildToolDe({
      seoH1: 'PDF in JPG umwandeln kostenlos — Seiten als kompakte JPEGs speichern',
      directAnswerHeading: 'Wie speichert man PDF-Seiten lokal als kleine JPG-Bilder?',
      directAnswer:
        'Öffnen Sie „PDF in JPG“ (auf platzsparendes JPEG vorkonfiguriert), ziehen Sie entsperrte PDFs hinein, wählen Sie Skalierung 1.5×, 2.0× oder 3.0× sowie alle Seiten oder einen Bereich, und laden Sie die Bilder einzeln oder gemeinsam als ZIP lokal herunter.',
      steps: [
        'Ein oder mehrere PDFs laden',
        'Wählen Sie unverschlüsselte PDF-Dateien für Einzel- oder Stapelverarbeitung.',
        'JPG-Skala & Seitenauswahl bestätigen',
        'JPEG ist vorab gewählt; 1.5× spart Speicherplatz, 2.0×–3.0× schärft kleine Ziffern.',
        'Einzelne JPGs oder ZIP laden',
        'Speichern Sie gewünschte Seiten direkt aus der Übersicht oder komplett im ZIP-Archiv.',
      ],
      useCases: [
        ['Global', 'Folienbilder & Web-Vorschauen', 'Verwandeln Sie Titelseiten oder Grafiken in leichte .jpg-Dateien für Präsentationen und Webseiten.'],
        ['US', 'Portale mit reiner JPG-Upload-Vorgabe', 'Konvertieren Sie Bescheinigungen oder Belege zügig, wenn PDF nicht hochgeladen werden darf.'],
        ['UK', 'Schnelle mobile E-Mail-Anhänge', 'Erzeugen Sie 1.5×-JPEGs mit rund einem Drittel des Gewichts vergleichbarer PNG-Dateien.'],
        ['Canada', 'Geordneter Stapel-Export als ZIP', 'Verarbeiten Sie mehrere Kataloge in Folge mit nummerierten Unterordnern im ZIP.'],
      ],
      inputs: 'Einzelne oder mehrere unverschlüsselte .pdf-Dateien.',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Vorgewählte 90-%-JPEG-Qualität für optimales Verhältnis aus Dateigröße und Lesbarkeit',
        'Einzelne .jpg-Downloads oder komplettes Deflate-ZIP auf Knopfdruck',
        'Teilbereiche wie „1, 4-6“ ohne unnötiges Rendern des übrigen Dokuments',
      ],
      limitations: [
        'Rendert die sichtbare Seite komplett statt eingebettete Rohfotos herauszuziehen',
        'JPEG arbeitet verlustbehaftet (für ultra-feine Schrift besser „PDF in PNG“ wählen)',
        'Passwortgeschützte PDFs zuerst lokal in „PDF entsperren“ öffnen',
      ],
      techIntro: 'Jede Seite wird vor der JPEG-Codierung auf ein undurchsichtiges weißes Blatt gerendert:',
      techDetails: [
        ['Weißer Papierhintergrund', 'Füllt #FFFFFF hinter allen Elementen, da JPEG keine Transparenz unterstützt.'],
        ['Präzise DPI-Skalierung', '1.5× (~110 DPI) für schnelles Teilen, 2.0× (~150 DPI) und 3.0× (~220 DPI) für feinen Drucktext.'],
        ['Direkte Speicherbereinigung', 'Setzt jeden Zeichen-Canvas nach toBlob() zurück, um den RAM-Verbrauch niedrig zu halten.'],
      ],
      troubleshooting: [
        ['Dichte Tabellenzahlen wirken leicht weich im JPG', 'Wählen Sie Skalierung 2.0× / 3.0× oder wechseln Sie zu „PDF in PNG“.'],
        ['150-Seiten-Buch bei 3.0× überlastet das Smartphone', 'Begrenzen Sie unter „Zu exportierende Seiten“ auf kleinere Bereiche wie „1-20“.'],
        ['Browser fragt für jede einzelne Seite nach Bestätigung', 'Nutzen Sie oben „Alles als ZIP laden“, um alle JPGs gesammelt zu speichern.'],
      ],
      faqs: [
        ['Welche JPEG-Qualität und Skalierung empfiehlt sich?', 'PDFQuick nutzt standardmäßig 90 % JPEG-Qualität. 1.5× (~110 DPI) genügt für schnelle Web-Vorschauen, während 2.0×–3.0× kleine Schrift klarer abbildet.'],
        ['Kann ich nur die erste Seite eines PDFs als JPG-Titelbild speichern?', 'Ja. Stellen Sie auf „Bestimmter Bereich“, tippen Sie „1“ ein und exportieren Sie gezielt das Cover.'],
        ['Warum haben exportierte JPGs immer einen weißen statt transparenten Hintergrund?', 'Das JPEG-Format kennt keine Transparenz; PDFQuick legt reines Weiß unter die Seite, damit dunkle Schrift immer lesbar bleibt.'],
        ['Worin liegt der Vorteil gegenüber „PDF in PNG“?', 'JPG-Dateien sind spürbar kleiner und perfekt für Fotos, Folien und E-Mails; PNG dagegen ist verlustfrei für dichte Tabellen und CAD-Zeichnungen.'],
        ['Werden vertrauliche PDFs während der Umwandlung auf Bildserver geladen?', 'Nein. Jede Seite entsteht komplett lokal im Web Worker und HTML5-Canvas Ihres Browsers.'],
      ],
    }),
    'pdf-to-png': buildToolDe({
      seoH1: 'PDF in PNG umwandeln kostenlos — Verlustfreie High-DPI-Bilder',
      directAnswerHeading: 'Wie extrahiert man verlustfreie PNG-Bilder in hoher Auflösung aus einem PDF?',
      directAnswer:
        'Öffnen Sie „PDF in PNG“ (voreingestellt auf verlustfreies PNG mit 2.0× ~150 DPI), ziehen Sie unverschlüsselte PDFs hinein, wechseln Sie bei Bedarf auf 3.0× (~220 DPI) oder einen Seitenbereich und laden Sie gestochen scharfe .png-Dateien einzeln oder im ZIP herunter.',
      steps: [
        'Entsperrte PDFs ablegen',
        'Laden Sie Verträge, Pläne, Tabellen oder Handouts direkt in Ihrem Browser.',
        'DPI-Skala anpassen (1.5×–3.0×)',
        'PNG (verlustfrei) und 2.0× sind aktiv; wählen Sie 3.0× für winzige technische Details.',
        'Scharfe PNGs oder ZIP sichern',
        'Laden Sie gewünschte Seiten aus dem Raster oder das komplette ZIP ohne JPEG-Artefakte.',
      ],
      useCases: [
        ['Global', 'CAD-Pläne, Vektorlogos & Wireframes', 'Bewahrt haarscharfe Linien und Bemaßungen ohne Blockbildung an den Konturen.'],
        ['US', 'Komplexe Finanz- & Steuertabellen', 'Stellt jede Zahl und Nachkommastelle klar lesbar ohne Verwischungen dar.'],
        ['UK', 'Druckvorstufen- & Detailprüfung', 'Erstellt 3.0×-Prüfgrafiken für exakte Beurteilung von Typografie und Grafiken.'],
        ['Australia', 'Präsentationen & technische Dokus', 'Liefert kontraststarke Folienbilder passend für Retina-Bildschirme und Wikis.'],
      ],
      inputs: 'Ein oder mehrere unverschlüsselte .pdf-Dokumente.',
      ramLimit: RAM_NOTE_DE,
      privacy: PRIVACY_NOTE_DE,
      canDo: [
        'Vorauswahl von verlustfreiem PNG + 2.0× (~150 DPI) für klare Typografie',
        'Optional 3.0× Ultra scharf (~220 DPI) mit subpixelgenauer Schriftglättung',
        'Gezielter Seitenbereichs-Export und automatisches Deflate-ZIP für viele Seiten',
      ],
      limitations: [
        'PNG-Dateien beanspruchen deutlich mehr KB/MB als JPEGs, besonders bei gescannten PDFs',
        'Rendert auf solidem weißen Hintergrund statt mit transparenter Grundfläche',
        'Bei vielen Seiten auf 3.0× mobil am besten schrittweise in Teilbereichen verarbeiten',
      ],
      techIntro: 'Verlustfreie PNG-Rasterung bewahrt exakte Farbübergänge von PDF-Pfaden und Schriften:',
      techDetails: [
        ['Keine Blockartefakte', 'Deflate gibt jeden gerasterten Textpixel originalgetreu ohne Farbunterabtastung wieder.'],
        ['Sub-Pixel-Font-Hinting', 'PDF.js wendet präzise Schriftglättung auf CFF- und TrueType-Konturen an.'],
        ['Speicherschonender Seitenlauf', 'Jede Seite wird einzeln in ein PNG-Blob geschrieben und direkt aus dem Canvas entladen.'],
      ],
      troubleshooting: [
        ['PNG-Archiv ist spürbar größer als das Quell-PDF', 'Vektortext braucht im PDF nur wenig Bytes, während PNG volle Pixel speichert; wechseln Sie bei Bedarf zu JPG oder 1.5×.'],
        ['3.0× läuft bei einem 60-Seiten-Bericht mobil langsam', 'Wählen Sie unter Seitenbereich z. B. „1-10“ oder nutzen Sie 2.0× für entspannten RAM-Bedarf.'],
        ['Erwartung eines transparenten PNG-Exports', 'Ein sauberer weißer Blatt-Hintergrund stellt sicher, dass helle oder schwarze Inhalte überall lesbar bleiben.'],
      ],
      faqs: [
        ['Warum sind Text und Linien bei PDF in PNG schärfer als bei JPG?', 'PNG komprimiert vollständig verlustfrei und erhält harte Kontrastkanten rund um Buchstaben, während JPG in 8×8-Pixel-Blöcken arbeitet und Kanten weichzeichnet.'],
        ['Welche maximale Auflösung bietet PDF in PNG?', 'Zur Auswahl stehen 1.5× (~110 DPI), 2.0× (~150 DPI als Standard) sowie 3.0× Ultra scharf (~220 DPI bei Standardseiten).'],
        ['Warum werden erzeugte PNGs häufig größer als meine PDF-Datei?', 'Das PDF speichert Schriften kompakt als mathematische Kurven, während PNG jedes einzelne Pixel der fertigen Seite verlustfrei ablegt.'],
        ['Kann ich nur zwei Diagramm-Seiten aus einem 40-Seiten-PDF als PNG exportieren?', 'Ja. Wählen Sie bei den Seiten „Bestimmter Bereich“, geben Sie die Nummern an (z. B. „8, 22“) und nur diese Seiten werden konvertiert.'],
        ['Werden meine Dokumente beim PNG-Export an einen Cloud-Dienst gesendet?', 'Nein. Die gesamte Rasterung erfolgt rein lokal im Web Worker und Arbeitsspeicher Ihres Browsers.'],
      ],
    }),
  },
};
