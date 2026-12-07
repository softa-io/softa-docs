export type DocsMessages = {
  backToTop: string
  dark: string
  editPage: string
  feedback: string
  lastUpdated: string
  light: string
  searchEmptyResult: string
  searchError: string
  searchLoading: string
  searchPlaceholder: string
  system: string
  tocTitle: string
}

export type LocaleSwitchMessages = {
  buttonAria: string
  menuAria: string
}

export type RedirectMessages = {
  chooseLanguage: string
  jsRequired: string
  redirecting: string
}

export type NotFoundMessages = {
  aboutLabel: string
  backendLabel: string
  badge: string
  description: string
  docsLabel: string
  frontendLabel: string
  hint: string
  primaryLabel: string
  secondaryLabel: string
  title: string
}

export type SiteNavMessages = {
  aboutLabel: string
  docsLabel: string
  githubAria: string
  openApiHref: string
  openApiLabel: string
}

export type AppMessages = {
  docs: DocsMessages
  localeSwitch: LocaleSwitchMessages
  notFound: NotFoundMessages
  redirect: RedirectMessages
  siteNav: SiteNavMessages
}

export type HomeQuickLink =
  | { title: string; href: string }
  | { title: string; href: string; external: true }

export type HomeFeature = {
  icon: string
  title: string
  desc: string
}

/** One field of the sample model typed out in the homepage live demo. */
export type HomeDemoField = {
  /** Java field name; also selects the Java/JSON type in `LiveDemo.tsx`. */
  name: 'employeeId' | 'amount' | 'spendDate' | 'status'
  label: string
  sample: string
  rows: [string, string, string]
}

export type HomeMessages = {
  hero: {
    h1: string
    h2: string
    lead: string
    primaryCta: string
    demoCta: string
  }
  factory: {
    aria: string
    foundation: string
    metadata: string
    modelTagline: string
    output: [string, string]
    stations: { ui: string; api: string; flow: string }
    formLabels: [string, string, string]
    flowNodes: [string, string, string, string]
    moreEndpoints: string
  }
  demo: {
    eyebrow: string
    title: string
    titleEm: string
    desc: string
    file: string
    replay: string
    cards: { form: string; table: string; api: string; flow: string }
    updated: string
    waitingField: string
    waitingModel: string
    waitingStatus: string
    modelName: string
    fields: [HomeDemoField, HomeDemoField, HomeDemoField, HomeDemoField]
    flowNodes: [string, string, string, string]
    flowRule: string
    moreEndpoints: string
    done: string
    status: { api: string; view: string; flow: string; abac: string; audit: string }
    afterCta: string
  }
  features: {
    title: string
    subtitle: string
    items: HomeFeature[]
  }
  closing: {
    title: string
    desc: string
    primaryCta: string
    secondaryCta: string
    linksTitle: string
    links: HomeQuickLink[]
  }
}

export type MessagesByNamespace = {
  app: AppMessages
  home: HomeMessages
}
