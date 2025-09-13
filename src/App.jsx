import React from 'react'
import { useEffect, useState } from "react";
import TodayView from "./components/TodayView";
import TimeView from "./components/TimeView";
import useEmblaCarousel from 'embla-carousel-react'
import { animate, stagger } from "motion"
import Day from './components/Day';

function App() {
    const [emblaRef, emblaApi] = useEmblaCarousel({dragFree: true, skipSnaps: true});
    const [weather, setWeather] = useState();
    const fullDay = weather ? getForecasts(weather, fullDayTimestamps(weather)) : [];

    function getForecast(weather, targetTimestamp) {
        if (!weather?.hourly) return null;

        let idx = 0;
        let smallestDiff = Infinity;
        weather.hourly.time.forEach((t, i) => {
            const weatherTime = new Date(t).getTime();
            const diff = Math.abs(targetTimestamp - weatherTime);
            if (diff < smallestDiff) {
                smallestDiff = diff;
                idx = i;
            }
        });

        return {
            stamp: targetTimestamp,
            time: weather.hourly.time[idx],
            temperature: weather.hourly.temperature_2m[idx],
            windSpeed: weather.hourly.wind_speed_10m[idx],
            precipProb: weather.hourly.precipitation_probability[idx],
            precipitation: weather.hourly.precipitation[idx],
            cloudCover: weather.hourly.cloud_cover[idx],
            snowfall: weather.hourly.snowfall[idx],
            rain: weather.hourly.rain[idx],
            showers: weather.hourly.showers[idx],
        }
    }

    function isoDate(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function getForecasts(weather, targetTimestamps) {
        if (!Array.isArray(targetTimestamps)) return [];
        return targetTimestamps.map((ts) => getForecast(weather, ts)).filter(Boolean) // remove nulls
    }

    function fullDayTimestamps(weather, date = new Date()) {
    if (!weather?.hourly?.time) return [];
    const day = isoDate(date);
    return weather.hourly.time
        .filter((t) => t.startsWith(day))
        .map((t) => new Date(t).getTime());
    }

    function dayLabel(isoDateString) {
        const d = new Date(isoDateString);
        const today = new Date();

        if (
            d.getFullYear() === today.getFullYear() &&
            d.getMonth() === today.getMonth() &&
            d.getDate() === today.getDate()
        ) {
            return "Today";
        }

        return d.toLocaleDateString(undefined, { weekday: "short" });
    }

    function isDaylight() {
        const h = new Date().getHours();
        return h >= 6 && h < 18;
    }

    function timeFormat(time) {
        const now = new Date();
        const t = new Date(time);
        if (now.getHours() === t.getHours() &&
            now.getFullYear() === t.getFullYear() &&
            now.getMonth() === t.getMonth() &&
            now.getDate() === t.getDate()) {
            return 'Now';
        }
        return t.toTimeString().slice(0,5);
    }
    
    function getCorrectIcon(weather, timestamp) {
        if (!weather || !timestamp) return;
        const forecast = getForecast(weather, timestamp);
        if (!forecast) return;

        if ((forecast.snowfall ?? 0) > 0) return 'snowing';
        if ((forecast.rain ?? 0) > 0 || (forecast.showers ?? 0) > 0) return 'rainy';
        if ((forecast.cloudCover ?? 0) > 50) return 'cloud';
        if ((forecast.cloudCover ?? 0) > 30) {
            return isDaylight() ? 'partly_cloudy_day' : 'partly_cloudy_night';
        }
        return isDaylight() ? 'clear_day' : 'clear_night';
    }

    function getWeekDailySummaries(weather) {
        if (!weather?.daily?.time) return [];
        return weather.daily.time.map((date, i) => ({
            date,
            tMax: weather.daily.temperature_2m_max?.[i],
            tMin: weather.daily.temperature_2m_min?.[i],
        }));
    }

    useEffect(() => {
        function getTimeOfDay() {
            const now = new Date().getHours();
            if (now >= 5 && now < 11) return 'morning'
            if (now >= 11 && now < 17) return 'day';
            if (now >= 17 && now < 21) return 'evening'
            return 'night'
        }
        function setBackground() {
            document.body.dataset.theme = getTimeOfDay();
        }
        setBackground();
    }, []);

    useEffect(() => {
        const api = "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,wind_speed_10m,precipitation_probability,precipitation,snowfall,rain,showers,cloud_cover&timezone=auto";
        fetch(api)
            .then((res) => {
                if (!res.ok) {
                    throw new Error('Network response was not ok');
                }
                return res.json();
            })
            .then((data) => {
                setWeather(data);
                console.log(data);
            })
            .catch((error) => {
                console.error('There was a problem with the fetch operation:', error);
        });
    }, []);

    useEffect(() => {
        if (!emblaApi || !fullDay.length) return;

        const nowHour = new Date().getHours();
        const index = fullDay.findIndex(f => new Date(f.time).getHours() === nowHour);

        if (index >= 0) {
            emblaApi.scrollTo(index, true);
        }
    }, [emblaApi, fullDay]);


    return (
        <>
            <TodayView location="Warsaw, PL" weatherIcon={getCorrectIcon(weather, Date.now())} today={getForecast(weather, Date.now())} />
            <div className="temp-data glass-card embla" ref={emblaRef}>
                <div className="embla__container">
                    {weather && getForecasts(weather, fullDayTimestamps(weather)).map((n, idx) => (
                        <TimeView key={`${n.time}-${idx}`} stagger={idx} time={timeFormat(n.time)} icon={getCorrectIcon(weather, n.stamp)} temperature={Math.round(n.temperature)}/>
                    ))}
                </div>
            </div>
            <div className="glass-card other-days">
                <h2>Week</h2>
                {weather && getWeekDailySummaries(weather).map((d, idx) => {
                    const noonStamp = new Date(`${d.date}T12:00`).getTime();
                    const noonForecast = getForecast(weather, noonStamp);
                    return (
                        <Day key={`${d.date}-${idx}`} stagger={idx} label={dayLabel(d.date)} icon={getCorrectIcon(weather, noonStamp)} high={Math.round(d.tMax)} low={Math.round(d.tMin)} precipProb={noonForecast?.precipProb} />
                    );
                })}                
            </div>
        </>
    );
}

export default App