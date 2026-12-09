import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../config/api';
import './GoldRate.css';

const formatPrice = (price) => `₹${Math.round(price).toLocaleString('en-IN')}`;

// Gold and silver prices from the server (converted from the international rate, refreshed every 30 minutes)
const GoldRate = () => {
    const [rates, setRates] = useState(() => {
        try {
            const cached = JSON.parse(localStorage.getItem('goldRatesV2') || 'null');
            return cached && cached.gold24k ? cached : null;
        } catch {
            return null;
        }
    });
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/general/gold-rate`);
                if (!data || !data.gold24k) throw new Error('Invalid data received');
                const next = {
                    gold24k: data.gold24k,
                    gold22k: data.gold22k,
                    silver1kg: data.silver1kg,
                    timestamp: data.timestamp || new Date().toISOString(),
                };
                setRates(next);
                setFailed(false);
                // Keep only fresh rates for the next visit
                if (!data.isFallback) localStorage.setItem('goldRatesV2', JSON.stringify(next));
            } catch (err) {
                console.error('Error fetching gold rates:', err);
                setFailed(true);
            }
        };

        fetchRates();
        const interval = setInterval(fetchRates, 15 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    if (!rates) {
        if (failed) return null;
        return (
            <section className="widget widget-loading" aria-label="સોના-ચાંદીના ભાવ">
                <div className="spinner"></div>
            </section>
        );
    }

    const at = new Date(rates.timestamp);
    // A saved rate older than two days is too old to show
    if (Date.now() - at.getTime() > 2 * 24 * 60 * 60 * 1000) return null;
    const updated = at.toDateString() === new Date().toDateString()
        ? at.toLocaleTimeString('gu-IN', { hour: '2-digit', minute: '2-digit' })
        : at.toLocaleDateString('gu-IN', { day: 'numeric', month: 'long' });

    const rows = [
        { label: 'સોનું 24 કેરેટ', unit: '10 ગ્રામ', value: rates.gold24k },
        { label: 'સોનું 22 કેરેટ', unit: '10 ગ્રામ', value: rates.gold22k },
        { label: 'ચાંદી', unit: '1 કિલો', value: rates.silver1kg },
    ];

    return (
        <section className="widget gold" aria-labelledby="gold-title">
            <div className="widget-head">
                <h2 id="gold-title" className="widget-title">સોના-ચાંદીના ભાવ</h2>
                <span className="widget-sub">{updated} સુધી</span>
            </div>

            <ul className="gold-list">
                {rows.map((row) => (
                    <li key={row.label} className="gold-row">
                        <span>
                            <span className="gold-label">{row.label}</span>
                            <span className="gold-unit">{row.unit}</span>
                        </span>
                        <span className="gold-price">{formatPrice(row.value)}</span>
                    </li>
                ))}
            </ul>

            <p className="widget-note">આંતરરાષ્ટ્રીય ભાવ પરથી અંદાજ. સ્થાનિક બજારમાં ટેક્સ અને ઘડામણ ઉમેરાય છે.</p>
        </section>
    );
};

export default GoldRate;
