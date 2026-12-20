import React, { useState, useEffect, useRef } from 'react';

export const ErrorReporting = () => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    return (
        <div className="fixed bottom-6 left-5 z-50" ref={wrapperRef}>
            <div className="relative flex flex-col items-start">
                {isOpen && (
                    <div className="absolute bottom-full left-0 mb-3 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3 transform transition-all origin-bottom-left scale-95 opacity-0 animate-scale-in">
                        <h4 className="font-brand text-sm font-bold text-slate-800 dark:text-slate-200">Report an Error or Feedback</h4>
                        <hr className="border-slate-200 dark:border-slate-700" />
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Help us improve by joining our community channels.
                        </p>
                        <div className="grid grid-cols-2 gap-1 bg-slate-200 dark:bg-slate-700/50 p-1 rounded-lg">
                            <a
                                href="https://chat.whatsapp.com/ESwg00h0z76Fotkn9EnEdO?mode=gi_t"
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex w-full justify-center items-center text-xs font-bold text-slate-700 bg-white dark:text-slate-400 dark:bg-slate-800 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900/20 transition-colors"
                            >
                                <i className="fa-brands fa-whatsapp text-lg"></i>
                            </a>
                            <a
                                href="https://t.me/+CTzB_o08AewwODdk" 
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex w-full justify-center items-center text-xs font-bold text-slate-700 bg-white dark:text-slate-400 dark:bg-slate-800 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900/20 transition-colors"
                            >
                                <i className="fa-brands fa-telegram text-lg"></i>
                            </a>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            You can also reach out on
                        </p>
                        <div className="grid grid-cols-2 gap-1 bg-slate-200 dark:bg-slate-700/50 p-1 rounded-lg">
                            <a
                                href="mailto:contactmaterea@gmail.com" 
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex w-full justify-center items-center text-xs font-bold text-slate-700 bg-white dark:text-slate-400 dark:bg-slate-800 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900/20 transition-colors"
                            >
                                <i className="fa-solid fa-envelope text-lg"></i>
                            </a>
                            <a
                                href="https://x.com/victort_io" 
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex w-full justify-center items-center text-xs font-bold text-slate-700 bg-white dark:text-slate-400 dark:bg-slate-800 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-900/20 transition-colors"
                            >
                                <i className="fa-brands fa-x-twitter text-lg"></i>
                            </a>
                        </div>
                    </div>
                )}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-10 h-10 rounded-full bg-indigo-950 hover:bg-black flex items-center justify-center shadow-lg transition-all transform hover:scale-110 active:scale-100 ${isOpen ? 'rotate-45' : ''}`}
                    aria-label="Report an error"
                >
                    <i className={`fa-solid ${isOpen ? 'fa-times' : 'fa-at'} text-base text-emerald-500 transition-all`}></i>
                </button>
            </div>

            <style>{`
                @keyframes scale-in {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .animate-scale-in { animation: scale-in 0.15s ease-out forwards; }
            `}</style>
        </div>
    );
};
