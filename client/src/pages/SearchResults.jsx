import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search } from 'lucide-react';
import API_URL from '../config/api';
import NewsList from '../components/NewsList';
import SEO from '../components/SEO';
import './SearchResults.css';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const query = searchParams.get('q') || '';
    const [draft, setDraft] = useState(query);
    const [draftFor, setDraftFor] = useState(query);
    // Results remember which query they belong to, so a new query shows the loader
    const [found, setFound] = useState({ query: null, items: [] });

    // Keep the search box in step when the query changes from the navbar
    if (draftFor !== query) {
        setDraftFor(query);
        setDraft(query);
    }

    useEffect(() => {
        if (!query) return undefined;
        let cancelled = false;
        axios
            .get(`${API_URL}/api/news`, { params: { search: query, limit: 40 } })
            .then((res) => !cancelled && setFound({ query, items: res.data.news || [] }))
            .catch((err) => {
                console.error('Error searching news:', err);
                if (!cancelled) setFound({ query, items: [] });
            });
        return () => {
            cancelled = true;
        };
    }, [query]);

    const loading = Boolean(query) && found.query !== query;
    const results = loading ? [] : found.items;

    const submit = (e) => {
        e.preventDefault();
        if (draft.trim()) navigate(`/search?q=${encodeURIComponent(draft.trim())}`);
    };

    return (
        <>
            <SEO title={query ? `“${query}” માટે શોધ` : 'શોધો'} />
            <form className="search-page-form" onSubmit={submit} role="search">
                <Search size={20} aria-hidden="true" />
                <input
                    type="search"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="ગામ, શહેર, નેતા કે વિષય લખો"
                    aria-label="સમાચાર શોધો"
                    autoFocus={!query}
                />
                <button type="submit" className="btn btn-primary">શોધો</button>
            </form>

            {query && (
                <div className="page-head">
                    <h1 className="page-title">“{query}”</h1>
                    {!loading && <span className="page-count">{results.length} પરિણામ</span>}
                </div>
            )}

            {query && (
                <NewsList
                    items={results}
                    loading={loading}
                    empty={
                        <>
                            <h2>“{query}” માટે કોઈ સમાચાર મળ્યા નથી</h2>
                            <p>બીજો શબ્દ, ગામ કે શહેરનું નામ ગુજરાતીમાં લખીને ફરી શોધો.</p>
                        </>
                    }
                />
            )}
        </>
    );
};

export default SearchResults;
