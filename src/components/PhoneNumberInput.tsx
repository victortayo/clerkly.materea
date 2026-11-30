
import { useState, useEffect, useRef } from 'react';
import { africanCountries } from '../data/countries';

interface PhoneNumberInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const PhoneNumberInput = ({ value, onChange }: PhoneNumberInputProps) => {
    const [countryCode, setCountryCode] = useState('+234');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

    const filteredCountries = africanCountries.filter(country =>
        country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        country.callingCode.includes(searchTerm)
    );

    useEffect(() => {
        const fullNumber = `${countryCode}${phoneNumber}`;
        if (fullNumber !== value) {
            onChange(fullNumber);
        }
    }, [countryCode, phoneNumber, onChange, value]);

    useEffect(() => {
        const initialCountry = africanCountries.find(c => value.startsWith(c.callingCode));
        if (initialCountry) {
            setCountryCode(initialCountry.callingCode);
            setPhoneNumber(value.substring(initialCountry.callingCode.length));
        } else {
            setCountryCode('+234');
            setPhoneNumber(value.replace('+234', ''));
        }
    }, [value]);


    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleCountrySelect = (callingCode: string) => {
        setCountryCode(callingCode);
        setIsOpen(false);
        setSearchTerm('');
    };

    return (
        <div className="relative">
            <div className="relative flex items-center">
                <button
                    type="button"
                    className="absolute inset-y-0 left-0 flex items-center pl-3"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <span className="text-slate-500 dark:text-slate-400 text-xs">{countryCode}</span>
                    <i className={`fa-solid fa-chevron-down text-slate-400 text-xs ml-1 transition-transform ${isOpen ? 'rotate-180' : ''}`}></i>
                </button>
                <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="Phone number"
                    className="w-full pl-20 pr-3 py-2.5 text-xs bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                />
            </div>
            {isOpen && (
                <div ref={dropdownRef} className="absolute z-10 mt-1 w-full bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto">
                    <div className="p-2">
                        <input
                            type="text"
                            placeholder="Search country..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-slate-100 dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-700 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        />
                    </div>
                    <ul>
                        {filteredCountries.map(country => (
                            <li
                                key={country.code}
                                onClick={() => handleCountrySelect(country.callingCode)}
                                className="px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer flex items-center"
                            >
                                <span className="flex-1">{country.name} ({country.callingCode})</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
