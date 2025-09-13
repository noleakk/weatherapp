import { motion } from "motion/react"

function TimeView({stagger, time, icon, temperature}) {
    return (
        <motion.div className="temp-data__item embla__slide" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: (stagger * 0.005)}}>
            <p>{time}</p>
            <div className="weather-icon">
                <span className="material-symbols-rounded" style={{ scale: '180%' }}>
                    {icon}
                </span>
            </div>
            <p>{temperature}&deg;</p>
        </motion.div>
    );
}

export default TimeView