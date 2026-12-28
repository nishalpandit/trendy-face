import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LoaderCircle, TriangleAlert } from 'lucide-react';
import { verifyTestOrder } from '@/api';

export default function PaymentVerifyPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const orderId = searchParams.get('order_id') ?? '';
    Promise.resolve().then(() => {
      try {
        const res = verifyTestOrder(orderId);
        Object.keys(sessionStorage).filter((k) => k.startsWith('tf-book-')).forEach((k) => sessionStorage.removeItem(k));
        navigate(`/booking/${res.bookingCode}?new=1`, { replace: true });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Payment could not be verified.');
      }
    });
  }, [navigate, searchParams]);

  return (
    <div className="grid min-h-screen place-items-center px-6 pt-[76px]">
      <div className="card enter w-full max-w-md p-10 text-center">
        {error ? (
          <>
            <TriangleAlert className="mx-auto text-rose" size={38} />
            <h1 className="mt-5 text-2xl font-extrabold">Payment not verified</h1>
            <p className="mt-3 text-sm leading-7 text-mute">{error}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link to="/salons" className="btn-line">Back to salons</Link>
            </div>
          </>
        ) : (
          <>
            <LoaderCircle className="mx-auto animate-spin text-rose" size={38} />
            <h1 className="mt-5 text-2xl font-extrabold">Verifying your payment</h1>
            <p className="mt-3 text-sm text-mute">Please keep this page open.</p>
          </>
        )}
      </div>
    </div>
  );
}
