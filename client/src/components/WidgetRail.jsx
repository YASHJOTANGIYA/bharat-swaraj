import React from 'react';
import Weather from './Weather';
import LiveTV from './LiveTV';
import GoldRate from './GoldRate';
import Horoscope from './Horoscope';

// Right-hand column on desktop (below the news on phones)
const WidgetRail = () => (
    <aside className="widget-rail" aria-label="હવામાન, વીડિયો અને બજાર">
        <LiveTV />
        <Weather />
        <GoldRate />
        <Horoscope />
    </aside>
);

export default WidgetRail;
