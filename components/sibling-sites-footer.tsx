import { Card, Cards } from 'fumadocs-ui/components/card';
import { siblingSites } from '@/lib/metadata';

type Language = 'zh' | 'en' | 'de' | 'fr';
type SiblingId = 'portal' | 'prism' | 'tidas' | 'pcr' | 'lcdn';

interface SiblingEntryCopy {
  title: string;
  description: string;
}

interface SiblingFooterCopy {
  eyebrow: string;
  title: string;
  description: string;
  openSite: string;
  attribution: string;
  entries: Record<SiblingId, SiblingEntryCopy>;
}

const copy: Record<Language, SiblingFooterCopy> = {
  zh: {
    eyebrow: '天工计划站点生态',
    title: '探索天工 LCA 相关站点',
    description:
      '天工 LCA 文档负责平台使用、建模流程、CLI/MCP/Agent Skills 集成与私有部署指南。如需检索公开数据集，请前往天工 LCA 数据库指南；如需系统学习 LCA 方法论，请前往天工 LCA 知识库。',
    openSite: '访问站点',
    attribution: '天工 LCA 文档 · 天工计划（TianGong Initiative）',
    entries: {
      portal: {
        title: '天工 LCA 数据库指南',
        description: '浏览开放 LCA 数据库说明、公开过程与基本流目录，并按产品类别与地理区域检索背景数据集。',
      },
      prism: {
        title: '天工 LCA 知识库',
        description: '系统阅读 LCA 方法论、系统边界、背景数据库演变比较与 LCIA 概念专著，夯实建模理论基础。',
      },
      tidas: {
        title: 'TIDAS — 天工数据系统',
        description: '查阅基于 JSON Schema 的开源 LCA 数据格式、核心对象关系、字段语义与校验规范。',
      },
      pcr: {
        title: '天工 PCR',
        description: '查阅按行业分类的产品类别规则（PCR）、功能单位定义、核算边界与行业数据制备要求。',
      },
      lcdn: {
        title: '天工生命周期数据网络（LCDN）',
        description: '访问兼容 ILCD 标准的开放生命周期数据分发节点，支持跨节点检索与标准数据包交换。',
      },
    },
  },
  en: {
    eyebrow: 'TianGong Initiative ecosystem',
    title: 'Explore the TianGong LCA site group',
    description:
      'TianGong LCA Docs covers platform workflows, modelling, CLI/MCP/Agent Skills integrations, and deployment. Use the Portal LCA database guide to browse public datasets, and the Prism Knowledge Base for systematic LCA methodology.',
    openSite: 'Visit site',
    attribution: 'TianGong LCA Docs · TianGong Initiative',
    entries: {
      portal: {
        title: 'TianGong LCA — LCA Database Guide',
        description: 'Browse the public LCA database guide and open catalog of processes and elementary flows by product and geography.',
      },
      prism: {
        title: 'TianGong LCA Knowledge Base',
        description: 'Read systematic LCA methodology, system boundaries, background database comparisons, and LCIA concept chapters.',
      },
      tidas: {
        title: 'TIDAS — TianGong Data System',
        description: 'Inspect the open JSON Schema LCA data specification, core object relationships, field semantics, and validation rules.',
      },
      pcr: {
        title: 'TianGong PCR',
        description: 'Explore Product Category Rules (PCR), sector-specific system boundaries, functional units, and data-production rules.',
      },
      lcdn: {
        title: 'TianGong Life Cycle Data Network (LCDN)',
        description: 'Access the public ILCD-compatible life cycle data distribution node for open dataset discovery and exchange.',
      },
    },
  },
  de: {
    eyebrow: 'TianGong-Initiative',
    title: 'Weitere Websites im TianGong-LCA-Ökosystem',
    description:
      'TianGong LCA Docs behandelt Plattform-Workflows, Modellierung, CLI/MCP/Agent Skills und Betrieb. Für den öffentlichen Datenkatalog nutzen Sie den LCA-Datenbank-Leitfaden im Portal, für allgemeine Ökobilanzmethodik die Wissensbasis Prism.',
    openSite: 'Website öffnen',
    attribution: 'TianGong LCA Docs · TianGong Initiative',
    entries: {
      portal: {
        title: 'TianGong LCA — LCA-Datenbank',
        description: 'Öffentlicher LCA-Datenbank-Leitfaden und offener Katalog für Prozesse und Elementarflüsse nach Produkt und Region.',
      },
      prism: {
        title: 'TianGong LCA Knowledge Base (Englisch)',
        description: 'Systematische LCA-Methodik, Systemgrenzen, Datenbankvergleiche und LCIA-Grundlagen auf Englisch.',
      },
      tidas: {
        title: 'TIDAS — TianGong Data System',
        description: 'Offene JSON-Schema-Spezifikation für Ökobilanzdaten, Objektbeziehungen, Feldsemantik und Validierungsregeln.',
      },
      pcr: {
        title: 'TianGong PCR (Englisch)',
        description: 'Produktkategorieregeln (PCR), branchenspezifische Systemgrenzen und Anforderungen an die Datenerstellung auf Englisch.',
      },
      lcdn: {
        title: 'TianGong Life Cycle Data Network (LCDN)',
        description: 'Öffentlicher ILCD-kompatibler Datenknoten für Auffindbarkeit und Austausch von Ökobilanzdatensätzen.',
      },
    },
  },
  fr: {
    eyebrow: 'Écosystème TianGong Initiative',
    title: 'Explorer les sites de l’écosystème TianGong LCA',
    description:
      'TianGong LCA Docs couvre l’utilisation de la plateforme, la modélisation, les intégrations CLI/MCP/Agent Skills et le déploiement. Consultez le guide de la base de données ACV sur le portail pour parcourir les jeux publics et la base de connaissances Prism pour la méthodologie ACV.',
    openSite: 'Ouvrir le site',
    attribution: 'TianGong LCA Docs · TianGong Initiative',
    entries: {
      portal: {
        title: 'TianGong LCA — Base de données ACV',
        description: 'Guide public de la base de données ACV et catalogue ouvert de procédés et flux élémentaires par produit et zone géographique.',
      },
      prism: {
        title: 'TianGong LCA Knowledge Base (anglais)',
        description: 'Méthodologie ACV, frontières du système, comparaison des bases d’arrière-plan et concepts d’ACVI en anglais.',
      },
      tidas: {
        title: 'TIDAS — TianGong Data System',
        description: 'Spécification JSON Schema ouverte des données ACV, relations entre objets, sémantique des champs et règles de validation.',
      },
      pcr: {
        title: 'TianGong PCR (anglais)',
        description: 'Règles de catégorie de produit (PCR), frontières sectorielles et exigences de production de données en anglais.',
      },
      lcdn: {
        title: 'TianGong Life Cycle Data Network (LCDN)',
        description: 'Nœud public compatible ILCD pour la découverte et la distribution de jeux de données du cycle de vie.',
      },
    },
  },
};

