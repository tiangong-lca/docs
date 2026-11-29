import Link from 'next/link';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { LcaConceptMap, type ConceptMapCopy } from '@/components/lca-concept-map';
import { SiblingSitesFooter } from '@/components/sibling-sites-footer';
import { baseOptions } from '@/lib/layout.shared';
import { websiteJsonLd } from '@/lib/metadata';

type Language = 'zh' | 'en' | 'de' | 'fr';

interface HomePath {
  title: string;
  description: string;
  slug: string;
}

interface HomeCopy {
  eyebrow: string;
  title: string;
  titleLines?: readonly [string, string];
  description: string;
  primary: string;
  secondary: string;
  pathsEyebrow: string;
  pathsTitle: string;
  pathsDescription: string;
  openGuide: string;
  paths: HomePath[];
  workflowsEyebrow: string;
  workflowsTitle: string;
  workflowsDescription: string;
  workflowPaths: HomePath[];
  technicalLabel: string;
  technicalPaths: HomePath[];
  platformAction: string;
  conceptMap: ConceptMapCopy;
}

const copy: Record<Language, HomeCopy> = {
  zh: {
    eyebrow: '天工 LCA 文档 · 开源生命周期评价平台',
    title: '从数据到模型，完成生命周期评价',
    titleLines: ['从数据到模型，', '完成生命周期评价'],
    description:
      '天工 LCA（TianGong LCA）开源生命周期评价平台官方文档，面向 LCA 研究人员、行业建库团队与开发者。文档按真实任务组织，覆盖标准化数据检索、过程与产品系统建模、LCIA 影响计算、团队评审协作，以及 CLI、远程 MCP、Agent Skills 与本地 tidas 工具集成。',
    primary: '从快速入门开始',
    secondary: '浏览任务指南',
    pathsEyebrow: '任务指南',
    pathsTitle: '从要完成的工作开始',
    pathsDescription: '无论首次登录还是开展完整项目，都可以按当前任务直接进入对应步骤、界面说明与结果核对要点。',
    openGuide: '打开指南',
    paths: [
      {
        title: '查找和使用数据',
        description: '在开放数据空间与团队空间中检索过程、流、影响方法与参考资料，查看元数据、地理边界和版本状态，并按需引用或复制到个人空间。',
        slug: 'user-guide/data',
      },
      {
        title: '创建数据与模型',
        description: '依据 TIDAS 数据结构创建自定义流与单元过程，配置输入输出交换和定量参考，在画布中连接上下游过程并保存可计算的产品系统。',
        slug: 'user-guide/create-my-data',
      },
      {
        title: '计算和解读 LCIA',
        description: '选择适用的生命周期影响评价方法，对单个过程或完整产品系统执行计算，查看气候变化与资源使用等指标并复用已保存的模型结果。',
        slug: 'user-guide/lcia',
      },
      {
        title: '评审与团队协作',
        description: '将数据贡献提交至审核流程，按评审反馈修订并发布版本，同时在团队数据空间中分工管理共享草稿与数据质量规范。',
        slug: 'user-guide/data-review',
      },
    ],
    workflowsEyebrow: '面向不同角色与工具流',
    workflowsTitle: '数据库说明与自动化工具入口',
    workflowsDescription:
      '除网页端工作区外，研究人员、数据工程师和 AI 辅助工作流团队可直接进入数据库方法约定、命令行查询、远程 MCP 接入或可核对的 Agent Skills 指南。',
    workflowPaths: [
      {
        title: '数据库与方法说明',
        description: '了解天工 LCA 开放与商业数据架构、隐式区域供应路由、版本与引用约定，以及跨库比较和格式互通边界。',
        slug: 'database',
      },
      {
        title: 'CLI 命令行工具',
        description: '安装并登录 @tiangong-lca/cli，通过浏览器 OAuth 授权完成只读检索、结果解读与本地数据包校验。',
        slug: 'integration/cli',
      },
      {
        title: '远程 LCA MCP 接入',
        description: '使用标准 OAuth 与 PKCE 流程，将 Claude Code、Codex 等支持 MCP 的 AI 助手安全连接到天工 LCA。',
        slug: 'integration/mcp-lca-remote',
      },
      {
        title: 'Agent Skills 指南',
        description: '安装独立技能并配合 CLI 执行可核对的数据检索与任务准备流程，清晰划分 AI 指令与工具边界。',
        slug: 'integration/skills',
      },
    ],
    technicalLabel: '开发与运维指南',
    technicalPaths: [
      {
        title: '将平台接入外部工具',
        description: '总览 MCP、CLI、Agent Skills、OpenAPI 与本地 tidas 转换校验工具各自的适用场景、授权边界与集成入口。',
        slug: 'integration',
      },
      {
        title: '私有部署与参与开发',
        description: '查阅自托管部署架构、本地开发环境搭建步骤、构建校验要求与开源贡献流程。',
        slug: 'deploy-and-dev',
      },
    ],
    platformAction: '打开 TianGong LCA',
    conceptMap: {
      ariaLabel: '生命周期评价概念图：参考数据连接过程关系，形成产品系统并生成 LCIA 结果。',
      title: '生命周期评价概念图',
      referenceLabel: '参考数据',
      referenceItems: ['过程数据', '基本流', '影响方法'],
      relationsLabel: '过程关系',
      relationItems: ['材料', '电力', '制造'],
      productSystemLabel: '产品系统',
      resultsLabel: 'LCIA 结果',
      impactLabels: ['气候变化', '资源使用'],
    },
  },
  en: {
    eyebrow: 'TianGong LCA Docs · Open life cycle assessment platform',
    title: 'Find data, build models, and complete an LCA',
    description:
      'Official documentation for TianGong LCA, an open life cycle assessment platform for researchers, dataset authors, and developers. Follow task-based guides covering dataset discovery, process and product-system modelling, LCIA calculation, team review, and CLI, remote MCP, Agent Skills, and local tidas workflows.',
    primary: 'Complete the first steps',
    secondary: 'Browse task guides',
    pathsEyebrow: 'Task guides',
    pathsTitle: 'Start with the task you need to complete',
    pathsDescription: 'Choose a task to open the relevant steps, interface guidance, and result checks for your current study.',
    openGuide: 'Open guide',
    paths: [
      {
        title: 'Find and use data',
        description: 'Search open and team data spaces for processes, flows, impact methods, and references. Inspect metadata, geography, and version status before referencing or copying records.',
        slug: 'user-guide/data',
      },
      {
        title: 'Create data and models',
        description: 'Build flows and unit processes structured on TIDAS schemas, configure exchanges and quantitative references, and connect processes into a calculable product system.',
        slug: 'user-guide/create-my-data',
      },
      {
        title: 'Calculate and interpret LCIA',
        description: 'Run impact assessment on individual processes or full product systems, inspect climate and resource indicators, and reuse saved model results in downstream studies.',
        slug: 'user-guide/lcia',
      },
      {
        title: 'Review and collaborate',
        description: 'Submit datasets for structured review, address reviewer comments before publication, and coordinate shared drafts and version hygiene in team data spaces.',
        slug: 'user-guide/data-review',
      },
    ],
    workflowsEyebrow: 'By role and toolchain',
    workflowsTitle: 'Database guidance and automation workflows',
    workflowsDescription:
      'Beyond the web workspace, researchers, data engineers, and AI-assisted teams can go directly to database conventions, CLI queries, remote MCP setup, or verifiable Agent Skills guides.',
    workflowPaths: [
      {
        title: 'Database and methodology',
        description: 'Understand open and commercial data scopes, implicit regional supply routing, versioning and citation rules, and cross-database comparability.',
        slug: 'database',
      },
      {
        title: 'CLI user guide',
        description: 'Install @tiangong-lca/cli, sign in with browser OAuth, run read-only queries, interpret JSON output, and validate local data packages.',
        slug: 'integration/cli',
      },
      {
        title: 'Remote LCA MCP',
        description: 'Connect Claude Code, Codex, and MCP-compatible assistants directly to TianGong LCA using standard browser OAuth with PKCE.',
        slug: 'integration/mcp-lca-remote',
      },
      {
        title: 'Agent Skills guide',
        description: 'Install standalone skills alongside the CLI to run verifiable data discovery and task preparation workflows with clear boundaries.',
        slug: 'integration/skills',
      },
    ],
    technicalLabel: 'Developer and operations guides',
    technicalPaths: [
      {
        title: 'Connect the platform to external tools',
        description: 'Compare MCP, CLI, Agent Skills, OpenAPI, and local tidas validation and conversion tools, including authorization boundaries and entry points.',
        slug: 'integration',
      },
      {
        title: 'Self-host and contribute',
        description: 'Explore self-hosting architecture, local development setup, validation commands, and how to contribute to the open-source platform.',
        slug: 'deploy-and-dev',
      },
    ],
    platformAction: 'Open TianGong LCA',
    conceptMap: {
      ariaLabel: 'Life cycle assessment concept map: reference data connects process relationships to a product system and LCIA results.',
      title: 'Life cycle assessment concept map',
      referenceLabel: 'Reference data',
      referenceItems: ['Process data', 'Elementary flows', 'Impact methods'],
      relationsLabel: 'Process relations',
      relationItems: ['Material', 'Electricity', 'Manufacturing'],
      productSystemLabel: 'Product system',
      resultsLabel: 'LCIA results',
      impactLabels: ['Climate change', 'Resource use'],
    },
  },
  de: {
    eyebrow: 'TianGong LCA Docs · Offene Plattform für Ökobilanzen',
    title: 'Daten finden, Modelle erstellen und eine Ökobilanz durchführen',
    description:
      'Offizielle Dokumentation für TianGong LCA, die offene Plattform für Ökobilanzen für Forschung, Datenerstellung und Entwicklung. Aufgabenorientierte Leitfäden führen durch Datensuche, Prozess- und Produktsystemmodellierung, LCIA-Berechnung, Teamprüfung sowie CLI-, Remote-MCP-, Agent-Skills- und lokale tidas-Workflows.',
    primary: 'Erste Schritte durchführen',
    secondary: 'Aufgabenguides ansehen',
    pathsEyebrow: 'Aufgabenguides',
    pathsTitle: 'Beginnen Sie mit Ihrer aktuellen Aufgabe',
    pathsDescription: 'Wählen Sie eine Aufgabe, um direkt die passenden Schritte, Bedienhinweise und Ergebniskontrollen zu öffnen.',
    openGuide: 'Guide öffnen',
    paths: [
      {
        title: 'Daten finden und verwenden',
        description: 'Durchsuchen Sie offene und Team-Datenräume nach Prozessen, Flüssen, Wirkungsmethoden und Quellen, prüfen Sie Metadaten und Versionen und referenzieren oder kopieren Sie Datensätze.',
        slug: 'user-guide/data',
      },
      {
        title: 'Daten und Modelle erstellen',
        description: 'Erstellen Sie Flüsse und Einheitsprozesse nach dem TIDAS-Schema, pflegen Sie Austausche samt quantitativer Referenz und verknüpfen Sie Prozesse zu einem berechenbaren Produktsystem.',
        slug: 'user-guide/create-my-data',
      },
      {
        title: 'LCIA berechnen und auswerten',
        description: 'Führen Sie Wirkungsabschätzungen für einzelne Prozesse oder Produktsysteme aus, prüfen Sie Klimawandel- und Ressourcenindikatoren und nutzen Sie gespeicherte Modellergebnisse weiter.',
        slug: 'user-guide/lcia',
      },
      {
        title: 'Prüfen und zusammenarbeiten',
        description: 'Reichen Sie fertige Datensätze zur Prüfung ein, bearbeiten Sie Rückmeldungen vor der Veröffentlichung und koordinieren Sie Entwürfe und Versionen in Team-Datenräumen.',
        slug: 'user-guide/data-review',
      },
    ],
    workflowsEyebrow: 'Nach Rolle und Werkzeug',
    workflowsTitle: 'Datenbankgrundlagen und Automatisierungs-Workflows',
    workflowsDescription:
      'Über den Web-Arbeitsbereich hinaus finden Forschung, Data Engineering und KI-gestützte Teams direkte Einstiege in Datenbankkonventionen, CLI-Abfragen, Remote-MCP und prüfbare Agent Skills.',
    workflowPaths: [
      {
        title: 'Datenbank und Methodik',
        description: 'Erfahren Sie mehr über offene und kommerzielle Datenbereiche, implizite regionale Versorgungsmixe, Versionierung, Zitierung und Datenbankvergleiche.',
        slug: 'database',
      },
      {
        title: 'CLI-Benutzerhandbuch',
        description: 'Installieren Sie @tiangong-lca/cli, melden Sie sich per Browser-OAuth an, führen Sie Leseabfragen aus und validieren Sie lokale Pakete.',
        slug: 'integration/cli',
      },
      {
        title: 'Remote-LCA-MCP',
        description: 'Verbinden Sie Claude Code, Codex und MCP-kompatible Assistenten über Standard-Browser-OAuth mit PKCE direkt mit TianGong LCA.',
        slug: 'integration/mcp-lca-remote',
      },
      {
        title: 'Agent-Skills-Handbuch',
        description: 'Installieren Sie eigenständige Skills zusammen mit der CLI für nachprüfbare Datensuche und strukturierte Aufgabenvorbereitung.',
        slug: 'integration/skills',
      },
    ],
    technicalLabel: 'Für Entwicklung und Betrieb',
    technicalPaths: [
      {
        title: 'Plattform mit externen Werkzeugen verbinden',
        description: 'Überblick über MCP, CLI, Agent Skills, OpenAPI und lokale tidas-Prüf- und Konvertierungswerkzeuge einschließlich Autorisierungsgrenzen.',
        slug: 'integration',
      },
      {
        title: 'Selbst hosten und mitentwickeln',
        description: 'Informationen zu Self-Hosting-Architektur, lokaler Entwicklungsumgebung, Prüfkommandos und Beitragsabläufen.',
        slug: 'deploy-and-dev',
      },
    ],
    platformAction: 'TianGong LCA öffnen',
    conceptMap: {
      ariaLabel: 'Konzeptkarte der Ökobilanz: Referenzdaten verbinden Prozessbeziehungen mit dem Produktsystem und den LCIA-Ergebnissen.',
      title: 'Konzeptkarte der Ökobilanz',
      referenceLabel: 'Referenzdaten',
      referenceItems: ['Prozessdaten', 'Elementarflüsse', 'Wirkungsmethoden'],
      relationsLabel: 'Prozessbeziehungen',
      relationItems: ['Material', 'Strom', 'Herstellung'],
      productSystemLabel: 'Produktsystem',
      resultsLabel: 'LCIA-Ergebnisse',
      impactLabels: ['Klimawandel', 'Ressourcennutzung'],
    },
  },
  fr: {
    eyebrow: 'TianGong LCA Docs · Plateforme ouverte d’analyse du cycle de vie',
    title: 'Trouvez des données, construisez des modèles et réalisez une ACV',
    description:
      'Documentation officielle de TianGong LCA, plateforme ouverte d’analyse du cycle de vie pour chercheurs, auteurs de données et développeurs. Des guides par tâche couvrent la recherche de données, la modélisation de procédés et de systèmes de produits, le calcul d’ACVI, la révision en équipe ainsi que les workflows CLI, MCP distant, Agent Skills et tidas.',
    primary: 'Effectuer les premières étapes',
    secondary: 'Parcourir les guides',
    pathsEyebrow: 'Guides par tâche',
    pathsTitle: 'Commencez par la tâche à accomplir',
    pathsDescription: 'Choisissez une tâche pour accéder directement aux étapes, aux repères d’interface et aux contrôles de résultat.',
    openGuide: 'Ouvrir le guide',
    paths: [
      {
        title: 'Trouver et utiliser des données',
        description: 'Recherchez des procédés, flux, méthodes d’impact et sources dans les espaces ouverts et d’équipe, vérifiez les métadonnées et la version, puis référencez ou copiez les enregistrements.',
        slug: 'user-guide/data',
      },
      {
        title: 'Créer des données et des modèles',
        description: 'Créez des flux et procédés unitaires structurés selon TIDAS, configurez les échanges et la référence quantitative, puis reliez les procédés en un système de produit calculable.',
        slug: 'user-guide/create-my-data',
      },
      {
        title: 'Calculer et interpréter l’ACVI',
        description: 'Lancez l’évaluation des impacts sur un procédé ou un système complet, analysez les indicateurs climat et ressources et réutilisez les résultats enregistrés.',
        slug: 'user-guide/lcia',
      },
      {
        title: 'Réviser et collaborer',
        description: 'Soumettez vos jeux de données à révision, intégrez les retours avant publication et coordonnez brouillons partagés et versions au sein des espaces d’équipe.',
        slug: 'user-guide/data-review',
      },
    ],
    workflowsEyebrow: 'Par rôle et par outil',
    workflowsTitle: 'Base de données et workflows d’automatisation',
    workflowsDescription:
      'Au-delà de l’espace web, chercheurs, ingénieurs données et équipes assistées par IA peuvent accéder directement aux conventions de base de données, aux requêtes CLI, au serveur MCP distant ou aux Agent Skills vérifiables.',
    workflowPaths: [
      {
        title: 'Base de données et méthodologie',
        description: 'Comprenez le périmètre des données ouvertes et commerciales, le routage régional implicite, les règles de version et citation ainsi que la comparabilité entre bases.',
        slug: 'database',
      },
      {
        title: 'Guide utilisateur CLI',
        description: 'Installez @tiangong-lca/cli, connectez-vous via OAuth dans le navigateur, exécutez des requêtes en lecture seule et validez des paquets locaux.',
        slug: 'integration/cli',
      },
      {
        title: 'MCP LCA distant',
        description: 'Connectez Claude Code, Codex et les assistants compatibles MCP à TianGong LCA via OAuth navigateur et PKCE.',
        slug: 'integration/mcp-lca-remote',
      },
      {
        title: 'Guide Agent Skills',
        description: 'Installez des Skills autonomes avec la CLI pour exécuter des tâches de recherche et de préparation vérifiables aux limites explicites.',
        slug: 'integration/skills',
      },
    ],
    technicalLabel: 'Guides pour le développement et l’exploitation',
    technicalPaths: [
      {
        title: 'Connecter la plateforme à des outils externes',
        description: 'Comparez MCP, CLI, Agent Skills, OpenAPI et les outils locaux tidas de validation et conversion, avec leurs limites d’autorisation.',
        slug: 'integration',
      },
      {
        title: 'Auto-héberger la plateforme et contribuer',
        description: 'Découvrez l’architecture d’auto-hébergement, l’environnement local, les commandes de validation et la contribution open source.',
        slug: 'deploy-and-dev',
      },
    ],
    platformAction: 'Ouvrir TianGong LCA',
    conceptMap: {
      ariaLabel: 'Carte conceptuelle de l’ACV : les données de référence relient les relations entre procédés au système de produit et aux résultats d’ACVI.',
      title: 'Carte conceptuelle de l’ACV',
      referenceLabel: 'Données de référence',
      referenceItems: ['Données de procédé', 'Flux élémentaires', 'Méthodes d’impact'],
      relationsLabel: 'Relations de procédé',
      relationItems: ['Matière', 'Électricité', 'Fabrication'],
      productSystemLabel: 'Système de produit',
      resultsLabel: 'Résultats ACVI',
      impactLabels: ['Changement climatique', 'Ressources'],
    },
  },
};

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <path d="M8 5H5.75A1.75 1.75 0 0 0 4 6.75v7.5A1.75 1.75 0 0 0 5.75 16h7.5A1.75 1.75 0 0 0 15 14.25V12M11 4h5v5m0-5-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DocsHome({ lang }: { lang: string }) {
  const language: Language = lang in copy ? (lang as Language) : 'en';
  const content = copy[language];
  const sharedLayoutOptions = baseOptions(language);
  const homeLayoutOptions = {
    ...sharedLayoutOptions,
    links: [
      ...(sharedLayoutOptions.links ?? []),
      {
        type: 'button' as const,
        text: (
          <span className="inline-flex items-center gap-1.5">
            {content.platformAction}
            <ExternalLinkIcon />
          </span>
        ),
        url: 'https://lca.tiangong.earth/',
        secondary: true,
        external: true,
        active: 'none' as const,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd(language)).replace(/</g, '\\u003c'),
        }}
      />
      <HomeLayout {...homeLayoutOptions}>
        <div className="min-w-0 max-w-full flex-1 overflow-clip text-fd-foreground">
          <section className="border-b border-fd-border bg-fd-background" data-hero-signature="lca-concept-map">
            <div className="atlas-shell grid min-h-[40rem] grid-cols-[minmax(0,1fr)_minmax(28rem,1fr)] items-center gap-[clamp(2rem,4vw,4rem)] py-[clamp(4.5rem,8vw,7rem)] max-[68rem]:grid-cols-1 max-[40rem]:min-h-0 max-[40rem]:gap-12 max-[40rem]:py-12">
              <div className="min-w-0 max-w-[38rem] max-[68rem]:max-w-[48rem]" data-hero-copy>
                <p className="docs-eyebrow">{content.eyebrow}</p>
                <h1 className="m-0 max-w-[14ch] text-[clamp(2.5rem,4.2vw,4rem)] leading-[1.08] font-[560] tracking-[-0.045em] text-balance max-[40rem]:max-w-full max-[40rem]:text-[clamp(2.2rem,10vw,2.8rem)] max-[40rem]:tracking-[-0.04em]" data-controlled-title>
                  {content.titleLines
                    ? content.titleLines.map((line) => <span className="block whitespace-nowrap" data-title-line key={line}>{line}</span>)
                    : content.title}
                </h1>
                <p className="mt-6 mb-0 max-w-[39rem] text-[clamp(1rem,1.35vw,1.125rem)] leading-[1.7] text-fd-muted-foreground">
                  {content.description}
                </p>
                <div className="mt-8 flex flex-wrap gap-2 max-[40rem]:flex-col max-[40rem]:items-stretch">
                  <Link
                    className={`${buttonVariants({ variant: 'primary' })} min-h-12 min-w-[11.5rem] justify-between rounded-[2px] px-4 py-3 text-sm font-medium transition-colors duration-100 hover:bg-[#481c53] active:bg-[#35123e] dark:hover:bg-[#dabdff] dark:active:bg-[#eadbff] max-[40rem]:w-full`}
                    data-primary-action
                    href={`/${language}/docs/quick-start/`}
                  >
                    {content.primary}
                    <Arrow />
                  </Link>
                  <Link
                    className={`${buttonVariants({ variant: 'outline' })} min-h-12 min-w-[11.5rem] justify-between rounded-[2px] border-fd-border bg-transparent px-4 py-3 text-sm font-medium transition-colors duration-100 max-[40rem]:w-full`}
                    href={`/${language}/docs/user-guide/`}
                  >
                    {content.secondary}
                  </Link>
                </div>
              </div>

              <LcaConceptMap copy={content.conceptMap} />
            </div>
          </section>

          <section className="bg-fd-background pt-[clamp(3.5rem,5.5vw,5rem)] pb-[clamp(4.5rem,8vw,7rem)]">
            <div className="atlas-shell">
              <div className="mb-10 grid max-w-[48rem] gap-2.5">
                <p className="docs-eyebrow">{content.pathsEyebrow}</p>
                <h2 className="m-0 text-[clamp(2rem,3.5vw,3rem)] leading-[1.12] font-[520] tracking-[-0.035em] text-balance">
                  {content.pathsTitle}
                </h2>
                <p className="m-0 text-base leading-[1.65] text-fd-muted-foreground">{content.pathsDescription}</p>
              </div>
              <Cards className="grid-cols-4 gap-3 max-[68rem]:grid-cols-2 max-[40rem]:grid-cols-1">
                {content.paths.map((path) => (
                  <Card
                    className="grid min-h-56 min-w-0 grid-rows-[auto_1fr_auto] content-start gap-2.5 rounded-[2px] border-fd-border bg-fd-card p-5 text-inherit transition-colors duration-100 hover:border-fd-primary hover:bg-fd-accent max-[40rem]:min-h-48 [&_h3]:m-0 [&_h3]:text-lg [&_h3]:leading-[1.35] [&_h3]:font-semibold [&_h3]:tracking-[-0.02em] [&_p]:m-0! [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:text-fd-muted-foreground"
                    description={path.description}
                    href={`/${language}/docs/${path.slug}/`}
                    key={path.slug}
                    title={path.title}
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-fd-primary">
                      {content.openGuide}
                      <Arrow />
                    </span>
                  </Card>
                ))}
              </Cards>

              <section
                aria-labelledby="workflow-guides-title"
                className="mt-10 border-t border-fd-border pt-8"
                data-home-workflows="true"
              >
                <div className="mb-6 grid max-w-[48rem] gap-2">
                  <p className="docs-eyebrow mb-0!">{content.workflowsEyebrow}</p>
                  <h2
                    className="m-0 text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.2] font-[540] tracking-[-0.025em] text-balance"
                    id="workflow-guides-title"
                  >
                    {content.workflowsTitle}
                  </h2>
                  <p className="m-0 text-sm leading-[1.65] text-fd-muted-foreground">{content.workflowsDescription}</p>
                </div>
                <Cards className="grid-cols-4 gap-3 max-[68rem]:grid-cols-2 max-[40rem]:grid-cols-1">
                  {content.workflowPaths.map((path) => (
                    <Card
                      className="grid min-h-48 min-w-0 grid-rows-[auto_1fr_auto] content-start gap-2 rounded-[2px] border-fd-border bg-fd-card p-4 text-inherit transition-colors duration-100 hover:border-fd-primary hover:bg-fd-accent max-[40rem]:min-h-0 [&_h3]:m-0 [&_h3]:text-base [&_h3]:leading-[1.4] [&_h3]:font-semibold [&_h3]:tracking-[-0.015em] [&_p]:m-0! [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:text-fd-muted-foreground"
                      description={path.description}
                      href={`/${language}/docs/${path.slug}/`}
                      key={path.slug}
                      title={path.title}
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-fd-primary">
                        {content.openGuide}
                        <Arrow />
                      </span>
                    </Card>
                  ))}
                </Cards>
              </section>

              <section
                aria-labelledby="technical-guides-title"
                className="mt-10 border-t border-fd-border pt-6"
                data-home-technical
              >
                <h2
                  className="m-0 mb-3 text-base leading-6 font-semibold tracking-[-0.01em] text-fd-foreground"
                  id="technical-guides-title"
                >
                  {content.technicalLabel}
                </h2>
                <Cards className="grid-cols-2 gap-3 max-[40rem]:grid-cols-1 max-[40rem]:auto-rows-fr">
                  {content.technicalPaths.map((path) => (
                    <Card
                      className="grid min-h-32 min-w-0 grid-rows-[auto_1fr_auto] content-start gap-2 rounded-[2px] border-fd-border bg-fd-card p-4 text-inherit transition-colors duration-100 hover:border-fd-primary hover:bg-fd-accent max-[40rem]:min-h-0 [&_h3]:m-0 [&_h3]:text-base [&_h3]:leading-[1.4] [&_h3]:font-semibold [&_h3]:tracking-[-0.015em] [&_p]:m-0! [&_p]:text-sm [&_p]:leading-[1.55] [&_p]:text-fd-muted-foreground"
                      data-home-technical-link
                      description={path.description}
                      href={`/${language}/docs/${path.slug}/`}
                      key={path.slug}
                      title={path.title}
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-medium text-fd-primary">
                        {content.openGuide}
                        <Arrow />
                      </span>
                    </Card>
                  ))}
                </Cards>
              </section>
            </div>
          </section>
        </div>
      </HomeLayout>
      <SiblingSitesFooter lang={language} />
    </>
  );
}
