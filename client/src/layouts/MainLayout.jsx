import { AnimatePresence, motion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import CartDrawer from '../components/CartDrawer.jsx';
import ScrollProgress from '../components/ScrollProgress.jsx';
import DbNotice from '../components/DbNotice.jsx';
import useSeo from '../hooks/useSeo.js';

const TITLES = {
  '/': ['Move beyond limits', 'RUNNER builds carbon-plated running shoes, court trainers and street sneakers. Free shipping over $150 and 30-day returns.'],
  '/shop': ['Shop all shoes', 'Every pair RUNNER makes: running, sneakers, sports, basketball and trail. Filter by size, colour, price and rating.'],
  '/men': ["Men's shoes", "Men's running shoes, trainers and sneakers from RUNNER."],
  '/women': ["Women's shoes", "Women's running shoes, trainers and sneakers from RUNNER."],
  '/kids': ["Kids' shoes", "Kids' running and school shoes from RUNNER."],
  '/running': ['Running shoes', 'Carbon-plated and everyday running shoes from RUNNER.'],
  '/sneakers': ['Sneakers', 'Lifestyle sneakers from RUNNER Studio.'],
  '/sports': ['Sports shoes', 'Training, court and gym shoes from RUNNER.'],
  '/cart': ['Your cart', 'Review your RUNNER cart before checkout.'],
  '/checkout': ['Checkout', 'Secure checkout with cash on delivery or card.'],
  '/wishlist': ['Your wishlist', 'Pairs you saved at RUNNER.'],
  '/search': ['Search', 'Search the RUNNER catalogue.'],
  '/about': ['About RUNNER', 'Every step has a story. How RUNNER designs and tests its shoes.'],
  '/contact': ['Contact us', 'Talk to the RUNNER team.'],
  '/faq': ['FAQ', 'Answers about sizing, shipping, returns and payments.'],
  '/shipping-returns': ['Shipping and returns', 'Delivery times, costs and the 30-day return policy.'],
  '/privacy': ['Privacy policy', 'How RUNNER handles your data.'],
  '/terms': ['Terms and conditions', 'The terms that apply when you shop with RUNNER.'],
  '/login': ['Sign in', 'Sign in to your RUNNER account.'],
  '/register': ['Create an account', 'Create a RUNNER account to track orders and save pairs.'],
  '/forgot-password': ['Reset your password', 'Request a password reset link.'],
  '/account': ['Your account', 'Profile, addresses and password.'],
  '/account/orders': ['Your orders', 'Your RUNNER order history.'],
  '/track': ['Track an order', 'Track a RUNNER order by its order number.'],
};

export default function MainLayout() {
  const location = useLocation();
  const seo = TITLES[location.pathname] || ['Move beyond limits', 'Premium sneakers and sports shoes from RUNNER.'];
  useSeo({ title: seo[0], description: seo[1], path: location.pathname });

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1 pt-16 md:pt-20">
        <DbNotice />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname + location.search}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
