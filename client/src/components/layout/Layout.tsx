import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from '../common/Header';
import Footer from '../common/Footer';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <div className="storefront">
    <Header />
    <main className="wrap"><Outlet /></main>
    <Footer />
  </div>;
}
