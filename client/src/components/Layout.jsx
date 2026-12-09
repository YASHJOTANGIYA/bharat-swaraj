import React, { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';
import MobileNav from './MobileNav';
import BreakingNewsTicker from './BreakingNewsTicker';
import './Layout.css';

const Layout = ({ children }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { pathname } = useLocation();

    const toggleMenu = useCallback(() => setIsMenuOpen((open) => !open), []);
    const closeMenu = useCallback(() => setIsMenuOpen(false), []);

    // Start every new page at the top
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="layout">
            <a href="#main" className="skip-link">મુખ્ય સામગ્રી પર જાઓ</a>
            <Navbar toggleSidebar={toggleMenu} />
            <Sidebar isOpen={isMenuOpen} closeSidebar={closeMenu} />
            <BreakingNewsTicker />
            <main id="main" className="layout-main">
                {children}
            </main>
            <Footer />
            <MobileNav />
        </div>
    );
};

export default Layout;
