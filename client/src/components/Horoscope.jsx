import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import './Horoscope.css';

const RASHI = [
    { name: 'મેષ', letters: 'અ, લ, ઈ' },
    { name: 'વૃષભ', letters: 'બ, વ, ઉ' },
    { name: 'મિથુન', letters: 'ક, છ, ઘ' },
    { name: 'કર્ક', letters: 'ડ, હ' },
    { name: 'સિંહ', letters: 'મ, ટ' },
    { name: 'કન્યા', letters: 'પ, ઠ, ણ' },
    { name: 'તુલા', letters: 'ર, ત' },
    { name: 'વૃશ્ચિક', letters: 'ન, ય' },
    { name: 'ધન', letters: 'ભ, ધ, ફ, ઢ' },
    { name: 'મકર', letters: 'ખ, જ' },
    { name: 'કુંભ', letters: 'ગ, શ, સ, ષ' },
    { name: 'મીન', letters: 'દ, ચ, ઝ, થ' },
];

const PREDICTIONS = [
    'આજે વિકાસની નવી તકો મળશે. ફેરફારને ખુલ્લા મનથી સ્વીકારો.',
    'પોતાનાં લક્ષ્યો પર ધ્યાન આપો. મહેનત સફળતા અપાવશે.',
    'કોઈ અણધારી મુલાકાત દિવસ ખુશનુમા બનાવશે.',
    'આજે અંતરાત્માનો અવાજ સાંભળો, મુશ્કેલ નિર્ણયમાં માર્ગ મળશે.',
    'સર્જનાત્મક શક્તિ વધુ રહેશે. નવી રીતે કામ ઉકેલી શકશો.',
    'ધીરજ રાખો. સારું પરિણામ રાહ જોનારને મળે છે.',
    'આર્થિક બાબતો સાનુકૂળ રહેશે. ભવિષ્યનું આયોજન કરવા સારો દિવસ.',
    'જૂના મિત્ર સાથે ફરી સંપર્ક થશે અને આનંદ મળશે.',
    'થોડો સમય પોતાના માટે કાઢો. આરામ મનને મજબૂત રાખશે.',
    'આજે સાથે મળીને કામ કરવાથી સારું પરિણામ મળશે.',
    'કંઈક નવું અજમાવવાનો કે નવી જગ્યાએ જવાનો યોગ છે.',
    'મહેનતનું ફળ મળવાની તૈયારી છે. લક્ષ્ય પર ધ્યાન રાખો.',
];

const COLOURS = ['લાલ', 'પીળો', 'લીલો', 'વાદળી', 'સફેદ', 'કેસરી', 'જાંબલી', 'ગુલાબી', 'ભૂરો'];

// Same answer all day for a given rashi: based on the date, not on chance
const dayKey = () => {
    const d = new Date();
    return d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate();
};

const readingFor = (index) => {
    const key = dayKey() + index * 7;
    return {
        text: PREDICTIONS[key % PREDICTIONS.length],
        number: (key % 9) + 1,
        colour: COLOURS[(key + index) % COLOURS.length],
    };
};

const Horoscope = () => {
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        if (selected === null) return undefined;
        const onKey = (e) => e.key === 'Escape' && setSelected(null);
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [selected]);

    const today = new Date().toLocaleDateString('gu-IN', { day: 'numeric', month: 'long' });
    const reading = selected !== null ? readingFor(selected) : null;

    return (
        <section className="widget rashi" aria-labelledby="rashi-title">
            <div className="widget-head">
                <h2 id="rashi-title" className="widget-title">આજનું રાશિફળ</h2>
                <span className="widget-sub">{today}</span>
            </div>

            <div className="rashi-grid">
                {RASHI.map((r, i) => (
                    <button key={r.name} className="rashi-btn" onClick={() => setSelected(i)}>
                        {r.name}
                    </button>
                ))}
            </div>

            {reading && (
                <div className="rashi-overlay" onClick={() => setSelected(null)}>
                    <div
                        className="rashi-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="rashi-dialog-title"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button className="rashi-close" onClick={() => setSelected(null)} aria-label="બંધ કરો" autoFocus>
                            <X size={20} />
                        </button>
                        <h3 id="rashi-dialog-title" className="rashi-name">{RASHI[selected].name}</h3>
                        <p className="rashi-letters">અક્ષર: {RASHI[selected].letters}</p>
                        <p className="rashi-text">{reading.text}</p>
                        <dl className="rashi-facts">
                            <div>
                                <dt>શુભ અંક</dt>
                                <dd>{reading.number}</dd>
                            </div>
                            <div>
                                <dt>શુભ રંગ</dt>
                                <dd>{reading.colour}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            )}
        </section>
    );
};

export default Horoscope;
