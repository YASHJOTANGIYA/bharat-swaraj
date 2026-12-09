import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config/api';
import NewsList from '../components/NewsList';
import WidgetRail from '../components/WidgetRail';
import SEO from '../components/SEO';
import { categoryLabel } from '../utils/news';
import './Home.css';

const PAGE_SIZE = 24;

const Category = () => {
    const { category } = useParams();
    const label = categoryLabel(category);

    const [newsItems, setNewsItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const fetchPage = async (pageNum) => {
        const res = await axios.get(`${API_URL}/api/news`, {
            params: { category, page: pageNum, limit: PAGE_SIZE, isShort: false },
        });
        setTotal(res.data.totalNews || 0);
        setTotalPages(res.data.totalPages || 1);
        setPage(pageNum);
        return res.data.news || [];
    };

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setNewsItems([]);
        fetchPage(1)
            .then((items) => !cancelled && setNewsItems(items))
            .catch((err) => console.error('Error fetching news:', err))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

    const loadMore = async () => {
        setLoadingMore(true);
        try {
            const items = await fetchPage(page + 1);
            setNewsItems((prev) => [...prev, ...items]);
        } catch (err) {
            console.error('Error fetching news:', err);
        } finally {
            setLoadingMore(false);
        }
    };

    return (
        <>
            <SEO title={`${label} સમાચાર`} url={`/category/${category}`} type="website" />
            <div className="page-head">
                <h1 className="page-title">{label}</h1>
                {!loading && total > 0 && <span className="page-count">{total} સમાચાર</span>}
            </div>

            <div className="page-body">
                <div>
                    <NewsList
                        items={newsItems}
                        loading={loading}
                        empty={
                            <>
                                <h2>{label} વિભાગમાં હજુ સમાચાર નથી</h2>
                                <p>બીજા વિભાગ જુઓ અથવા મુખ્ય પાના પરના તાજા સમાચાર વાંચો.</p>
                                <Link to="/" className="btn btn-primary">તાજા સમાચાર જુઓ</Link>
                            </>
                        }
                    />
                    {!loading && page < totalPages && (
                        <div className="load-more">
                            <button className="btn btn-outline" onClick={loadMore} disabled={loadingMore}>
                                {loadingMore ? 'લોડ થઈ રહ્યું છે…' : 'વધુ સમાચાર જુઓ'}
                            </button>
                        </div>
                    )}
                </div>
                <WidgetRail />
            </div>
        </>
    );
};

export default Category;
