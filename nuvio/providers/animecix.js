// AnimeciX — Nuvio eklentisi (cihazda çalışır, sunucu gerekmez)
//
// Nuvio TMDB ID'sini verir; eklenti:
//   1. TMDB'den animenin adını alır,
//   2. AnimeciX'te arar ve sonucu tmdb_id ile birebir eşleştirir,
//   3. AnimeciX'in imzalı episode-videos API'sinden bölüm videolarını çeker,
//   4. Tau Video kaynaklarını doğrudan oynatılabilir adreslere çevirir.
//
// Sadece Nuvio'nun JS ortamında da bulunan standart API'ler kullanılır:
// fetch, crypto.subtle (AES-GCM), TextEncoder, btoa. Node'a özgü modül yok.

var ANIMECIX_API = 'https://animecix.tv/secure';
var TAU_HOST = 'https://tau-video.xyz';
var TMDB_API = 'https://api.themoviedb.org/3';
// Nuvio'da TMDB anahtarı tanımlıysa o kullanılır; yoksa topluluk eklentilerinin kullandığı herkese açık anahtar
var FALLBACK_TMDB_KEY = '8265bd1679663a7ea12ac168da84d2e8';

var USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
var ANIMECIX_HEADERS = {
    'Content-Type': 'application/json',
    'Referer': 'https://animecix.tv/',
    'User-Agent': USER_AGENT
};

// AnimeciX imza anahtarı (sunucu tarafındaki src/signer.js ile aynı): ASCII baytları 32 baytlık AES-256 anahtarıdır
var SIGN_KEY_TEXT = 'i4C7R2' + 'fXGocdYg' + 'FLzCbDlsJ' + String.fromCharCode(106, 117, 107, 102, 56, 71, 53, 56, 98);

function log(msg) {
    try { console.log('[AnimeciX] ' + msg); } catch (e) { /* yoksay */ }
}

function bytesToBase64(bytes) {
    var binary = '';
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
}

var signKeyPromise = null;
function getSignKey() {
    if (!signKeyPromise) {
        signKeyPromise = crypto.subtle.importKey('raw', new TextEncoder().encode(SIGN_KEY_TEXT), { name: 'AES-GCM' }, false, ['encrypt']);
    }
    return signKeyPromise;
}

/**
 * AnimeciX'in X-E-H başlığı: AES-256-GCM('{version}' + query), "<şifreli+etiket base64>.<iv base64>".
 * @param {string} query "?a=1&b=2" biçiminde (soru işaretiyle) veya boş
 */
async function signedHeaders(query) {
    var plain = '{version}' + (query ? query.replace(/^\?/, '') : '');
    var iv = new Uint8Array(12);
    crypto.getRandomValues(iv);
    var key = await getSignKey();
    var encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(plain));
    var headers = Object.assign({}, ANIMECIX_HEADERS);
    headers['X-E-H'] = bytesToBase64(new Uint8Array(encrypted)) + '.' + bytesToBase64(iv);
    return headers;
}

async function getJson(url, headers) {
    var res = await fetch(url, { headers: headers || {} });
    if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + url);
    return res.json();
}

function getTmdbKey() {
    return (typeof TMDB_API_KEY !== 'undefined' && TMDB_API_KEY) ? TMDB_API_KEY : FALLBACK_TMDB_KEY;
}

/** TMDB'den aramada kullanılacak isimler (İngilizce ad, orijinal ad, Japonca romaji alternatifleri) */
async function getTmdbNames(tmdbId, mediaType) {
    var type = mediaType === 'movie' ? 'movie' : 'tv';
    var data = await getJson(TMDB_API + '/' + type + '/' + tmdbId + '?api_key=' + getTmdbKey() + '&language=en-US');
    var names = [data.name, data.title, data.original_name, data.original_title];
    return names.filter(function (n, i) { return n && names.indexOf(n) === i; });
}

function toSearchSlug(name) {
    return encodeURIComponent(String(name).trim().replace(/\s+/g, '-'));
}

