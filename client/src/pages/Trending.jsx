import React, { useEffect, useState } from 'react';
import axios from 'axios';
import API_URL from '../config/api';
import NewsList from '../components/NewsList';
import SEO from '../components/SEO';

// Most-viewed stories
const Trending = () => {
    const [newsItems, setNewsItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios
            .get(`${API_URL}/api/news?sort=-views&limit=24&isShort=false`)
            .then((res) => setNewsItems(res.data.news || []))
            .catch((err) => console.error('Error fetching news:', err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <SEO title="ટ્રેન્ડિંગ સમાચાર" url="/trending" type="website" />
            <div className="page-head">
                <h1 className="page-title">સૌથી વધુ જોવાયેલા સમાચાર</h1>
            </div>
            <NewsList
                items={newsItems}
                loading={loading}
                empty={<h2>હમણાં કોઈ ટ્રેન્ડિંગ સમાચાર નથી</h2>}
            />
        </>
    );
};

export default Trending;
