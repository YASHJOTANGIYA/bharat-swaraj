import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config/api';
import NewsList from '../components/NewsList';
import SEO from '../components/SEO';
import { getSavedIds } from '../utils/news';

const Saved = () => {
    const [savedNews, setSavedNews] = useState([]);
    const [loading, setLoading] = useState(() => getSavedIds().length > 0);

    useEffect(() => {
        const savedIds = getSavedIds();
        if (savedIds.length === 0) return;
        axios
            .get(`${API_URL}/api/news`, { params: { ids: savedIds.slice(-100).join(','), limit: 100 } })
            .then((res) => setSavedNews(res.data.news || []))
            .catch((err) => console.error('Error fetching saved news:', err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <SEO title="સેવ કરેલા સમાચાર" url="/saved" type="website" />
            <div className="page-head">
                <h1 className="page-title">સેવ કરેલા સમાચાર</h1>
                {savedNews.length > 0 && <span className="page-count">{savedNews.length} સમાચાર</span>}
            </div>
            <NewsList
                items={savedNews}
                loading={loading}
                empty={
                    <>
                        <h2>હજુ કોઈ સમાચાર સેવ કર્યા નથી</h2>
                        <p>કોઈ પણ સમાચાર પર બુકમાર્ક બટન દબાવો, એ અહીં પછી વાંચવા મળશે. સેવ કરેલા સમાચાર ફક્ત આ ફોન કે કમ્પ્યુટરમાં રહે છે.</p>
                        <Link to="/" className="btn btn-primary">તાજા સમાચાર જુઓ</Link>
                    </>
                }
            />
        </>
    );
};

export default Saved;
