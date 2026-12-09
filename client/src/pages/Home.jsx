import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config/api';
import NewsCard from '../components/NewsCard';
import SkeletonNewsCard from '../components/SkeletonNewsCard';
import ShortsFeed from '../components/ShortsFeed';
import WidgetRail from '../components/WidgetRail';
import SEO from '../components/SEO';
import { NAV_CATEGORIES, categoryLabel } from '../utils/news';
import './Home.css';

const PAGE_SIZE = 19; // 1 lead + 6 in the "latest" list + 12 in the grid
const TABS = [
    { id: 'stories', label: 'બધા સમાચાર' },
    { id: 'foryou', label: 'તમારા માટે' },
    { id: 'shorts', label: 'શોર્ટ્સ' },
];

const readJson = (key, fallback) => {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
};

const Home = () => {
    const [newsItems, setNewsItems] = useState(() => readJson('homeNews', []));
    const [loading, setLoading] = useState(() => readJson('homeNews', []).length === 0);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [activeTab, setActiveTab] = useState('stories');
    const [userTopics, setUserTopics] = useState(() =>
        readJson('userTopics', []).map((t) => String(t).toLowerCase())
    );

    const toggleTopic = (topic) => {
        const next = userTopics.includes(topic) ? userTopics.filter((t) => t !== topic) : [...userTopics, topic];
        setUserTopics(next);
        localStorage.setItem('userTopics', JSON.stringify(next));
    };

    const fetchNews = async (pageNum = 1) => {
        const isMore = pageNum > 1;
        if (isMore) setLoadingMore(true);
        try {
            const res = await axios.get(`${API_URL}/api/news?isShort=false&page=${pageNum}&limit=${PAGE_SIZE}`);
            const incoming = res.data.news || [];
            if (isMore) {
                setNewsItems((prev) => {
                    const seen = new Set(prev.map((item) => item._id));
                    return [...prev, ...incoming.filter((item) => !seen.has(item._id))];
                });
            } else {
                setNewsItems(incoming);
                localStorage.setItem('homeNews', JSON.stringify(incoming));
            }
            setTotalPages(res.data.totalPages || 1);
            setPage(pageNum);
            setError(false);
        } catch (err) {
            console.error('Error fetching news:', err);
            setError(true);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        fetchNews(1);
    }, []);

    const lead = newsItems[0];
    const latest = newsItems.slice(1, 7);
    const rest = newsItems.slice(7);
    const personalized = newsItems.filter(
        (item) => item.category && userTopics.includes(String(item.category).toLowerCase())
    );

    return (
        <div className="home">
            <SEO title="ગુજરાતી સમાચાર" url="/" type="website" />
            <h1 className="sr-only">ભારત સ્વરાજ: આજના ગુજરાતી સમાચાર</h1>

            {/* Top of the page: the lead story and the latest headlines */}
            <section className="home-top" aria-label="મુખ્ય સમાચાર">
                <div className="home-lead">
                    {loading ? <SkeletonNewsCard variant="lead" /> : lead && <NewsCard news={lead} variant="lead" />}
                </div>
                <div className="home-latest">
                    <h2 className="section-title">
                        તાજા સમાચાર
                        <Link to="/trending">ટ્રેન્ડિંગ જુઓ</Link>
                    </h2>
                    {loading
                        ? [...Array(4)].map((_, i) => <SkeletonNewsCard key={i} variant="row" />)
                        : latest.map((item) => <NewsCard key={item._id} news={item} variant="row" />)}
                </div>
            </section>

            {!loading && newsItems.length === 0 && (
                <div className="empty-state">
                    <h2>{error ? 'સમાચાર લોડ ન થયા' : 'હજુ કોઈ સમાચાર નથી'}</h2>
                    <p>{error ? 'ઇન્ટરનેટ કનેક્શન તપાસીને ફરી પ્રયાસ કરો.' : 'નવા સમાચાર ઉમેરાશે એટલે અહીં દેખાશે.'}</p>
                    {error && <button className="btn btn-primary" onClick={() => { setLoading(true); fetchNews(1); }}>ફરી લોડ કરો</button>}
                </div>
            )}

            <div className="home-body">
                <div className="home-main">
                    <div className="home-tabs" role="tablist" aria-label="સમાચાર પસંદ કરો">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                role="tab"
                                aria-selected={activeTab === tab.id}
                                className={`home-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {activeTab === 'stories' && (
                        <>
                            <div className="news-grid">
                                {loading
                                    ? [...Array(6)].map((_, i) => <SkeletonNewsCard key={i} />)
                                    : rest.map((item) => <NewsCard key={item._id} news={item} />)}
                            </div>
                            {page < totalPages && !loading && (
                                <div className="load-more">
                                    <button className="btn btn-outline" onClick={() => fetchNews(page + 1)} disabled={loadingMore}>
                                        {loadingMore ? 'લોડ થઈ રહ્યું છે…' : 'વધુ સમાચાર જુઓ'}
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {activeTab === 'foryou' && (
                        <div className="foryou">
                            <p className="foryou-help">તમને ગમતા વિષયો પસંદ કરો. પસંદગી આ ફોનમાં સેવ રહેશે.</p>
                            <div className="topic-chips">
                                {NAV_CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        className={`topic-chip ${userTopics.includes(cat) ? 'is-on' : ''}`}
                                        onClick={() => toggleTopic(cat)}
                                        aria-pressed={userTopics.includes(cat)}
                                    >
                                        {categoryLabel(cat)}
                                    </button>
                                ))}
                            </div>

                            {userTopics.length === 0 ? (
                                <div className="empty-state">
                                    <h3>ઉપરથી એક કે વધુ વિષય પસંદ કરો</h3>
                                    <p>પછી અહીં ફક્ત એ વિષયના સમાચાર દેખાશે.</p>
                                </div>
                            ) : personalized.length > 0 ? (
                                <div className="news-grid">
                                    {personalized.map((item) => <NewsCard key={item._id} news={item} />)}
                                </div>
                            ) : (
                                <div className="empty-state">
                                    <h3>આ વિષયોમાં હમણાં સમાચાર નથી</h3>
                                    <p>બીજા વિષય પસંદ કરો, અથવા “વધુ સમાચાર જુઓ” થી જૂના સમાચાર લોડ કરો.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'shorts' && <ShortsFeed />}
                </div>

                <WidgetRail />
            </div>
        </div>
    );
};

export default Home;
