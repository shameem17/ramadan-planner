// Shell vocabulary. Screen copy lives beside its screen as tx('বাংলা', 'English').
export const bn = {
  appName: 'রমজান সঙ্গী',
  skipToContent: 'মূল অংশে যান',
  mainNav: 'প্রধান মেনু',
  offline: 'আপনি এখন অফলাইনে আছেন।',
  nav: {
    home: 'আজ', tracker: 'আমল', planner: 'পরিকল্পনা', quran: 'কুরআন', prayer: 'নামাজ', hadith: 'হাদিস',
    duas: 'দোয়া', progress: 'অগ্রগতি', settings: 'সেটিংস', more: 'আরও',
  },
  hijriMonths: [
    'মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি',
    'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ',
  ],
  crash: { title: 'কিছু একটা ভুল হয়েছে', body: 'পাতাটি আবার লোড করুন। আপনার তথ্য মুছে যায়নি।', retry: 'আবার লোড করুন' },
}

export type Messages = typeof bn
