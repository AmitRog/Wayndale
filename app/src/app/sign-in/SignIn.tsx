"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useStore, type User } from "@/lib/store";
import { useHydrated } from "@/components/hooks";

const PERSONAS: { id: string; label: string; note: string; roles: string[]; name: string; home: string; phrase?: boolean }[] = [
  { id: "customer", label: "Customer", note: "Design, quote, order, measure.", roles: ["customer"], name: "Dana Levi", home: "/create" },
  { id: "creator", label: "Creator", note: "Publish designs, earn royalties.", roles: ["customer", "creator"], name: "Dana Levi", home: "/creator" },
  { id: "supplier", label: "Supplier", note: "RFQs, price book, inventory.", roles: ["supplier"], name: "Atelier Nord (sample)", home: "/supplier" },
  { id: "ops", label: "Operations", note: "Review, quotes, production.", roles: ["ops", "reviewer", "finance"], name: "Operations desk", home: "/ops" },
  { id: "investor", label: "Strategic partner", note: "Private business view.", roles: ["investor", "customer"], name: "Partner", home: "/investor", phrase: true },
];
const NEED: Record<string, string> = { investor: "investor", ops: "ops", supplier: "supplier", creator: "creator", customer: "customer" };
/** Demo-only access phrase for the private partner view. Not a security control. */
const PHRASE = "meridian";

