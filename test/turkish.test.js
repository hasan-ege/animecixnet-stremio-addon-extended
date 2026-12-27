const test = require('node:test');
const assert = require('node:assert/strict');
const turkish = require('../src/turkish');
const { toTurkishTitleCase } = require('../addons/animecix/lib/format');

const TZ = { timeZone: 'Europe/Istanbul' };

test('tarih yardımcıları Intl ile aynı sonucu verir', () => {
    // 2 yıl boyunca, gün ve yaz saati sınırlarına da denk gelen 7 saatlik adımlar
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2028, 0, 1); t += 7 * 3600e3) {
        const d = new Date(t);
        assert.equal(turkish.time(d), d.toLocaleTimeString('tr-TR', TZ));
        assert.equal(turkish.shortDate(d), d.toLocaleDateString('tr-TR', TZ));
        assert.equal(turkish.longDate(d), d.toLocaleDateString('tr-TR', { ...TZ, day: 'numeric', month: 'long', weekday: 'long' }));
        const day = new Intl.DateTimeFormat('en-US', { ...TZ, weekday: 'short' }).format(d);
        assert.equal(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][turkish.weekday(d)], day);
    }
});

test('geçersiz tarihte weekday NaN döner', () => {
    assert.ok(Number.isNaN(turkish.weekday('geçersiz')));
});

test('harf yardımcıları tr-TR ile aynı sonucu verir', () => {
    const text = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ abcçdefgğhıijklmnoöprsştuüvyz 123 É進撃';
    assert.equal(turkish.lower(text), text.toLocaleLowerCase('tr-TR'));
    assert.equal(turkish.upper(text), text.toLocaleUpperCase('tr-TR'));
});

test('başlık düzeni baştaki noktalamayı ve harfsiz kelimeyi bozmaz', () => {
    assert.equal(toTurkishTitleCase('“ılık (iyi 2. ışık – 進撃a'), '“Ilık (İyi 2. Işık – 進撃a');
});
