import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { NAV_CATEGORIES, categoryLabel, categoryPath } from '../utils/news';
import './Sidebar.css';

// Slide-in menu for phones and tablets. On desktop the section bar shows the same links.
const Sidebar = ({ isOpen, closeSidebar }) => {
    useEffect(() => {
        if (!isOpen) return undefined;
        const onKey = (e) => e.key === 'Escape' && closeSidebar();
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [isOpen, closeSidebar]);

    const groups = [
        {
            title: 'સમાચાર',
            links: [
                { name: 'મુખ્ય સમાચાર', path: '/' },
                ...NAV_CATEGORIES.map((cat) => ({ name: categoryLabel(cat), path: categoryPath(cat) })),
                { name: 'તંત્રીલેખ', path: '/category/editorial' },
            ],
        },
        {
            title: 'વધુ',
            links: [
                { name: 'ટ્રેન્ડિંગ', path: '/trending' },
                { name: 'શોર્ટ્સ', path: '/shorts' },
                { name: 'સેવ કરેલા સમાચાર', path: '/saved' },
                { name: 'અમારા વિશે', path: '/about' },
                { name: 'સંપર્ક', path: '/contact' },
            ],
        },
    ];

    return (
        <>
            <div className={`drawer-overlay ${isOpen ? 'is-open' : ''}`} onClick={closeSidebar} aria-hidden="true"></div>
            <aside
                className={`drawer ${isOpen ? 'is-open' : ''}`}
                aria-label="મેનુ"
                aria-hidden={!isOpen}
                inert={isOpen ? undefined : ''}
            >
                <div className="drawer-head">
                    <span className="logo-crop drawer-logo"><img src="/logo.png" alt="ભારત સ્વરાજ" /></span>
                    <button className="drawer-close" onClick={closeSidebar} aria-label="મેનુ બંધ કરો">
                        <X size={22} />
                    </button>
                </div>
                <div className="tricolour" aria-hidden="true"><span></span><span></span><span></span></div>

                <nav className="drawer-body">
                    {groups.map((group) => (
                        <div key={group.title} className="drawer-group">
                            <h2 className="drawer-group-title">{group.title}</h2>
                            <ul>
                                {group.links.map((link) => (
                                    <li key={link.path}>
                                        <NavLink to={link.path} end className="drawer-link" onClick={closeSidebar}>
                                            {link.name}
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;
