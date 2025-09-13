import { motion } from "motion/react"

function Day({stagger, label, icon, precipProb, high, low}) {
    return (
        <>
            <motion.div className="other-days__item" initial={{ translateX: '-50px', opacity: 0 }} animate={{ translateX: '0', opacity: 1 }} transition={{ delay: (stagger * 0.08)}}>
                <p className="od-label">{label}</p>

                <div className="od-precip">
                    <span className="material-symbols-rounded od-icon">{icon}</span>
                    <p className="od-num">{precipProb}%</p>
                </div>

                <div className="od-range">
                    <span className="od-num">{low}&deg;</span>
                    <div className="od-range__bar" aria-hidden="true" />
                    <span className="od-num">{high}&deg;</span>
                </div>
            </motion.div> 
        </>
    );
}

export default Day