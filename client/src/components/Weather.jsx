import React, { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, CloudSun, CloudFog, CloudLightning, Wind, Droplets } from 'lucide-react';
import './Weather.css';

// Rajkot
const LAT = 22.3039;
const LON = 70.8022;

// WMO weather codes (https://open-meteo.com/en/docs) in Gujarati
const describe = (code) => {
    if (code === 0) return { text: 'આકાશ ચોખ્ખું', Icon: Sun };
    if (code === 1 || code === 2) return { text: 'આંશિક વાદળછાયું', Icon: CloudSun };
    if (code === 3) return { text: 'વાદળછાયું', Icon: Cloud };
    if (code === 45 || code === 48) return { text: 'ધુમ્મસ', Icon: CloudFog };
    if (code >= 95) return { text: 'વાવાઝોડું', Icon: CloudLightning };
    if (code >= 51) return { text: 'વરસાદ', Icon: CloudRain };
    return { text: 'સામાન્ય', Icon: Sun };
};

const Weather = () => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                const response = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
                );
                setWeather(await response.json());
            } catch (error) {
                console.error('Error fetching weather:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchWeather();
    }, []);

    if (loading) {
        return (
            <section className="widget widget-loading" aria-label="હવામાન">
                <div className="spinner"></div>
            </section>
        );
    }

    if (!weather?.current) return null;

    const { current, daily } = weather;
    const { text, Icon } = describe(current.weather_code);

    return (
        <section className="widget weather" aria-labelledby="weather-title">
            <div className="widget-head">
                <h2 id="weather-title" className="widget-title">રાજકોટનું હવામાન</h2>
                <span className="widget-sub">હમણાં</span>
            </div>

            <div className="weather-now">
                <Icon size={44} className="weather-icon" aria-hidden="true" />
                <div>
                    <div className="weather-temp">{Math.round(current.temperature_2m)}°</div>
                    <div className="weather-desc">{text}</div>
                </div>
            </div>

            <dl className="weather-facts">
                <div>
                    <dt>મહત્તમ</dt>
                    <dd>{Math.round(daily.temperature_2m_max[0])}°</dd>
                </div>
                <div>
                    <dt>લઘુત્તમ</dt>
                    <dd>{Math.round(daily.temperature_2m_min[0])}°</dd>
                </div>
                <div>
                    <dt><Droplets size={13} aria-hidden="true" /> ભેજ</dt>
                    <dd>{current.relative_humidity_2m}%</dd>
                </div>
                <div>
                    <dt><Wind size={13} aria-hidden="true" /> પવન</dt>
                    <dd>{Math.round(current.wind_speed_10m)} કિમી/કલાક</dd>
                </div>
            </dl>
        </section>
    );
};

export default Weather;
