import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { en } from '../utils/dictionary.en.js';
import { ar } from '../utils/dictionary.ar.js';

const LanguageContext = createContext(null);
const KEY = 'runner.lang';

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem(KEY) || 'en');

  useEffect(() => {
    localStorage.setItem(KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const t = useCallback((key) => {
    const dict = lang === 'ar' ? ar : en;
    return dict[key] ?? en[key] ?? key;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t, isRtl: lang === 'ar' }), [lang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
