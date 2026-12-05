/** Widely observed dates, by calculated Hijri month and day. Moon sighting decides the actual day. */
const EVENTS: Record<string, [string, string]> = {
  '1-1': ['হিজরি নববর্ষ', 'Islamic new year'],
  '1-10': ['আশুরা', 'Ashura'],
  '9-1': ['রমজান শুরু', 'Ramadan begins'],
  '10-1': ['ঈদুল ফিতর', 'Eid al-Fitr'],
  '12-9': ['আরাফার দিন', 'Day of Arafah'],
  '12-10': ['ঈদুল আজহা', 'Eid al-Adha'],
}

export const hijriEvent = (month: number, day: number): [string, string] | undefined => EVENTS[`${month}-${day}`]
