import React from 'react';
import { Search, User, Bell, ShieldCheck, Newspaper, X, Menu, Sun, Moon, LogOut, PenLine } from 'lucide-react';
import API_URL from '../config/api';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTheme } from '../context/ThemeContext';
import { NAV_CATEGORIES, categoryLabel, categoryPath, timeAgo } from '../utils/news';
import './Navbar.css';

const Navbar = ({ toggleSidebar }) => {
    const [user, setUser] = React.useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const { theme, toggleTheme } = useTheme();

    React.useEffect(() => {
        const checkUser = () => {
            try {
                const storedUser = localStorage.getItem('user');
                setUser(storedUser ? JSON.parse(storedUser) : null);
            } catch {
                setUser(null);
            }
        };

        checkUser();
        window.addEventListener('storage', checkUser);
        return () => window.removeEventListener('storage', checkUser);
    }, []);

    const [showCityModal, setShowCityModal] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedCity, setSelectedCity] = React.useState(null);
    const [loginStep, setLoginStep] = React.useState('none'); // 'none', 'landing'
    const [showMobileSearch, setShowMobileSearch] = React.useState(false);

    React.useEffect(() => {
        // After logging in to read the e-paper, open the city picker
        const searchParams = new URLSearchParams(location.search);
        if (searchParams.get('action') === 'econtent') {
            window.history.replaceState({}, '', '/');
            if (localStorage.getItem('user')) {
                setShowCityModal(true);
            }
        }
    }, [location]);

    // Close the mobile search when the page changes
    React.useEffect(() => {
        setShowMobileSearch(false);
    }, [location.pathname]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        window.dispatchEvent(new Event('storage'));
        navigate('/login');
    };

    const cities = [
        'Ahmedabad', 'NRG', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar',
        'Gandhinagar', 'Mehsana', 'Anand', 'Jamnagar', 'Junagadh',
        'Surendranagar', 'Navsari', 'Mumbai', 'Valsad', 'Bharuch',
        'Amreli', 'Banaskantha (Palanpur)', 'Kutch (Bhuj)'
    ];

    const filteredCities = cities.filter(city =>
        city.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleEContentClick = () => {
        if (user) {
            navigate('/e-content/rajkot');
        } else {
            setLoginStep('landing');
        }
    };

    const handleLoginToRead = () => {
        setLoginStep('none');
        navigate('/login?redirect=econtent');
    };

    const closeAllModals = () => {
        setLoginStep('none');
        setShowCityModal(false);
    };

    const handleCitySubmit = () => {
        if (selectedCity) {
            closeAllModals();
            navigate(`/e-content/${selectedCity.toLowerCase()}`);
        }
    };

    const [notifications, setNotifications] = React.useState([]);
    const [showNotifications, setShowNotifications] = React.useState(false);
    // Refs, not state: the polling timer must always see the latest values
    const lastNotificationId = React.useRef(null);
    const hasFetched = React.useRef(false);

    const fetchNotifications = async () => {
        try {
            const response = await fetch(`${API_URL}/api/general/notifications?t=${new Date().getTime()}`);
            if (response.ok) {
                const data = await response.json();
                setNotifications(data);

                if (data.length > 0) {
                    const latest = data[0];
                    // Show a toast only for a notification that arrived after the page loaded
                    if (hasFetched.current && latest._id !== lastNotificationId.current) {
                        toast(
                            <div className="news-toast" onClick={() => navigate(latest.link)}>
                                <span className="news-toast-mark" aria-hidden="true"><Newspaper size={18} /></span>
                                <div>
                                    <div className="news-toast-title">ભારત સ્વરાજ</div>
                                    <p className="news-toast-message">{latest.message}</p>
                                </div>
                            </div>,
                            {
                                className: 'news-toast-shell',
                                hideProgressBar: true,
                                closeButton: false,
                                autoClose: 5000,
                                position: 'top-right'
                            }
                        );
                    }
                    lastNotificationId.current = latest._id;
                }
                hasFetched.current = true;
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    React.useEffect(() => {
        fetchNotifications();
        // Poll every 3 minutes to keep load on the server low
        const interval = setInterval(fetchNotifications, 180000);
        return () => clearInterval(interval);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleNotificationClick = () => {
        if (!showNotifications) {
            fetchNotifications();
        }
        setShowNotifications(!showNotifications);
    };

    const [searchTerm, setSearchTerm] = React.useState('');

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
            setSearchTerm('');
        }
    };

    const searchForm = (extraClass = '') => (
        <form onSubmit={handleSearch} className={`mast-search ${extraClass}`} role="search">
            <Search size={18} className="mast-search-icon" aria-hidden="true" />
            <input
                type="search"
                placeholder="સમાચાર શોધો"
                aria-label="સમાચાર શોધો"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </form>
    );

    const today = new Date().toLocaleDateString('gu-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return (
        <>
            <header className="masthead">
                {/* One row on desktop: date and search | logo | reader controls.
                    On phones the logo drops to its own row under the controls. */}
                <div className="mast-inner">
                    <button className="mast-icon-btn mast-menu" onClick={toggleSidebar} aria-label="મેનુ ખોલો">
                        <Menu size={22} />
                    </button>

                    <div className="mast-left">
                        <span className="mast-date">{today}</span>
                        {searchForm('mast-search-desktop')}
                    </div>

                    {/* Logo, centred, on the sun from its own artwork */}
                    <div className="mast-nameplate">
                        <span className="mast-rule is-left" aria-hidden="true"></span>
                        <Link to="/" className="mast-logo" aria-label="ભારત સ્વરાજ હોમ">
                            <img src="/logo-wide.webp" alt="ભારત સ્વરાજ" width="880" height="232" />
                        </Link>
                        <span className="mast-rule is-right" aria-hidden="true"></span>
                    </div>

                    <div className={`mast-actions ${user?.role === 'admin' ? 'is-admin' : ''}`}>
                        <Link to="/category/editorial" className="mast-link">
                            <PenLine size={17} />
                            <span>તંત્રીલેખ</span>
                        </Link>

                        <button onClick={handleEContentClick} className="mast-link mast-epaper">
                            <Newspaper size={17} />
                            <span>ઈ-પેપર</span>
                        </button>

                        {user?.role === 'admin' && (
                            <Link to="/admin" className="mast-link">
                                <ShieldCheck size={17} />
                                <span>Admin</span>
                            </Link>
                        )}

                        <button
                            className="mast-icon-btn mast-search-toggle"
                            onClick={() => setShowMobileSearch((v) => !v)}
                            aria-label="શોધો"
                            aria-expanded={showMobileSearch}
                        >
                            {showMobileSearch ? <X size={20} /> : <Search size={20} />}
                        </button>

                        <button
                            className="mast-icon-btn"
                            onClick={toggleTheme}
                            aria-label={theme === 'dark' ? 'લાઇટ મોડ' : 'ડાર્ક મોડ'}
                            title={theme === 'dark' ? 'લાઇટ મોડ' : 'ડાર્ક મોડ'}
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        <div className="notification-wrapper">
                            <button
                                className="mast-icon-btn"
                                onClick={handleNotificationClick}
                                aria-label="સૂચનાઓ"
                                aria-expanded={showNotifications}
                            >
                                <Bell size={20} />
                                {notifications.length > 0 && <span className="mast-dot" aria-hidden="true"></span>}
                            </button>

                            {showNotifications && (
                                <div className="notification-dropdown">
                                    <div className="notification-header">
                                        <h3>સૂચનાઓ</h3>
                                        <button onClick={() => setShowNotifications(false)} aria-label="બંધ કરો"><X size={16} /></button>
                                    </div>
                                    <div className="notification-list">
                                        {notifications.length > 0 ? (
                                            notifications.map((notif) => (
                                                <Link
                                                    key={notif._id}
                                                    to={notif.link || '/'}
                                                    className="notification-item"
                                                    onClick={() => setShowNotifications(false)}
                                                >
                                                    <span className={`notification-kind ${notif.type === 'econtent' ? 'is-paper' : ''}`} aria-hidden="true"></span>
                                                    <span className="notification-content">
                                                        <span className="notification-message">{notif.message}</span>
                                                        <span className="notification-time">{timeAgo(notif.createdAt)}</span>
                                                    </span>
                                                </Link>
                                            ))
                                        ) : (
                                            <div className="no-notifications">હમણાં કોઈ નવી સૂચના નથી</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {user ? (
                            <div className="mast-user">
                                <span className="mast-avatar" title={user.username} aria-hidden="true">
                                    {(user.username || '?').trim().charAt(0).toUpperCase()}
                                </span>
                                <button onClick={handleLogout} className="mast-icon-btn" aria-label="લૉગઆઉટ" title="લૉગઆઉટ">
                                    <LogOut size={19} />
                                </button>
                            </div>
                        ) : (
                            <Link to="/login" className="btn btn-sun mast-login">
                                <User size={17} />
                                <span>લૉગિન</span>
                            </Link>
                        )}
                    </div>
                </div>

                {showMobileSearch && <div className="mast-search-row">{searchForm()}</div>}

<div className="tricolour" aria-hidden="true"><span></span><span></span><span></span></div>
            </header>

            <nav className="section-bar" aria-label="વિભાગો">
                <div className="section-bar-inner">
                    <NavLink to="/" end className="section-link">મુખ્ય</NavLink>
                    {NAV_CATEGORIES.map((cat) => (
                        <NavLink key={cat} to={categoryPath(cat)} className="section-link">
                            {categoryLabel(cat)}
                        </NavLink>
                    ))}
                    <NavLink to="/trending" className="section-link">ટ્રેન્ડિંગ</NavLink>
                    <NavLink to="/shorts" className="section-link">શોર્ટ્સ</NavLink>
                </div>
            </nav>

            {/* E-paper: ask to log in first */}
            {loginStep === 'landing' && (
                <div className="city-modal-overlay" onClick={closeAllModals}>
                    <div className="login-modal-landing" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="epaper-title">
                        <button onClick={closeAllModals} className="city-modal-close-absolute" aria-label="બંધ કરો">
                            <X size={22} />
                        </button>
                        <div className="login-landing-content">
                            <div className="login-landing-image-placeholder" aria-hidden="true">
                                <Newspaper size={40} />
                            </div>
                            <h2 id="epaper-title">ભારત સ્વરાજ ઈ-પેપર</h2>
                            <p>ગુજરાત અને મુંબઈના શહેરોની આવૃત્તિ ઓનલાઇન વાંચો. વાંચવા માટે લૉગિન કરો.</p>
                            <button className="btn btn-sun login-action-btn" onClick={handleLoginToRead}>
                                લૉગિન કરીને વાંચો
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* E-paper: city picker */}
            {showCityModal && (
                <div className="city-modal-overlay" onClick={closeAllModals}>
                    <div className="city-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="city-title">
                        <div className="city-modal-header">
                            <h3 id="city-title">શહેર પસંદ કરો</h3>
                            <div className="city-search-wrapper">
                                <Search size={16} className="city-search-icon" aria-hidden="true" />
                                <input
                                    type="text"
                                    placeholder="શહેર શોધો"
                                    className="city-search-input"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="city-grid">
                            {filteredCities.map(city => (
                                <button
                                    key={city}
                                    className={`city-btn ${selectedCity === city ? 'selected' : ''}`}
                                    onClick={() => setSelectedCity(city)}
                                    aria-pressed={selectedCity === city}
                                >
                                    {city}
                                </button>
                            ))}
                        </div>

                        <div className="city-modal-footer">
                            <button
                                className="btn btn-primary"
                                onClick={handleCitySubmit}
                                disabled={!selectedCity}
                            >
                                {selectedCity ? `${selectedCity} ઈ-પેપર ખોલો` : 'શહેર પસંદ કરો'}
                            </button>
                        </div>

                        <button onClick={closeAllModals} className="city-modal-close-absolute" aria-label="બંધ કરો">
                            <X size={22} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
