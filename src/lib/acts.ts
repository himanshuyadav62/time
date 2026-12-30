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
    title: 'Life & Faces',
    href: '#life',
    chapters: [
      {
        href: '#life',
        id: 'life',
        num: '01',
        title: 'A Human Life',
        short: 'Human Life',
        summary: 'Five chapters from first steps to final grace',
      },
      {
        href: '#beauty',
        id: 'beauty',
        num: '02',
        title: 'Beauty & Fame',
        short: 'Beauty & Fame',
        summary: 'Four celebrated lives photographed decades apart',
      },
    ],
  },
  {
    id: 'act-2',
    roman: 'II',
    title: 'Culture & Mind',
    href: '#cultures',
    chapters: [
      {
        href: '#cultures',
        id: 'cultures',
        num: '03',
        title: 'Around the World',
        short: 'Cultures',
        summary: 'How ideals of beauty and status invert across borders',
      },
      {
        href: '#perspective',
        id: 'perspective',
        num: '04',
        title: 'Age & Perspective',
        short: 'Perspective',
        summary: 'One word seen through four different decades',
      },
      {
        href: '#conditioning',
        id: 'conditioning',
        num: '05',
        title: 'Borrowed or Yours?',
        short: 'Conditioning',
        summary: 'Spotting inherited scripts and quiet self-inquiry',
      },
    ],
  },
  {
    id: 'act-3',
    roman: 'III',
    title: 'Choices & Scale',
    href: '#goals',
    chapters: [
      {
        href: '#goals',
        id: 'goals',
        num: '06',
        title: 'Goals & Dreams',
        short: 'Goals',
        summary: 'How a good ordinary day transforms with age',
      },
      {
        href: '#habits',
        id: 'habits',
        num: '07',
        title: 'Habits',
        short: 'Habits',
        summary: 'Tiny daily repetitions multiplied across twenty years',
      },
      {
        href: '#planets',
        id: 'planets',
        num: '08',
        title: 'Planets & Deep Time',
        short: 'Planets',
        summary: 'Solar evolution and your age across eight worlds',
      },
      {
        href: '#world',
        id: 'world',
        num: '09',
        title: 'World: Then & Now',
        short: 'World Now',
        summary: 'A century of acceleration, zoomed out to a pale blue dot',
      },
    ],
  },
  {
    id: 'act-4',
    roman: 'IV',
    title: 'Cosmos & You',
    href: '#weeks',
    chapters: [
      {
        href: '#weeks',
        id: 'weeks',
        num: '10',
        title: 'Life in Weeks',
        short: 'Life in Weeks',
        summary: '4,680 squares of a life and time left with parents',
      },
      {
        href: '#cosmic',
        id: 'cosmic',
        num: '11',
        title: 'Cosmic Calendar',
        short: 'Cosmic Year',
        summary: '13.8 billion years scaled onto one calendar year',
      },
      {
        href: '#letter',
        id: 'letter',
        num: '12',
        title: 'Letter to Future You',
        short: 'Future Letter',
        summary: 'A private note sealed for the person you are becoming',
      },
      {
        href: '#today',
        id: 'today',
        num: '13',
        title: 'What About Today?',
        short: 'Today',
        summary: 'One small, real commitment for right now',
      },
    ],
  },
];

export const ALL_CHAPTERS: ChapterItem[] = ACTS.flatMap((a) => a.chapters);