export default function SignIn() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "";
  const need = NEED[sp.get("need") || ""] ?? (next.startsWith("/investor") ? "investor" : "");
  const signIn = useStore((s) => s.signIn);
  const user = useStore((s) => s.user);
  const signOut = useStore((s) => s.signOut);
  const intent = useStore((s) => s.intent);
  const hydrated = useHydrated();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [f, setF] = useState({ name: "", email: "", phone: "", terms: false, marketing: false });
  const [codes, setCodes] = useState({ email: "", sms: "" });
  const [err, setErr] = useState("");
  const [phrase, setPhrase] = useState("");

  const go = (u: User, home: string) => {
    signIn(u);
    // full navigation so the server-side gate sees the new session cookie
    window.location.href = next && (need === "" || u.roles.includes(need)) ? next : home;
  };
  const persona = (p: (typeof PERSONAS)[number]) => {
    if (p.phrase && phrase.trim().toLowerCase() !== PHRASE) return setErr("That access phrase is not recognised. It is in your invitation (and in DEMO_SCRIPT.md).");
    go({ name: p.name, email: `${p.id}@demo.invalid`, phone: "+1 555 0100", emailVerified: true, phoneVerified: true, marketing: false, roles: p.roles }, p.home);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr("Please tell us your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return setErr("That email address does not look complete.");
    if (f.phone.replace(/\D/g, "").length < 8) return setErr("Please enter a mobile number including country code.");
    if (!f.terms) return setErr("Please accept the terms and privacy policy to continue.");
    setErr("");
    setStep("verify");
  };
  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(codes.email) || !/^\d{6}$/.test(codes.sms)) return setErr("Each code is six digits. In demo mode any six digits are accepted.");
    go({ name: f.name.trim(), email: f.email, phone: f.phone, emailVerified: true, phoneVerified: true, marketing: f.marketing, roles: ["customer"] }, "/create");
  };

  return (
    <div className="wrap pt-[clamp(7rem,12vw,11rem)] pb-28 grid-12 gap-y-16">
      <div className="col-span-12 lg:col-span-6 xl:col-span-5">
        <p className="label mb-5">Account</p>
        <h1 className="display d-md">{step === "form" ? "One account, verified twice." : "Two codes and you are in."}</h1>
        <p className="prose-body mt-6">
          Browsing is open to everyone. Designing, saving, quoting and buying need an account with a verified email and phone — it is how we protect your designs and your order.
        </p>
        {hydrated && intent && <p className="label label-ink mt-6">You will be returned to: {intent}</p>}
        {hydrated && user ? (
          <div className="mt-10 rule pt-6">
            <p className="prose-body">
              Signed in as <strong>{user.name}</strong> ({user.roles.join(", ")}).
            </p>
            <div className="flex gap-3 mt-5 flex-wrap">
              <Link className="btn" href={next && (need === "" || user.roles.includes(need)) ? next : "/account"}>
                Continue
              </Link>
              <button className="btn btn-ghost" onClick={signOut}>
                Sign out
              </button>
            </div>
            {need && !user.roles.includes(need) && <p className="label mt-5" style={{ color: "var(--accent)" }}>This area needs the “{need}” persona — choose it on the right.</p>}
          </div>
        ) : step === "form" ? (
          <form onSubmit={submit} className="mt-10 space-y-6" noValidate>
            <label className="block">
              <span className="label">Full name</span>
              <input className="field" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            </label>
            <label className="block">
              <span className="label">Email</span>
              <input className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </label>
            <label className="block">
              <span className="label">Mobile phone</span>
              <input className="field" type="tel" autoComplete="tel" placeholder="+1 702 555 0142" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </label>
            <label className="flex gap-3 items-start text-[0.9rem]">
              <input type="checkbox" className="mt-1" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} />
              <span>I accept the terms of service and privacy policy. <span className="label">(draft documents — pending legal review)</span></span>
            </label>
            <label className="flex gap-3 items-start text-[0.9rem]">
              <input type="checkbox" className="mt-1" checked={f.marketing} onChange={(e) => setF({ ...f, marketing: e.target.checked })} />
              <span>Send me occasional letters from the house. Optional — never required.</span>
            </label>
            {err && <p role="alert" className="label" style={{ color: "var(--accent)" }}>{err}</p>}
            <button className="btn">Continue</button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-10 space-y-6" noValidate>
            <p className="status" data-tone="demo">Demo mode — no email or SMS is sent. Enter any six digits.</p>
            <label className="block">
              <span className="label">Code sent to {f.email}</span>
              <input className="field" inputMode="numeric" maxLength={6} autoComplete="one-time-code" value={codes.email} onChange={(e) => setCodes({ ...codes, email: e.target.value.replace(/\D/g, "") })} />
            </label>
            <label className="block">
              <span className="label">Code sent by SMS to {f.phone}</span>
              <input className="field" inputMode="numeric" maxLength={6} value={codes.sms} onChange={(e) => setCodes({ ...codes, sms: e.target.value.replace(/\D/g, "") })} />
            </label>
            {err && <p role="alert" className="label" style={{ color: "var(--accent)" }}>{err}</p>}
            <div className="flex gap-3">
              <button className="btn">Verify and continue</button>
              <button type="button" className="btn btn-ghost" onClick={() => setStep("form")}>
                Back
              </button>
            </div>
          </form>
        )}
      </div>
      <aside className="col-span-12 lg:col-start-8 lg:col-span-5">
        <p className="label mb-5">Prototype personas</p>
        <p className="prose-body mb-6">For the demonstration, step straight into any role. Each opens a different side of the same house.</p>
        <ul className="rule">
          {PERSONAS.map((p) => (
            <li key={p.id} className="border-b border-line py-5 flex items-center justify-between gap-4" style={need === p.roles[0] ? { background: "var(--paper-2)", paddingInline: "1rem" } : undefined}>
              <div>
                <p className="display d-sm">{p.label}</p>
                <p className="label mt-1">{p.note}</p>
                {p.phrase && (
                  <input aria-label="Partner access phrase" className="field mt-2 text-[0.9rem]" placeholder="Access phrase" value={phrase} onChange={(e) => (setPhrase(e.target.value), setErr(""))} />
                )}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => persona(p)}>
                Enter
              </button>
            </li>
          ))}
        </ul>
        {err && step === "form" && phrase !== "" && <p role="alert" className="label mt-4" style={{ color: "var(--accent)" }}>{err}</p>}
      </aside>
    </div>
  );
}
