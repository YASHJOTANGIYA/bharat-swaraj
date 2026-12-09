import React from 'react';
import SEO from '../components/SEO';
import './StaticPage.css';

// About, contact and policy pages. The content is our own fixed HTML from data/staticContent.js.
const StaticPage = ({ title, content }) => (
    <article className="static-page">
        <SEO title={title} type="website" />
        <h1 className="page-title">{title}</h1>
        <div className="static-body">
            {content ? <div dangerouslySetInnerHTML={{ __html: content }} /> : <p>આ પાનું જલ્દી ઉમેરાશે.</p>}
        </div>
    </article>
);

export default StaticPage;
