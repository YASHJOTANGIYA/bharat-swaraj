import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API_URL from '../config/api';
import { articlePath } from '../utils/news';
import './BreakingNewsTicker.css';

// A slim line of the five newest headlines under the section bar
const BreakingNewsTicker = () => {
    const [latest, setLatest] = useState(() => {
        try {
            const saved = localStorage.getItem('breakingNews');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        const fetchLatest = async () => {
            try {
                const response = await fetch(`${API_URL}/api/news?limit=5&sort=-createdAt&isShort=false`);
                if (response.ok) {
                    const data = await response.json();
                    const recent = data.news.slice(0, 5);
                    setLatest(recent);
                    localStorage.setItem('breakingNews', JSON.stringify(recent));
                }
            } catch (error) {
                console.error('Error fetching latest news:', error);
            }
        };

        fetchLatest();
        const interval = setInterval(fetchLatest, 180000);
        return () => clearInterval(interval);
    }, []);

    if (latest.length === 0) return null;

    const items = (copy) =>
        latest.map((news) => (
            <Link
                key={`${copy}-${news._id}`}
                to={articlePath(news)}
                className="ticker-item"
                tabIndex={copy === 'b' ? -1 : undefined}
                aria-hidden={copy === 'b' ? true : undefined}
            >
                {news.title}
            </Link>
        ));

    return (
        <div className="ticker" role="region" aria-label="તાજા સમાચાર">
            <div className="ticker-inner">
                <span className="ticker-label">તાજા</span>
                <div className="ticker-window">
                    <div className="ticker-track">
                        {items('a')}
                        {items('b')}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BreakingNewsTicker;
