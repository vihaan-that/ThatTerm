export type ObjectId =
  | 'laptop'
  | 'playthat'
  | 'eeg'
  | 'research'
  | 'obsidian'
  | 'aitalk'
  | 'origin'
  | 'making'
  | 'mind'
  | 'myth'
  | 'riding'
  | 'archive'
  | 'letters'
  | 'poster'
  | 'lantern'
  | 'record';

/** `src` is relative to public/assets; resolve it with asset(). */
export interface AssetRef {
  src: string;
  alt: string;
}

export interface Link {
  label: string;
  href: string;
}

export interface StageObject {
  id: ObjectId;
  /** What the thing is, shown on hover and in the index. */
  name: string;
  /** What its panel is about. */
  title: string;
  /** At most two, about 40 words together. */
  balloons: string[];
  stat: string;
  items?: string[];
  art?: AssetRef;
  action?: Link;
  /** Easter egg: not counted in "found n / 13". */
  hidden?: true;
}

export interface Project {
  /** Same id as the object that opens it. */
  id: ObjectId;
  title: string;
  oneLiner: string;
  tags: string[];
  href?: string;
  private?: true;
  lead?: true;
}

export interface BackIssue {
  title: string;
  year: number;
  oneLiner: string;
}

export interface Issue {
  meta: { title: string; description: string };
  cover: {
    name: string;
    tradeDress: { issue: string; date: string; price: string };
    coverLine: string;
    open: string;
    barcode: Link;
    art: AssetRef;
  };
  objects: StageObject[];
  /** Shown once all 13 counted objects are found. */
  secret: { title: string; balloons: string[] };
  characterSheet: { label: string; value: string }[];
  bio: string;
  now: { learning: string; reading: string; building: string };
  projects: Project[];
  bedriddenRiot: { featured: boolean };
  backIssues: BackIssue[];
  letters: {
    title: string;
    intro: string;
    links: Link[];
    nextIssue: string;
    colophon: string[];
  };
  terminal: {
    title: string;
    prompt: string;
    welcome: string;
    helpIntro: string;
    helpKeys: string;
    aboutMore: string;
    notFound: string;
    gotoUsage: string;
    opening: string;
    fetching: string;
    fetchFailed: string;
    /** Easter eggs: a canned line, and sometimes a page that opens with it. */
    replies: Record<
      'sudo' | 'whoami' | 'ls' | 'cd' | 'nvim',
      { text: string; href?: string }
    >;
  };
  notFound: { title: string; body: string; back: string };
  ui: {
    skipLink: string;
    index: string;
    found: string;
    /** Stamped on an object's panel the first time it is opened. */
    newFind: string;
    previous: string;
    next: string;
    close: string;
    openTerminal: string;
    toZine: string;
    toPunk: string;
    toPrint: string;
    to3d: string;
    /** While the stage is still on its way. */
    loading: string;
    privateProject: string;
    nextIssue: string;
  };
}
