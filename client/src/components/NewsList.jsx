import React from 'react';
import NewsCard from './NewsCard';
import SkeletonNewsCard from './SkeletonNewsCard';

// Grid of stories with loading and empty states, shared by the listing pages
const NewsList = ({ items, loading, empty }) => {
    if (loading) {
        return (
            <div className="news-grid">
                {[...Array(6)].map((_, i) => <SkeletonNewsCard key={i} />)}
            </div>
        );
    }

    if (!items || items.length === 0) {
        return <div className="empty-state">{empty}</div>;
    }

    return (
        <div className="news-grid">
            {items.map((item, i) => <NewsCard key={item._id} news={item} eager={i < 3} />)}
        </div>
    );
};

export default NewsList;
