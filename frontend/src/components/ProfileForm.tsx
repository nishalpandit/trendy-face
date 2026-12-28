import { useEffect, useState, type FormEvent } from "react";
import { LocateFixed } from "lucide-react";
import { saveProfile, type FormResult } from "@/api";

export default function ProfileForm({
  me,
  onSaved,
}: {
  me: { name: string; phone: string; email: string };
  onSaved?: () => void;
}) {
  const [state, setState] = useState<FormResult>({});
  const [v, setV] = useState({ name: me.name, phone: me.phone, email: me.email });
  const bind = (k: keyof typeof v) => ({
    name: k,
    id: k,
    value: v[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value }),
    className: "field",
    required: true,
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = saveProfile(v);
    setState(res);
    if (res.ok) onSaved?.();
  };

  return (
    <form onSubmit={onSubmit} className="card p-8">
      <h2 className="text-2xl font-extrabold">Your details</h2>
      <p className="mt-1 text-sm text-mute">Used for your booking and payment receipt.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="name">Full name</label><input {...bind("name")} autoComplete="name" /></div>
        <div><label className="label" htmlFor="phone">Mobile number</label><input {...bind("phone")} inputMode="tel" autoComplete="tel-national" /></div>
        <div><label className="label" htmlFor="email">Email address</label><input {...bind("email")} type="email" autoComplete="email" /></div>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button className="btn-dark">Save profile</button>
        {state.message && <p role="status" className={`text-sm font-semibold ${state.ok ? "text-[#145239]" : "text-rose"}`}>{state.message}</p>}
      </div>
    </form>
  );
}

export function LocationCard() {
  const [status, setStatus] = useState("Checking…");
  const [state, setState] = useState("");
  const read = () => navigator.permissions?.query({ name: "geolocation" }).then((p) => {
    setState(p.state);
    setStatus(p.state === "granted" ? "Allowed" : p.state === "denied" ? "Blocked in browser settings" : "Not yet allowed");
  }).catch(() => setStatus("Managed by your browser"));
  useEffect(() => { read(); }, []);
  return (
    <div className="card p-8">
      <h2 className="text-2xl font-extrabold">Location access</h2>
      <p className="mt-2 text-sm leading-7 text-mute">Optional — used when live salon distance lookup is enabled.</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ivory p-4">
        <p className="flex items-center gap-3 text-sm font-bold"><LocateFixed size={18} className="text-rose" />{status}</p>
        {state === "prompt" && <button className="btn-line !py-2" onClick={() => navigator.geolocation.getCurrentPosition(read, read)}>Allow location</button>}
      </div>
    </div>
  );
}
