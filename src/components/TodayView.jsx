import { useEffect, useState } from 'react';
import './TodayView.css'

function TodayView({location, weatherIcon, today}) {
    if (!today) return;

    function getWeatherHeading() {
        const now = new Date();
        const hour = now.getHours();      // 0–23
        const isDaylight = hour >= 6 && hour < 18;

        if (today.snowfall > 0) return 'Snowing';
        if (today.rain > 0) return 'Raining';
        if (today.cloudCover > 50) return 'Cloudy';
        if (today.cloudCover > 30) {
            return isDaylight ? 'Mostly Sunny' : 'Mostly Clear';
        }
        return isDaylight ? 'Sunny' : 'Clear';
    }

    return (
        <>
            <div className="forecast-panel">
                <h2 className="location">{location}</h2>
                <div className="forecast-panel__info">
                    <div className="weather-icon">
                        <span className="material-symbols-outlined highlight" style={{ scale: '250%' }}>
                            {weatherIcon}
                        </span>
                    </div>
                    <h1 className="temp">{Math.round(today.temperature)}&deg;</h1>
                </div>
                <h2 className="weather-heading">{getWeatherHeading()}</h2>
            </div>
        </>
    );
}

export default TodayView