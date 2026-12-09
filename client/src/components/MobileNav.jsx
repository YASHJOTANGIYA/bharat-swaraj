import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, PlaySquare, Newspaper, Bookmark } from 'lucide-react';
import './MobileNav.css';

// Bottom navigation for phones: the four places readers go most
const MobileNav = () => {
    const navigate = useNavigate();

    const openEpaper = () => {
        const loggedIn = Boolean(localStorage.getItem('user'));
        navigate(loggedIn ? '/e-content/rajkot' : '/login?redirect=econtent');
    };

    return (
        <nav className="mobile-nav" aria-label="મુખ્ય વિભાગો">
            <NavLink to="/" end className="mobile-nav-item">
                <Home size={22} />
                <span>મુખ્ય</span>
            </NavLink>
            <NavLink to="/shorts" className="mobile-nav-item">
                <PlaySquare size={22} />
                <span>શોર્ટ્સ</span>
            </NavLink>
            <button type="button" className="mobile-nav-item" onClick={openEpaper}>
                <Newspaper size={22} />
                <span>ઈ-પેપર</span>
            </button>
            <NavLink to="/saved" className="mobile-nav-item">
                <Bookmark size={22} />
                <span>સેવ કરેલા</span>
            </NavLink>
        </nav>
    );
};

export default MobileNav;
