type Text = [bangla: string, english: string]

/** Every host the app can contact. A test keeps this in step with the Content-Security-Policy. */
export const NETWORK_SOURCES: Array<{ host: string; when: Text; sees: Text }> = [
  { host: 'quranenc.com', when: ['আগে সংরক্ষণ না থাকা সূরা খুললে (পারা পড়ার সময়ও), এবং অনুবাদের নতুন সংস্করণ আছে কি না দেখতে', 'Opening a surah not yet saved (also while reading a juz), and checking for a newer translation version'], sees: ['কোন সূরা', 'Which surah'] },
  { host: 'api.alquran.cloud', when: ['QuranEnc না পাওয়া গেলে বিকল্প হিসেবে', 'Fallback when QuranEnc fails'], sees: ['কোন সূরা', 'Which surah'] },
  { host: 'cdn.jsdelivr.net', when: ['সংরক্ষণ না থাকা হাদিস অধ্যায় খুললে, বা খোঁজার জন্য গ্রন্থ সংরক্ষণ করলে', 'Opening a hadith chapter not yet saved, or saving a collection for searching'], sees: ['কোন গ্রন্থ ও অধ্যায়', 'Which book and chapter'] },
  { host: 'raw.githubusercontent.com', when: ['jsDelivr না পাওয়া গেলে বিকল্প হিসেবে', 'Fallback when jsDelivr fails'], sees: ['কোন গ্রন্থ ও অধ্যায়', 'Which book and chapter'] },
  { host: 'cdn.islamic.network', when: ['আপনি তিলাওয়াত চালালে বা ডাউনলোড করলে', 'When you play or download a recitation'], sees: ['কোন ক্বারি, সূরা বা আয়াত', 'Which reciter, surah or ayah'] },
]