/** TMDB ID'sini AnimeciX başlık ID'sine çevirir (arama sonuçlarındaki tmdb_id ile birebir eşleşme) */
async function findAnimecixTitleId(tmdbId, mediaType) {
    var names = await getTmdbNames(tmdbId, mediaType);
    for (var i = 0; i < names.length; i++) {
        var data = await getJson(ANIMECIX_API + '/search/' + toSearchSlug(names[i]) + '?limit=50', ANIMECIX_HEADERS).catch(function () { return null; });
        var results = (data && Array.isArray(data.results)) ? data.results : [];
        for (var j = 0; j < results.length; j++) {
            if (Number(results[j].tmdb_id) === Number(tmdbId)) {
                log('Eşleşti: "' + names[i] + '" -> AnimeciX ' + results[j].id);
                return results[j].id;
            }
        }
    }
    log('AnimeciX\'te bulunamadı: TMDB ' + tmdbId + ' (' + names.join(' / ') + ')');
    return null;
}

async function getEpisodeVideos(titleId, season, episode) {
    var query = '?titleId=' + titleId + '&episode=' + episode + '&season=' + season;
    var data = await getJson(ANIMECIX_API + '/episode-videos' + query, await signedHeaders(query));
    return Array.isArray(data) ? data : [];
}

async function getTauLinks(embedUrl) {
    var code = String(embedUrl || '').replace(TAU_HOST + '/embed/', '').split(/[?#]/)[0];
    if (!code) return [];
    var data = await getJson(TAU_HOST + '/api/video/' + code, {
        'User-Agent': USER_AGENT,
        'Referer': TAU_HOST + '/',
        'Origin': TAU_HOST
    }).catch(function (e) { log('Tau hata: ' + e.message); return null; });
    return (data && Array.isArray(data.urls)) ? data.urls : [];
}

function qualityValue(label) {
    var match = String(label || '').match(/(\d{3,4})p/i);
    return match ? parseInt(match[1], 10) : 0;
}

function formatSize(bytes) {
    var mb = Number(bytes) / 1024000;
    return mb > 0 ? Math.round(mb) + ' MB' : undefined;
}

function captionsFor(video) {
    var captions = Array.isArray(video.captions) ? video.captions : [];
    return captions.filter(function (c) { return c && c.url; }).map(function (c) {
        var path = String(c.url).replace(/^https?:\/\/[^/]+/, '').split('?')[0];
        return { url: TAU_HOST + path, language: 'tr', name: 'Türkçe' + (c.label ? ' - ' + c.label : '') };
    });
}

/**
 * Nuvio giriş noktası.
 * @param {string} tmdbId
 * @param {"movie"|"tv"} mediaType
 * @param {number|null} season
 * @param {number|null} episode
 */
async function getStreams(tmdbId, mediaType, season, episode) {
    try {
        var titleId = await findAnimecixTitleId(tmdbId, mediaType);
        if (!titleId) return [];

        var s = mediaType === 'movie' ? 1 : (Number(season) || 1);
        var e = mediaType === 'movie' ? 1 : (Number(episode) || 1);
        var videos = await getEpisodeVideos(titleId, s, e);
        var tauVideos = videos.filter(function (v) { return String(v.name || '').trim().toLowerCase() === 'tau video'; });
        log(videos.length + ' video, ' + tauVideos.length + ' Tau Video (S' + s + 'E' + e + ')');

        var linkLists = await Promise.all(tauVideos.map(function (v) { return getTauLinks(v.url); }));

        var streams = [];
        tauVideos.forEach(function (video, i) {
            var fansub = String(video.extra || '').trim() || 'AnimeciX';
            var subtitles = captionsFor(video);
            linkLists[i].forEach(function (link) {
                if (!link || !link.url) return;
                var stream = {
                    name: 'AnimeciX',
                    title: (link.label || '') + ' • ' + fansub,
                    url: link.url,
                    quality: link.label || undefined,
                    size: formatSize(link.size),
                    language: 'tr',
                    provider: 'animecix'
                };
                if (subtitles.length) stream.subtitles = subtitles;
                streams.push(stream);
            });
        });

        streams.sort(function (a, b) { return qualityValue(b.quality) - qualityValue(a.quality); });
        return streams;
    } catch (err) {
        log('Hata: ' + (err && err.message ? err.message : err));
        return [];
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getStreams: getStreams };
} else {
    globalThis.getStreams = getStreams;
}
