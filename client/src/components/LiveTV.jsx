import React, { useState } from 'react';
import { PlayMark } from './NewsCard';
import './LiveTV.css';

const CHANNEL_URL = 'https://www.youtube.com/@bharatswarajweekly2359';
const PLAYLIST_ID = 'UUlhHd2VV7i-aMEXV63La1Lw'; // the channel's uploads

// The channel's newest uploads. The YouTube player loads only after the reader presses play.
const LiveTV = () => {
    const [isPlaying, setIsPlaying] = useState(false);

    return (
        <section className="widget tv" aria-labelledby="tv-title">
            <div className="widget-head">
                <h2 id="tv-title" className="widget-title">ભારત સ્વરાજ વીડિયો</h2>
                <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="tv-channel">
                    YouTube ચેનલ
                </a>
            </div>

            <div className="tv-frame">
                {isPlaying ? (
                    <iframe
                        src={`https://www.youtube.com/embed?listType=playlist&list=${PLAYLIST_ID}&autoplay=1`}
                        title="ભારત સ્વરાજના નવા વીડિયો"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                ) : (
                    <button className="tv-start" onClick={() => setIsPlaying(true)}>
                        <span className="tv-start-logo logo-crop" aria-hidden="true"><img src="/logo.png" alt="" loading="lazy" /></span>
                        <PlayMark />
                        <span className="tv-start-label">નવા વીડિયો ચલાવો</span>
                    </button>
                )}
            </div>
        </section>
    );
};

export default LiveTV;