export const PRIVACY_SECTIONS: Array<{ title: Text; items: Text[] }> = [
  {
    title: ['আমরা যা করি না', 'What this app does not do'],
    items: [
      ['কোনো অ্যাকাউন্ট, নিজস্ব সার্ভার বা ক্লাউড ডেটাবেস নেই।', 'No accounts, no server of its own, no cloud database.'],
      ['কোনো অ্যানালিটিক্স, টেলিমেট্রি, বিজ্ঞাপন, ট্র্যাকিং পিক্সেল বা ক্র্যাশ রিপোর্ট পাঠানো নেই।', 'No analytics, telemetry, ads, tracking pixels or crash reporting.'],
      ['অ্যাপ কোনো কুকি তৈরি করে না।', 'The app sets no cookies.'],
      ['আপনার লেখা বা রেকর্ড কোনো অনুরোধের সাথে পাঠানো হয় না।', 'Nothing you write or record is sent with any request.'],
    ],
  },
  {
    title: ['কোন তথ্য কোথায় থাকে', 'What is stored where'],
    items: [
      ['IndexedDB “ramadan-personal”: রোজা, নামাজ, কুরআন পাঠ, আমল, অভ্যাস, লক্ষ্য, দিনলিপি, পরিকল্পনা, বুকমার্ক, শেষ পড়া আয়াত, খতম ও নির্বাচিত অবস্থান।', 'IndexedDB “ramadan-personal”: fasting, salah, Quran reading, worship, habits, goals, journal, plans, bookmarks, last-read ayah, khatam and chosen location.'],
      ['IndexedDB “ramadan-content”: নামানো সূরা ও হাদিস। এ থেকে বোঝা যায় আপনি কী পড়েছেন।', 'IndexedDB “ramadan-content”: downloaded surahs and hadith. This shows what you have read.'],
      ['LocalStorage “rc-preferences”: ভাষা, থিম, লেখার আকার, ক্বারি, হিসাব পদ্ধতি ইত্যাদি।', 'LocalStorage “rc-preferences”: language, theme, text size, reciter, calculation method and the like.'],
      ['Cache Storage: অ্যাপের নিজের ফাইল ও সঙ্গে দেওয়া ইসলামি বিষয়বস্তু। অন্য সাইটের উত্তর, অডিও বা আপনার তথ্য এখানে রাখা হয় না।', 'Cache Storage: the app’s own files and bundled Islamic content. No responses from other sites, no audio and none of your records.'],
      ['এগুলো এনক্রিপ্ট করা নয়। এই ডিভাইস ও ব্রাউজার প্রোফাইল যে ব্যবহার করতে পারে, সে দেখতে পারে।', 'None of it is encrypted. Anyone who can use this device and browser profile can see it.'],
    ],
  },
  {
    title: ['অবস্থান', 'Location'],
    items: [
      ['অবস্থান চাওয়া হয় শুধু আপনি বোতাম চাপলে। প্রায় ১ কিমি পর্যন্ত গোল করে শুধু ডিভাইসে রাখা হয়; হিসাব ডিভাইসেই হয়।', 'Location is requested only when you press the button. It is rounded to about 1 km, kept on the device, and calculations happen there.'],
      ['অবস্থান নির্ণয় করতে আপনার ব্রাউজার বা অপারেটিং সিস্টেম নিজের সেবা ব্যবহার করতে পারে। শহর বেছে নিলে তা লাগে না।', 'Your browser or operating system may use its own location service to find you. Choosing a city avoids this.'],
    ],
  },
  {
    title: ['যা এই অ্যাপের নিয়ন্ত্রণের বাইরে', 'Outside this app’s control'],
    items: [
      ['যে সার্ভার থেকে অ্যাপটি আসে, সে আপনার আইপি ঠিকানা ও কোন ফাইল চাওয়া হলো তা লগ করতে পারে।', 'Whoever hosts the app can log your IP address and which files were requested.'],
      ['ব্রাউজার ইতিহাসে অ্যাপের পাতার ঠিকানা থাকে, যেমন কোন তারিখ বা হাদিস অনুসন্ধানের শব্দ। ব্রাউজার সিঙ্ক চালু থাকলে তা অন্য ডিভাইসেও যেতে পারে।', 'Browser history keeps page addresses, such as a date or your hadith search words. Browser sync may copy history to other devices.'],
      ['ব্রাউজার এক্সটেনশন, পৃষ্ঠা অনুবাদ, কিবোর্ড অ্যাপ বা ডিভাইস ব্যাকআপ পাতার লেখা পড়তে বা কপি করতে পারে।', 'Browser extensions, page translation, keyboard apps or device backups may read or copy what is on screen.'],
      ['ব্যাকআপ, PDF রিপোর্ট ও কপি করা লেখা অ্যাপের বাইরে চলে যায়; সেগুলো আপনাকেই রক্ষা করতে হবে।', 'Backup files, PDF reports and copied text leave the app; protecting them is up to you.'],
      ['একই ঠিকানার (origin) অন্য কোনো পাতা থাকলে তা এই তথ্য পড়তে পারে। অ্যাপটি নিজস্ব ডোমেইনে রাখা উচিত।', 'Other pages on the same web address (origin) could read this data. The app should be hosted on its own domain.'],
    ],
  },
  {
    title: ['আপনার নিয়ন্ত্রণ', 'Your controls'],
    items: [
      ['সেটিংস থেকে JSON ব্যাকআপ নামানো ও ফিরিয়ে আনা যায়।', 'Download and restore a JSON backup in Settings.'],
      ['“সব তথ্য মুছুন” রেকর্ড, সেটিংস ও নামানো বিষয়বস্তু মোছে। অ্যাপের নিজের ফাইল থেকে যায়।', '“Delete all data” removes records, settings and downloaded content. The app’s own files remain.'],
      ['ব্রাউজারের সাধারণ HTTP ক্যাশে আগে আনা টেক্সট বা অডিও থাকতে পারে; অ্যাপ তা মুছতে পারে না। ব্রাউজারের সাইট ডেটা ও ক্যাশে মুছলে সব যায়।', 'The browser’s ordinary HTTP cache may keep fetched text or audio, which the app cannot erase. Clearing the browser’s site data and cache removes everything.'],
    ],
  },
]
