import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config/api';
import { Bookmark, Link2, Check } from 'lucide-react';
import Comments from '../components/Comments';
import NewsCard, { PlayMark } from '../components/NewsCard';
import SEO from '../components/SEO';
import {
    articleHtml,
    categoryLabel,
    categoryPath,
    formatDate,
    getSavedIds,
    plainExcerpt,
    storyImage,
    timeAgo,
    toggleSaved,
} from '../utils/news';
import './Article.css';

const WhatsAppIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
);

const FacebookIcon = () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
);

const XIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

// Video at the top of the story. The YouTube player loads only when the reader presses play.
const StoryVideo = ({ article }) => {
    const [playing, setPlaying] = useState(false);

    if (article.video) {
        return (
            <div className="article-hero">
                <video src={article.video} controls preload="metadata" poster={article.image || undefined}>
                    આ બ્રાઉઝરમાં વીડિયો ચાલી શકતો નથી.
                </video>
            </div>
        );
    }

    if (article.youtubeVideoId) {
        return (
            <div className="article-hero">
                {playing ? (
                    <iframe
                        src={`https://www.youtube.com/embed/${article.youtubeVideoId}?autoplay=1&rel=0`}
                        title={article.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                    ></iframe>
                ) : (
                    <button className="article-hero-play" onClick={() => setPlaying(true)} aria-label="વીડિયો ચલાવો">
                        <img src={storyImage(article, 1200)} alt="" fetchpriority="high" />
                        <PlayMark size="lg" />
                        <span className="article-hero-hint">વીડિયો રિપોર્ટ જુઓ</span>
                    </button>
                )}
            </div>
        );
    }

    const image = storyImage(article, 1200);
    if (!image) return null;
    return (
        <figure className="article-hero">
            <img src={image} alt={article.title} fetchpriority="high" decoding="async" />
        </figure>
    );
};

const Article = () => {
    const { id } = useParams();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);
    const [copied, setCopied] = useState(false);
    const [relatedNews, setRelatedNews] = useState([]);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setRelatedNews([]);
        setIsSaved(getSavedIds().includes(id));

        const load = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/news/${id}`);
                if (cancelled) return;
                setArticle(res.data);

                if (res.data.category) {
                    const related = await axios.get(`${API_URL}/api/news`, {
                        params: { category: res.data.category, limit: 5, exclude: res.data._id, isShort: false },
                    });
                    if (!cancelled) setRelatedNews(related.data.news || []);
                }
            } catch (err) {
                console.error('Error fetching article:', err);
                if (!cancelled) setArticle(null);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();
        return () => {
            cancelled = true;
        };
    }, [id]);

    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

    const shareTo = (platform) => {
        const text = article.title;
        const links = {
            whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n${pageUrl}`)}`,
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`,
            x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(pageUrl)}`,
        };
        window.open(links[platform], '_blank', 'noopener,width=600,height=500');
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(pageUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt('આ લિંક કૉપિ કરો', pageUrl);
        }
    };

    if (loading) {
        return (
            <div className="page-loader" role="status" aria-label="સમાચાર લોડ થઈ રહ્યા છે">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="empty-state">
                <h2>આ સમાચાર મળ્યા નથી</h2>
                <p>લિંક જૂની હોઈ શકે, અથવા સમાચાર હટાવી દેવાયા હોય.</p>
                <Link to="/" className="btn btn-primary">મુખ્ય પાના પર જાઓ</Link>
            </div>
        );
    }

    const published = article.publishedAt || article.createdAt;
    const bodyHtml = articleHtml(article.content);
    const hasBody = bodyHtml && !/^<p>Watch the full video for details\.<\/p>$/.test(bodyHtml);

    const shareButtons = (
        <div className="article-share" aria-label="શેર કરો">
            <button className="share-btn is-whatsapp" onClick={() => shareTo('whatsapp')}>
                <WhatsAppIcon />
                <span>WhatsApp પર મોકલો</span>
            </button>
            <button className="share-btn is-icon" onClick={() => shareTo('facebook')} aria-label="Facebook પર શેર કરો" title="Facebook">
                <FacebookIcon />
            </button>
            <button className="share-btn is-icon" onClick={() => shareTo('x')} aria-label="X પર શેર કરો" title="X">
                <XIcon />
            </button>
            <button className="share-btn is-icon" onClick={copyLink} aria-label="લિંક કૉપિ કરો" title="લિંક કૉપિ કરો">
                {copied ? <Check size={17} /> : <Link2 size={17} />}
            </button>
            <button
                className={`share-btn is-icon ${isSaved ? 'is-on' : ''}`}
                onClick={() => setIsSaved(toggleSaved(id))}
                aria-pressed={isSaved}
                aria-label={isSaved ? 'સેવ કરેલામાંથી કાઢો' : 'પછી વાંચવા સેવ કરો'}
                title={isSaved ? 'સેવ કરેલું' : 'સેવ કરો'}
            >
                <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
            {copied && <span className="share-note" role="status">લિંક કૉપિ થઈ ગઈ</span>}
        </div>
    );

    return (
        <>
            <SEO
                title={article.title}
                description={article.summary || plainExcerpt(article.content, 155)}
                image={storyImage(article, 1200)}
                url={`/article/${article._id}`}
            />

            <div className="article-layout">
                <article className="article">
                    <header className="article-head">
                        <Link to={categoryPath(article.category)} className="article-kicker">
                            {categoryLabel(article.category)}
                        </Link>
                        <h1 className="article-title">{article.title}</h1>
                        {article.summary && <p className="article-dek">{article.summary}</p>}
                        <div className="article-byline">
                            <span className="article-author">{article.author || 'ભારત સ્વરાજ ડેસ્ક'}</span>
                            <time dateTime={published}>
                                {formatDate(published)}
                                <span className="article-ago">{timeAgo(published)}</span>
                            </time>
                        </div>
                    </header>

                    <StoryVideo article={article} />

                    {shareButtons}

                    {hasBody && (
                        <div className="article-body" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
                    )}

                    {article.youtubeUrl && (
                        <p className="article-source">
                            આ અહેવાલનો પૂરો વીડિયો{' '}
                            <a href={article.youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube પર જુઓ</a>.
                        </p>
                    )}

                    <Comments newsId={id} />
                </article>

                {relatedNews.length > 0 && (
                    <aside className="article-rail" aria-labelledby="related-title">
                        <h2 id="related-title" className="section-title">
                            {categoryLabel(article.category)}ના વધુ સમાચાર
                        </h2>
                        {relatedNews.map((item) => (
                            <NewsCard key={item._id} news={item} variant="row" />
                        ))}
                    </aside>
                )}
            </div>
        </>
    );
};

export default Article;
