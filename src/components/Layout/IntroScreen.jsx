import React from 'react';
import { motion } from 'framer-motion';

export default function IntroScreen({ onComplete, theme }) {
    React.useEffect(() => {
        const timer = setTimeout(() => {
            onComplete();
        }, 3500);

        return () => clearTimeout(timer);
    }, [onComplete]);

    const isDark = theme === 'dark';

    return (
        <motion.div
            // Dynamic background based on theme
            className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden
                ${isDark ? 'bg-slate-950' : 'bg-slate-50'}
            `}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
        >
            {/* Ambient Background Glows */}
            <motion.div
                className={`absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] 
                    ${isDark ? 'bg-indigo-600/20' : 'bg-indigo-400/20'}
                `}
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.2, 0.3, 0.2],
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
            <motion.div
                className={`absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[120px]
                    ${isDark ? 'bg-violet-600/20' : 'bg-violet-400/20'}
                `}
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.2, 0.3, 0.2],
                }}
                transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 1
                }}
            />

            {/* Main Content Container */}
            <div className="relative z-10 flex flex-col items-center">

                {/* Logo Section */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{
                        duration: 1.2,
                        ease: [0.22, 1, 0.36, 1]
                    }}
                    className="relative mb-8"
                >
                    {/* Inner Glow behind logo - adjusted for light mode visibility */}
                    <div className={`absolute inset-0 blur-2xl rounded-full transform scale-75 
                        ${isDark ? 'bg-indigo-500/30' : 'bg-indigo-500/20'}
                    `} />

                    <img
                        src="/dananeer_logo.png"
                        alt="Dananeer Logo"
                        className="w-32 h-32 object-contain relative z-10 drop-shadow-2xl rounded-[2rem]"
                    />
                </motion.div>

                {/* Text Section */}
                <div className="text-center space-y-2">
                    {/* Removed overflow-hidden to fix clipped dots and added pt-2 to give breathing room */}
                    <div className="pt-2 pb-2">
                        <motion.h1
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{
                                delay: 0.4,
                                duration: 1,
                                ease: [0.22, 1, 0.36, 1]
                            }}
                            // Adjusted text color/gradient for light mode
                            className={`text-5xl font-black font-[Cairo] tracking-tight bg-clip-text text-transparent
                                ${isDark
                                    ? 'bg-gradient-to-b from-white to-white/70'
                                    : 'bg-gradient-to-b from-slate-900 to-slate-700'
                                }
                            `}
                            style={{ lineHeight: 1.5, paddingBottom: 10 }} // Extra safety for dots
                        >
                            دنانير
                        </motion.h1>
                    </div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1, duration: 1 }}
                        className="flex items-center justify-center gap-2"
                    >
                        <div className={`h-[1px] w-8 bg-gradient-to-r from-transparent 
                             ${isDark ? 'to-indigo-500/50' : 'to-indigo-500/30'}
                         `} />
                        <p className={`text-sm font-medium tracking-widest font-[Cairo] uppercase
                            ${isDark ? 'text-indigo-200/60' : 'text-indigo-900/60'}
                        `}>
                            نظـام إدارة الديـون
                        </p>
                        <div className={`h-[1px] w-8 bg-gradient-to-l from-transparent
                             ${isDark ? 'to-indigo-500/50' : 'to-indigo-500/30'}
                        `} />
                    </motion.div>
                </div>
            </div>

            {/* Bottom Loading Indicator */}
            <motion.div
                className={`absolute bottom-12 w-48 h-1 rounded-full overflow-hidden
                    ${isDark ? 'bg-white/5' : 'bg-slate-900/5'}
                `}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
            >
                <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{
                        repeat: Infinity,
                        duration: 1.5,
                        ease: "linear"
                    }}
                />
            </motion.div>

        </motion.div>
    );
}
