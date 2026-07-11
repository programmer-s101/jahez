/**
 * Jahez List PWA - IndexedDB wrapper
 * Simple DB layer without external dependencies to store lists and base64 images.
 */

const DB_NAME = 'JahezListDB';
const DB_VERSION = 1;
const STORE_NAME = 'jahez_data';

const DEFAULT_DATA = {
  welcomeDetails: { names: '', date: '' },
  pages: [
    {
      id: "page_1",
      dateCreated: Date.now(),
      items: [
        { en: "Quran Sharif with Janamaz, Rehal & Cover", qty: "1", ur: "قرآن شریف معہ جائے نماز ، رحل اور غلاف" },
        { en: "Gold [Jewellery]", qty: "2 Tola", ur: "سونے کے زیورات" },
        { en: "Silver / Chandi", qty: "1 Set", ur: "چاندی کے زیورات" },
        { en: "Bed + Mattress", qty: "1 Complete Set", ur: "پلنگ معہ بستر" },
        { en: "Showcase", qty: "1", ur: "شوکیس" },
        { en: "Dressing Table", qty: "1", ur: "ڈریسنگ ٹیبل" },
        { en: "Mailaydan", qty: "1", ur: "میلے دان" },
        { en: "Almari", qty: "1", ur: "الماری" },
        { en: "Hand watch", qty: "1", ur: "دستی گھڑی" },
        { en: "Refrigerator", qty: "1", ur: "ریفریجریٹر" },
        { en: "Washing machine", qty: "1", ur: "واشنگ مشین" },
        { en: "Air cooler", qty: "1", ur: "ائیر کولر" },
        { en: "Iron", qty: "1", ur: "استری" },
        { en: "Mixer Grinder", qty: "1", ur: "مکسر گرائینڈر" },
        { en: "Dresses", qty: "26 Complete Sets", ur: "کپڑوں کے جوڑے" },
        { en: "Burqa", qty: "2", ur: "برقعہ" }
      ]
    },
    {
      id: "page_2",
      dateCreated: Date.now(),
      items: [
        { en: "Bangles", qty: "2 Sets", ur: "چوڑی کے جوڑے" },
        { en: "Bangles Box", qty: "1", ur: "چوڑی کا بکس" },
        { en: "Make up Box", qty: "1", ur: "میک اپ بکس" },
        { en: "Foot wear", qty: "5 Pairs", ur: "چپل کے جوڑے" },
        { en: "Suit Case", qty: "2", ur: "سوٹ کیس" },
        { en: "Bed Sheet", qty: "2", ur: "بیڈ شیٹ" },
        { en: "Parda / curtain", qty: "2", ur: "پردہ" },
        { en: "Purse", qty: "5", ur: "پرس" },
        { en: "Sweater / Suitor", qty: "1", ur: "سویٹر" },
        { en: "Shatranji", qty: "1", ur: "شطرنجی" },
        { en: "Tore Posh Set", qty: "1 Complete Set", ur: "توری پوش سیٹ" },
        { en: "Hair Dryer", qty: "1", ur: "ہیئر ڈرائر ، مشین" },
        { en: "Dastar Khan", qty: "1", ur: "دسترخوان" },
        { en: "Dinner Set Steel", qty: "1", ur: "ڈنر سیٹ اسٹیل" },
        { en: "Dinner Set Cheeni", qty: "1", ur: "ڈنر سیٹ چینی" },
        { en: "Dinner Set Fiber", qty: "1", ur: "ڈنر سیٹ فیبر سیٹ" }
      ]
    },
    {
      id: "page_3",
      dateCreated: Date.now(),
      items: [
        { en: "Tea-Set Steel", qty: "1", ur: "ٹی سیٹ اسٹیل" },
        { en: "Tea-Set Cheeni", qty: "1", ur: "ٹی سیٹ چینی" },
        { en: "Lemon Set", qty: "1", ur: "لیمن سیٹ" },
        { en: "Jug Glass Set", qty: "1", ur: "جگ گلاس سیٹ" },
        { en: "Tanki Steel", qty: "1", ur: "ٹنکی اسٹیل" },
        { en: "Gehada Steel", qty: "1", ur: "گھڑا اسٹیل" },
        { en: "Bucket Steel", qty: "1", ur: "بالٹی اسٹیل" },
        { en: "Tiffin Box", qty: "1", ur: "توشہ دان" },
        { en: "Lotha Steel", qty: "1", ur: "لوٹا اسٹیل" },
        { en: "Basan pot Steel", qty: "1", ur: "بیسن پاٹ" },
        { en: "Kisti / Tray Steel", qty: "2", ur: "کشتی" },
        { en: "Sabun Daani Steel", qty: "1", ur: "صابن دان اسٹیل" },
        { en: "Paandan", qty: "1", ur: "پاندان" },
        { en: "Ugaldan", qty: "1", ur: "اگالدان" },
        { en: "Nagardan", qty: "1", ur: "نگار دان" },
        { en: "Pan ki Dibbi", qty: "1", ur: "پان کی ڈبی" }
      ]
    },
    {
      id: "page_4",
      dateCreated: Date.now(),
      items: [
        { en: "Atardan", qty: "1", ur: "عطر دان" },
        { en: "Surmedani", qty: "1", ur: "سرمہ دانی" },
        { en: "Chiraag", qty: "1", ur: "چراغ" },
        { en: "Bagone", qty: "5 Complete", ur: "بھگونے" },
        { en: "Water Cooler", qty: "1", ur: "واٹر کولر" },
        { en: "Thermos", qty: "1", ur: "تھرماس" },
        { en: "GABGir", qty: "1", ur: "کفگیر" },
        { en: "Cooker", qty: "1", ur: "کوکر" },
        { en: "Hot Pot", qty: "1", ur: "ہاٹ پاٹ" },
        { en: "Rice Cooker", qty: "1", ur: "رائس کوکر" },
        { en: "Chowki", qty: "1", ur: "چوکی" },
        { en: "Emergency Light", qty: "1", ur: "ایمرجنسی لائٹ" }
      ]
    }
  ]
};

let db = null;

const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => reject('Database error: ' + event.target.errorCode);

    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
};

const getStore = (mode = 'readonly') => {
  const tx = db.transaction(STORE_NAME, mode);
  return tx.objectStore(STORE_NAME);
};

const DB = {
  async init() {
    await initDB();
  },

  async load() {
    return new Promise((resolve, reject) => {
      const store = getStore();
      const request = store.get('app_data_v4');
      request.onsuccess = () => {
        if (request.result) resolve(request.result);
        else {
          this.save(DEFAULT_DATA).then(() => resolve(DEFAULT_DATA));
        }
      };
      request.onerror = () => reject('Failed to load data');
    });
  },

  async save(data) {
    return new Promise((resolve, reject) => {
      const store = getStore('readwrite');
      const request = store.put(data, 'app_data_v4');
      request.onsuccess = () => resolve();
      request.onerror = () => reject('Failed to save data');
    });
  }
};
