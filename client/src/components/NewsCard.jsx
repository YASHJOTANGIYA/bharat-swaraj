import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Share2 } from 'lucide-react';
import {
    articleId,
    articlePath,
    articleHtml,
    categoryLabel,
    categoryPath,
    getSavedIds,
    isVideoStory,
    shareStory,
    storyImage,
    timeAgo,
    toggleSaved,
} from '../utils/news';
import './NewsCard.css';

// The marigold "sun" from the logo marks every video story
export const PlayMark = ({ size = 'md' }) => (
    <span className={`play-mark play-mark-${size}`} aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
    </span>
);

const StoryImage = ({ news, width, eager = false }) => {
    const src = storyImage(news, width);
    const [failed, setFailed] = useState(false);

    // Some YouTube videos have no high-resolution thumbnail: fall back to the standard one
    const handleError = (e) => {
        if (news.youtubeVideoId && !e.currentTarget.dataset.fallback) {
            e.currentTarget.dataset.fallback = '1';
            e.currentTarget.src = `https://i.ytimg.com/vi/${news.youtubeVideoId}/hqdefault.jpg`;
        } else {
            setFailed(true);
        }
    };

    return (
        <div className="story-media">
            {src && !failed ? (
                <img
                    src={src}
                    alt=""
                    loading={eager ? 'eager' : 'lazy'}
                    fetchpriority={eager ? 'high' : undefined}
                    decoding="async"
                    onError={handleError}
                />
            ) : (
                <div className="story-media-empty" aria-hidden="true">
                    <img src="/favicon.png" alt="" />
                </div>
            )}
            {isVideoStory(news) && <PlayMark size={width > 700 ? 'lg' : 'md'} />}
        </div>
    );
};

const StoryActions = ({ news }) => {
    const id = articleId(news);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setSaved(getSavedIds().includes(id));
    }, [id]);

    return (
        <div className="story-actions">
            <button
                type="button"
                className={`story-action ${saved ? 'is-on' : ''}`}
                onClick={() => setSaved(toggleSaved(id))}
                aria-pressed={saved}
                aria-label={saved ? 'સેવ કરેલામાંથી કાઢો' : 'પછી વાંચવા સેવ કરો'}
                title={saved ? 'સેવ કરેલું' : 'સેવ કરો'}
            >
                <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <button
                type="button"
                className="story-action"
                onClick={() => shareStory(news)}
                aria-label="શેર કરો"
                title="શેર કરો"
            >
                <Share2 size={17} />
            </button>
        </div>
    );
};

const StoryMeta = ({ news, withCategory = true }) => (
    <div className="story-meta">
        {withCategory && (
            <Link to={categoryPath(news.category)} className="story-category">
                {categoryLabel(news.category)}
            </Link>
        )}
        <time dateTime={news.createdAt}>{timeAgo(news.publishedAt || news.createdAt)}</time>
    </div>
);

/**
 * variant:
 *  - "card" (default): image on top, headline below. Used in grids.
 *  - "lead": the day's top story, large.
 *  - "row": headline with a small thumbnail. Used in lists.
 */
const NewsCard = ({ news, variant = 'card', eager = false }) => {
    if (!news) return null;

    // Editorials are short opinion pieces: show the whole text in the feed
    if (String(news.category).toLowerCase() === 'editorial' && variant === 'card') {
        return (
            <article className="editorial-card">
                <div className="editorial-mark">તંત્રીલેખ</div>
                <h2 className="editorial-title">
                    <Link to={articlePath(news)}>{news.title}</Link>
                </h2>
                {news.summary && <p className="editorial-summary">{news.summary}</p>}
                {news.content && (
                    <div className="editorial-text" dangerouslySetInnerHTML={{ __html: articleHtml(news.content) }} />
                )}
                <div className="story-foot">
                    <StoryMeta news={news} withCategory={false} />
                    <StoryActions news={news} />
                </div>
            </article>
        );
    }

    if (variant === 'row') {
        return (
            <article className="story story-row">
                <div className="story-row-text">
                    <h3 className="story-title line-clamp-3">
                        <Link to={articlePath(news)} className="story-link">{news.title}</Link>
                    </h3>
                    <StoryMeta news={news} />
                </div>
                <StoryImage news={news} width={240} />
            </article>
        );
    }

    if (variant === 'lead') {
        return (
            <article className="story story-lead">
                <StoryImage news={news} width={1200} eager />
                <div className="story-lead-text">
                    <h2 className="story-title">
                        <Link to={articlePath(news)} className="story-link">{news.title}</Link>
                    </h2>
                    {news.summary && <p className="story-summary line-clamp-2">{news.summary}</p>}
                    <div className="story-foot">
                        <StoryMeta news={news} />
                        <StoryActions news={news} />
                    </div>
                </div>
            </article>
        );
    }

    return (
        <article className="story story-card">
            <StoryImage news={news} width={640} eager={eager} />
            <h3 className="story-title line-clamp-3">
                <Link to={articlePath(news)} className="story-link">{news.title}</Link>
            </h3>
            {news.summary && <p className="story-summary line-clamp-2">{news.summary}</p>}
            <div className="story-foot">
                <StoryMeta news={news} />
                <StoryActions news={news} />
            </div>
        </article>
    );
};

export default NewsCard;
