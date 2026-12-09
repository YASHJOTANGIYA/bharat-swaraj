import DOMPurify from 'dompurify';
import { optimizeImageUrl } from './imageOptimizer';

// Reader-facing names for the categories stored in the database (which are lowercase English)
const CATEGORY_LABELS = {
    india: 'ભારત',
    gujarat: 'ગુજરાત',
    world: 'દુનિયા',
    politics: 'રાજકારણ',
    crime: 'ક્રાઇમ',
    sports: 'રમતગમત',
    entertainment: 'મનોરંજન',
    technology: 'ટેકનોલોજી',
    business: 'બિઝનેસ',
    health: 'આરોગ્ય',
    editorial: 'તંત્રીલેખ',
    general: 'સમાચાર',
};

export const NAV_CATEGORIES = ['india', 'politics', 'crime', 'world', 'sports', 'entertainment', 'business', 'health', 'technology'];

export const categoryLabel = (category) => {
    if (!category) return CATEGORY_LABELS.general;
    return CATEGORY_LABELS[String(category).toLowerCase()] || category;
};

export const categoryPath = (category) => `/category/${String(category || 'general').toLowerCase()}`;

export const articleId = (news) => news?._id || news?.id;
export const articlePath = (news) => `/article/${articleId(news)}`;

// Best image for a story: uploaded image first, then the YouTube thumbnail
export const storyImage = (news, width = 640) => {
    if (news?.image) return optimizeImageUrl(news.image, width);
    if (news?.youtubeVideoId) {
        const size = width > 480 ? 'maxresdefault' : 'hqdefault';
        return `https://i.ytimg.com/vi/${news.youtubeVideoId}/${size}.jpg`;
    }
    return null;
};

export const isVideoStory = (news) => Boolean(news?.youtubeVideoId || news?.video);

const rtf = typeof Intl !== 'undefined' && Intl.RelativeTimeFormat
    ? new Intl.RelativeTimeFormat('gu', { numeric: 'auto' })
    : null;

// "2 કલાક પહેલાં" for recent stories, a date for older ones
export const timeAgo = (date) => {
    if (!date) return '';
    const then = new Date(date);
    const seconds = Math.round((then.getTime() - Date.now()) / 1000);
    const abs = Math.abs(seconds);
    if (rtf) {
        if (abs < 60) return rtf.format(0, 'second');
        if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
        if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour');
        if (abs < 86400 * 7) return rtf.format(Math.round(seconds / 86400), 'day');
    }
    return formatDate(then);
};

export const formatDate = (date) =>
    new Date(date).toLocaleDateString('gu-IN', { day: 'numeric', month: 'long', year: 'numeric' });

// Article bodies are written either as plain text with line breaks or as HTML (AI-written stories).
// HTML is cleaned before it is shown, so no script or event handler can run.
export const articleHtml = (content) => {
    if (!content) return '';
    const looksLikeHtml = /<\/?(p|h[1-6]|strong|em|ul|ol|li|br|blockquote|a)\b/i.test(content);
    if (looksLikeHtml) {
        return DOMPurify.sanitize(content, {
            ALLOWED_TAGS: ['p', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li', 'br', 'blockquote', 'a'],
            ALLOWED_ATTR: ['href', 'target', 'rel'],
        });
    }
    const escape = (text) => text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    return content
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => `<p>${escape(line)}</p>`)
        .join('');
};

// Plain-text excerpt (for meta descriptions and previews)
export const plainExcerpt = (content, length = 160) => {
    if (!content) return '';
    const div = document.createElement('div');
    div.innerHTML = DOMPurify.sanitize(content);
    const text = (div.textContent || '').replace(/\s+/g, ' ').trim();
    return text.length > length ? `${text.slice(0, length).trim()}…` : text;
};

// Share a story: the phone's share sheet when available, otherwise WhatsApp
export const shareStory = async (news) => {
    const url = `${window.location.origin}${articlePath(news)}`;
    if (navigator.share) {
        try {
            await navigator.share({ title: news.title, url });
            return;
        } catch {
            return; // reader closed the share sheet
        }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${news.title}\n${url}`)}`, '_blank', 'noopener');
};

// Saved stories live in this browser only
export const getSavedIds = () => {
    try {
        return JSON.parse(localStorage.getItem('savedArticles') || '[]');
    } catch {
        return [];
    }
};

export const toggleSaved = (id) => {
    const saved = getSavedIds();
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    localStorage.setItem('savedArticles', JSON.stringify(next));
    return next.includes(id);
};
