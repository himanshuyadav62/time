export type ChapterItem = {
  href: string;
  id: string;
  num: string;
  title: string;
  short: string;
  summary: string;
};

export type ActGroup = {
  id: string;
  roman: string;
  title: string;
  href: string;
  chapters: ChapterItem[];
};

export const ACTS: ActGroup[] = [
  {
    id: 'act-1',
    roman: 'I',
    title: 'The Human Span',
    href: '#life',
    chapters: [
      {
        href: '#life',
        id: 'life',
        num: '01',
        title: 'A Human Life',
        short: 'Human Life',
        summary: 'Five chapters from first steps to elder return',
      },
      {
        href: '#beauty',
        id: 'beauty',
        num: '02',
        title: 'Beauty & Fame',
        short: 'Beauty & Fame',
        summary: 'Four celebrated lives photographed decades apart',
      },
      {
        href: '#subjective-time',
        id: 'subjective-time',
        num: '03',
        title: 'Why Years Feel Faster',
        short: 'Subjective Time',
        summary: 'Proportional time and why novelty stretches memory',
      },
      {
        href: '#perspective',
        id: 'perspective',
        num: '04',
        title: 'Age & Perspective',
        short: 'Perspective',
        summary: 'One word seen across four decades — and the quiet witness',
      },
    ],
  },
  {
    id: 'act-2',
    roman: 'II',
    title: 'Scripts & Mind',
    href: '#cultures',
    chapters: [
      {
        href: '#cultures',
        id: 'cultures',
        num: '05',
        title: 'Around the World',
        short: 'Cultures',
        summary: 'How ideals of beauty and status invert across borders',
      },
      {
        href: '#conditioning',
        id: 'conditioning',
        num: '06',
        title: 'Borrowed or Yours?',
        short: 'Conditioning',
        summary: 'Inherited scripts, Kabir & Vedanta, and the Desire X-Ray',
      },
      {
        href: '#clock-mind',
        id: 'clock-mind',
        num: '07',
        title: 'Clock Time vs. Mind Time',
        short: 'Two Clocks',
        summary: 'How yesterday and tomorrow shrink the present moment',
      },
      {
        href: '#postponed',
        id: 'postponed',
        num: '08',
        title: 'The Postponed Life Machine',
        short: 'Postponed Life',
        summary: 'Why the “once I reach X” horizon keeps moving forward',
      },
    ],
  },
  {
    id: 'act-3',
    roman: 'III',
    title: 'Zooming Out',
    href: '#world',
    chapters: [
      {
        href: '#world',
        id: 'world',
        num: '09',
        title: 'World: Then & Now',
        short: 'World Now',
        summary: 'A century of acceleration, zoomed out to a pale blue dot',
      },
      {
        href: '#planets',
        id: 'planets',
        num: '10',
        title: 'Planets & Deep Time',
        short: 'Planets',
        summary: 'Solar evolution and your exact age across eight worlds',
      },
      {
        href: '#cosmic',
        id: 'cosmic',
        num: '11',
        title: 'Cosmic Calendar',
        short: 'Cosmic Year',
        summary: '13.8 billion years scaled onto one 365-day year',
      },
      {
        href: '#impermanence',
        id: 'impermanence',
        num: '12',
        title: 'The Potter’s Wheel',
        short: 'Impermanence',
        summary: 'Kabir, Anicca, and four tactile plates of transience',
      },
    ],
  },
  {
    id: 'act-4',
    roman: 'IV',
    title: 'Returning to Today',
    href: '#weeks',
    chapters: [
      {
        href: '#weeks',
        id: 'weeks',
        num: '13',
        title: 'Life in Weeks',
        short: 'Life in Weeks',
        summary: '4,680 squares of a life and visits left with parents',
      },
      {
        href: '#goals',
        id: 'goals',
        num: '14',
        title: 'Goals & Dreams',
        short: 'Goals',
        summary: 'What a good ordinary day means at each age',
      },
      {
        href: '#habits',
        id: 'habits',
        num: '15',
        title: 'Habits & Trade-offs',
        short: 'Habits',
        summary: 'Daily seeds vs. silent leaks across twenty years',
      },
      {
        href: '#witness',
        id: 'witness',
        num: '16',
        title: 'Witness Mode (Sakshi)',
        short: 'Witness Mode',
        summary: 'Sixty seconds watching thoughts drift like clouds',
      },
      {
        href: '#letter',
        id: 'letter',
        num: '17',
        title: 'Letter to Future You',
        short: 'Future Letter',
        summary: 'A sealed private note for the person you are becoming',
      },
      {
        href: '#today',
        id: 'today',
        num: '18',
        title: 'What About Today?',
        short: 'Today',
        summary: 'Breaking tomorrow’s loop with one small honest act',
      },
    ],
  },
];

export const ALL_CHAPTERS: ChapterItem[] = ACTS.flatMap((a) => a.chapters);
