import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import API_URL from '../config/api';
import SEO from '../components/SEO';
import { PlayMark } from '../components/NewsCard';
import { articlePath, timeAgo } from '../utils/news';
import './Shorts.css';

const shortThumb = (item) =>
    item.image || (item.youtubeVideoId ? `https://i.ytimg.com/vi/${item.youtubeVideoId}/hqdefault.jpg` : '');

// Vertical video stories, shown as tall cards
const Shorts = () => {
    const [shorts, setShorts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios
            .get(`${API_URL}/api/news`, { params: { isShort: true, limit: 60 } })
            .then((res) => setShorts(res.data.news || []))
            .catch((err) => console.error('Error fetching shorts:', err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <SEO title="શોર્ટ્સ" description="ભારત સ્વરાજના નાના વીડિયો સમાચાર" url="/shorts" type="website" />
            <div className="page-head">
                <h1 className="page-title">શોર્ટ્સ</h1>
                {!loading && shorts.length > 0 && <span className="page-count">{shorts.length} વીડિયો</span>}
            </div>

            {loading ? (
                <div className="shorts-grid" aria-hidden="true">
                    {[...Array(10)].map((_, i) => <div key={i} className="short-card-skeleton" />)}
                </div>
            ) : shorts.length === 0 ? (
                <div className="empty-state">
                    <h2>હમણાં કોઈ શોર્ટ્સ નથી</h2>
                    <Link to="/" className="btn btn-primary">તાજા સમાચાર જુઓ</Link>
                </div>
            ) : (
                <div className="shorts-grid">
                    {shorts.map((item, i) => (
                        <Link to={articlePath(item)} key={item._id} className="short-card">
                            <div className="short-card-media">
                                <img src={shortThumb(item)} alt="" loading={i < 5 ? 'eager' : 'lazy'} />
                                <PlayMark size="sm" />
                            </div>
                            <h2 className="short-card-title line-clamp-3">{item.title}</h2>
                            <span className="short-card-time">{timeAgo(item.publishedAt || item.createdAt)}</span>
                        </Link>
                    ))}
                </div>
            )}
        </>
    );
};

export default Shorts;
