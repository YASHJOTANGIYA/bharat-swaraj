import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube } from 'lucide-react';
import API_URL from '../config/api';
import { NAV_CATEGORIES, categoryLabel, categoryPath } from '../utils/news';
import './Footer.css';

const XIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

const WhatsAppIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
);

const SOCIALS = [
    { label: 'WhatsApp ગ્રુપ', href: 'https://chat.whatsapp.com/LSqhN8gZPvxBK8rb1t0Hdk', icon: <WhatsAppIcon /> },
    { label: 'YouTube', href: 'https://www.youtube.com/@bharatswarajweekly2359', icon: <Youtube size={18} /> },
    { label: 'Facebook', href: 'https://www.facebook.com/bharat.swaraj.1', icon: <Facebook size={18} /> },
    { label: 'Instagram', href: 'https://www.instagram.com/bharatswarajweekly', icon: <Instagram size={18} /> },
    { label: 'X', href: 'https://x.com/BharatSwaraj_94', icon: <XIcon /> },
];

const Footer = () => {
    const [email, setEmail] = React.useState('');
    const [status, setStatus] = React.useState({ state: 'idle', message: '' });

    const handleSubscribe = async (e) => {
        e.preventDefault();
        setStatus({ state: 'loading', message: '' });
        try {
            const response = await fetch(`${API_URL}/api/general/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await response.json().catch(() => ({}));
            if (response.ok) {
                setStatus({ state: 'done', message: 'આભાર! નવા સમાચાર આવશે ત્યારે અમે તમને ઈમેલ કરીશું.' });
                setEmail('');
            } else {
                setStatus({ state: 'error', message: data.message || 'સબ્સ્ક્રાઇબ ન થયું. ઈમેલ તપાસીને ફરી પ્રયાસ કરો.' });
            }
        } catch {
            setStatus({ state: 'error', message: 'સર્વર સુધી પહોંચી શકાયું નહીં. થોડી વાર પછી ફરી પ્રયાસ કરો.' });
        }
    };

    return (
        <footer className="footer">
            <div className="tricolour" aria-hidden="true"><span></span><span></span><span></span></div>
            <div className="footer-inner">
                <div className="footer-brand">
                    <Link to="/" className="footer-logo" aria-label="ભારત સ્વરાજ હોમ">
                        <img src="/logo-footer.webp" alt="ભારત સ્વરાજ" width="720" height="268" loading="lazy" />
                    </Link>
                    <p className="footer-about">
                        ભારત સ્વરાજ સાપ્તાહિક: સૌરાષ્ટ્ર અને ગુજરાતના ગામ-શહેરના સમાચાર, વીડિયો રિપોર્ટ અને ઈ-પેપર.
                    </p>
                    <ul className="footer-socials">
                        {SOCIALS.map((s) => (
                            <li key={s.label}>
                                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                                    {s.icon}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="footer-col">
                    <h2 className="footer-heading">વિભાગો</h2>
                    <ul>
                        {NAV_CATEGORIES.slice(0, 6).map((cat) => (
                            <li key={cat}><Link to={categoryPath(cat)}>{categoryLabel(cat)}</Link></li>
                        ))}
                        <li><Link to="/category/editorial">તંત્રીલેખ</Link></li>
                    </ul>
                </div>

                <div className="footer-col">
                    <h2 className="footer-heading">ભારત સ્વરાજ</h2>
                    <ul>
                        <li><Link to="/about">અમારા વિશે</Link></li>
                        <li><Link to="/contact">સંપર્ક</Link></li>
                        <li><Link to="/privacy">પ્રાઇવસી પોલિસી</Link></li>
                        <li><Link to="/terms">નિયમો અને શરતો</Link></li>
                        <li><Link to="/cookie-policy">કૂકી પોલિસી</Link></li>
                    </ul>
                </div>

                <div className="footer-col footer-newsletter">
                    <h2 className="footer-heading">ઈમેલ પર સમાચાર</h2>
                    <p>નવા સમાચાર અને ઈ-પેપર આવે ત્યારે ઈમેલ મેળવો.</p>
                    {status.state === 'done' ? (
                        <p className="footer-note is-ok" role="status">{status.message}</p>
                    ) : (
                        <form className="newsletter-form" onSubmit={handleSubscribe}>
                            <label htmlFor="footer-email" className="sr-only">ઈમેલ</label>
                            <input
                                id="footer-email"
                                type="email"
                                placeholder="તમારો ઈમેલ"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                            <button type="submit" className="btn btn-sun" disabled={status.state === 'loading'}>
                                {status.state === 'loading' ? 'થઈ રહ્યું છે…' : 'સબ્સ્ક્રાઇબ કરો'}
                            </button>
                        </form>
                    )}
                    {status.state === 'error' && <p className="footer-note is-error" role="alert">{status.message}</p>}
                </div>
            </div>

            <div className="footer-bottom">
                <p>© {new Date().getFullYear()} ભારત સ્વરાજ સાપ્તાહિક</p>
            </div>
        </footer>
    );
};

export default Footer;
