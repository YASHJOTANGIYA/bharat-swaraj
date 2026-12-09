import React from 'react';
import './SkeletonNewsCard.css';

// Grey placeholder shaped like a story card, shown while news loads
const SkeletonNewsCard = ({ variant = 'card' }) => (
    <div className={`skeleton skeleton-${variant}`} aria-hidden="true">
        <div className="skeleton-block skeleton-media"></div>
        <div className="skeleton-block skeleton-line"></div>
        <div className="skeleton-block skeleton-line is-short"></div>
        <div className="skeleton-block skeleton-meta"></div>
    </div>
);

export default SkeletonNewsCard;