function ExternalLinkIcon() {
  return (
    <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
      <path
        d="M8 5H5.75A1.75 1.75 0 0 0 4 6.75v7.5A1.75 1.75 0 0 0 5.75 16h7.5A1.75 1.75 0 0 0 15 14.25V12M11 4h5v5m0-5-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const cardClassName =
  'grid min-w-0 grid-rows-[auto_1fr_auto] content-start gap-2 rounded-[2px] border-fd-border bg-fd-card p-4 text-inherit transition-colors duration-100 hover:border-fd-primary hover:bg-fd-accent [&_h3]:m-0 [&_h3]:text-base [&_h3]:leading-[1.4] [&_h3]:font-semibold [&_h3]:tracking-[-0.015em] [&_p]:m-0! [&_p]:text-sm [&_p]:leading-[1.6] [&_p]:text-fd-muted-foreground';

export function SiblingSitesFooter({ lang }: { lang: string }) {
  const language: Language = lang in copy ? (lang as Language) : 'en';
  const content = copy[language];
  const sites = siblingSites(language);
  const primarySites = sites.filter((site) => site.id === 'portal' || site.id === 'prism');
  const referenceSites = sites.filter((site) => site.id !== 'portal' && site.id !== 'prism');

  return (
    <footer
      aria-labelledby="sibling-sites-title"
      className="border-t border-fd-border bg-fd-background py-[clamp(3rem,5vw,4.5rem)] text-fd-foreground"
      data-home-siblings="true"
    >
      <div className="atlas-shell">
        <div className="mb-8 grid max-w-[52rem] gap-2">
          <p className="docs-eyebrow mb-0!">{content.eyebrow}</p>
          <h2
            className="m-0 text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.2] font-[540] tracking-[-0.025em] text-balance"
            id="sibling-sites-title"
          >
            {content.title}
          </h2>
          <p className="m-0 text-sm leading-[1.65] text-fd-muted-foreground">{content.description}</p>
        </div>

        <Cards className="grid-cols-2 gap-3 max-[40rem]:grid-cols-1">
          {primarySites.map((site) => {
            const entry = content.entries[site.id];
            return (
              <Card
                className={cardClassName}
                data-home-sibling-link={site.id}
                description={entry.description}
                external
                href={site.href}
                key={site.id}
                title={entry.title}
              >
                <span className="inline-flex items-center justify-between gap-2 pt-1 text-xs font-medium text-fd-primary">
                  <span className="truncate">{site.host}</span>
                  <span className="inline-flex shrink-0 items-center gap-1">
                    {content.openSite}
                    <ExternalLinkIcon />
                  </span>
                </span>
              </Card>
            );
          })}
        </Cards>

        <Cards className="mt-3 grid-cols-3 gap-3 max-[52rem]:grid-cols-1">
          {referenceSites.map((site) => {
            const entry = content.entries[site.id];
            return (
              <Card
                className={cardClassName}
                data-home-sibling-link={site.id}
                description={entry.description}
                external
                href={site.href}
                key={site.id}
                title={entry.title}
              >
                <span className="inline-flex items-center justify-between gap-2 pt-1 text-xs font-medium text-fd-primary">
                  <span className="truncate">{site.host}</span>
                  <span className="inline-flex shrink-0 items-center gap-1">
                    {content.openSite}
                    <ExternalLinkIcon />
                  </span>
                </span>
              </Card>
            );
          })}
        </Cards>

        <p className="mt-8 mb-0 border-t border-fd-border pt-5 text-xs leading-5 text-fd-muted-foreground">
          {content.attribution}
        </p>
      </div>
    </footer>
  );
}
