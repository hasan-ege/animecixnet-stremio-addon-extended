// Türkçe harf ve Türkiye saati yardımcıları. Intl kullanılmaz: Android uygulamasındaki Node, ICU olmadan derlenmiştir.

const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const lower = (text) => text.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
const upper = (text) => text.replace(/i/g, 'İ').toUpperCase();

// shortcut: Türkiye 2016'dan beri yıl boyu UTC+3; yaz saati geri gelirse burası değişmeli
const shift = (date) => new Date(new Date(date).getTime() + 3 * 60 * 60 * 1000);

/** Haftanın günü: 0 Pazar … 6 Cumartesi */
const weekday = (date) => shift(date).getUTCDay();
/** "20:05:09" */
const time = (date) => shift(date).toISOString().slice(11, 19);
/** "11.11.2026" */
const shortDate = (date) => shift(date).toISOString().slice(0, 10).split('-').reverse().join('.');
/** "11 Kasım Çarşamba" */
const longDate = (date) => {
    const d = shift(date);
    return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${DAYS[d.getUTCDay()]}`;
};

module.exports = { lower, upper, weekday, time, shortDate, longDate };
