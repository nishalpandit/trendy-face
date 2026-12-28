import { useState } from "react";
import { Check, TicketPercent, X } from "lucide-react";
import { applyCoupon } from "@/api";
import { inr } from "@/lib/format";
import { StepTitle, useBooking } from "./Shell";

export default function CouponStep({ coupons }: { coupons: { code: string; description: string; minAmount: number }[] }) {
  const { salon, serviceIds, subtotal, coupon, set } = useBooking();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function apply(value: string) {
    if (!value.trim()) {
      setError("Enter a coupon code.");
      return;
    }
    setError("");
    try {
      const res = applyCoupon(salon.id, serviceIds, value);
      set({ coupon: { code: res.code, discount: res.discount } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not apply the coupon.");
    }
  }

  return (
    <>
      <StepTitle title="Apply a coupon" text="Enter a code or pick an eligible one. You can also continue without a coupon." />
      <form className="card flex gap-3 p-5" onSubmit={(e) => { e.preventDefault(); apply(code); }}>
        <input className="field uppercase" placeholder="Coupon code" aria-label="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-dark">Apply</button>
      </form>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-blush/20 px-4 py-3 text-sm font-semibold">{error}</p>}
      {coupon && (
        <div className="enter mt-4 flex items-center gap-4 rounded-3xl bg-[#145239] p-5 text-white">
          <span className="grid size-10 place-items-center rounded-full bg-white/15"><Check size={18} /></span>
          <p className="flex-1 text-sm"><b className="text-base">{coupon.code} applied.</b><br />You save {inr(coupon.discount)} on this booking.</p>
          <button onClick={() => set({ coupon: null })} aria-label="Remove coupon" className="cursor-pointer"><X size={18} /></button>
        </div>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {coupons.map((c) => {
          const eligible = subtotal >= c.minAmount;
          return (
            <div key={c.code} className={`card flex flex-col p-6 ${eligible ? "" : "opacity-60"}`}>
              <TicketPercent className="text-rose" />
              <p className="mt-4 text-2xl font-extrabold tracking-wide">{c.code}</p>
              <p className="mt-1 flex-1 text-sm leading-6 text-mute">{c.description}</p>
              <button className="btn-line mt-5 self-start !py-2" disabled={!eligible || coupon?.code === c.code} onClick={() => apply(c.code)}>
                {coupon?.code === c.code ? "Applied" : eligible ? "Apply" : `Add ${inr(c.minAmount - subtotal)} more`}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
