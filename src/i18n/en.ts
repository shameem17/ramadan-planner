import type { Messages } from './bn'

export const en: Messages = {
  appName: 'Ramadan Companion',
  skipToContent: 'Skip to content',
  mainNav: 'Main menu',
  offline: 'You are offline.',
  nav: {
    home: 'Today', tracker: 'Tracker', planner: 'Planner', quran: 'Quran', prayer: 'Prayer', hadith: 'Hadith',
    duas: 'Duas', progress: 'Progress', settings: 'Settings', more: 'More',
  },
  hijriMonths: [
    'Muharram', 'Safar', "Rabiʻ al-Awwal", "Rabiʻ al-Thani", 'Jumada al-Ula', 'Jumada al-Thani',
    'Rajab', "Shaʻban", 'Ramadan', 'Shawwal', "Dhu al-Qaʻdah", 'Dhu al-Hijjah',
  ],
  crash: { title: 'Something went wrong', body: 'Reload the page. Your data was not deleted.', retry: 'Reload' },
}
