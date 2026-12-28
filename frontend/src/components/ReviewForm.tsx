import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { submitReview, type FormResult } from "@/api";

export default function ReviewForm({ bookingId, onPublished }: { bookingId: number; onPublished?: () => void }) {
  const [state, setState] = useState<FormResult>({});
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = submitReview({ bookingId, rating, comment });
    setState(res);
    if (res.ok) onPublished?.();
  };

  return (
    <form onSubmit={onSubmit} className="rounded-2xl bg-ivory p-5">
      <div className="flex flex-wrap items-center gap-3">
        <b className="text-sm">Rate your visit</b>
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button type="button" key={i} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} aria-label={`${i} star${i > 1 ? "s" : ""}`} aria-pressed={rating === i} className="cursor-pointer p-1 transition hover:scale-125">
              <Star size={24} className={i <= (hover || rating) ? "fill-[#c68a3f] text-[#c68a3f]" : "text-mute/40"} />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input name="comment" value={comment} onChange={(e) => setComment(e.target.value)} className="field" placeholder="How was the service?" aria-label="Review" />
        <button className="btn-dark shrink-0">Publish review</button>
      </div>
      {state.message && <p role="status" className={`mt-3 text-sm font-semibold ${state.ok ? "text-[#145239]" : "text-rose"}`}>{state.message}</p>}
    </form>
  );
}
