import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './Home';
import { CaseStudy } from './CaseStudy';
import { Resume } from './Resume';
import { NotFound } from './NotFound';
import { GoogleTranslateProvider } from './GoogleTranslateProvider';
import { SiteHeader, SiteFooter } from './SiteChrome';
import { ScrollToTop } from './ScrollToTop';
import { ThemeContext } from './useTheme';

function ScrollToLocation() {
  const { key, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [key, hash]);

  return null;
}

export const App = () => {
  const [dark, setDark] = useState(() => localStorage.getItem('portfolio-theme') === 'dark');

  useEffect(() => {
    localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, setDark }}>
      <GoogleTranslateProvider>
        <BrowserRouter>
          <div className={`site ${dark ? 'dark-mode' : ''}`}>
            <ScrollToLocation />
            <SiteHeader />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/CaseStudy" element={<CaseStudy />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <SiteFooter />
            <ScrollToTop />
          </div>
        </BrowserRouter>
      </GoogleTranslateProvider>
    </ThemeContext.Provider>
  );
};
