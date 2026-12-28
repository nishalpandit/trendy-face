import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Header } from '@/components/Chrome';
import HomePage from '@/pages/HomePage';
import SalonsPage from '@/pages/SalonsPage';
import SalonDetailPage from '@/pages/SalonDetailPage';
import RitualsPage from '@/pages/RitualsPage';
import ContactPage from '@/pages/ContactPage';
import BookingsPage from '@/pages/BookingsPage';
import ProfilePage from '@/pages/ProfilePage';
import BookingDetailPage from '@/pages/BookingDetailPage';
import BookingFlowPage, {
  AssociateStep,
  CouponStepPage,
  PaymentStep,
  ScheduleStep,
  ServicesStep,
  SummaryStep,
} from '@/pages/BookingFlowPage';
import PaymentVerifyPage from '@/pages/PaymentVerifyPage';
import NotFoundPage from '@/pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/salons" element={<SalonsPage />} />
          <Route path="/salons/:slug" element={<SalonDetailPage />} />
          <Route path="/rituals" element={<RitualsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/booking/:code" element={<BookingDetailPage />} />
          <Route path="/book/:slug" element={<BookingFlowPage />}>
            <Route index element={<ServicesStep />} />
            <Route path="services" element={<ServicesStep />} />
            <Route path="associate" element={<AssociateStep />} />
            <Route path="schedule" element={<ScheduleStep />} />
            <Route path="coupon" element={<CouponStepPage />} />
            <Route path="summary" element={<SummaryStep />} />
            <Route path="payment" element={<PaymentStep />} />
          </Route>
          <Route path="/payment/verify" element={<PaymentVerifyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
