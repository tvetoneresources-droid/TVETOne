"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";

export default function ContributorHelpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setFeedback(""); setSending(true);
    try {
      const response = await fetch("/api/contributor/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, website }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not send your message.");
      setFeedback(result.message || "Your message has been sent to TVETOne Support.");
      setName(""); setEmail(""); setSubject(""); setMessage(""); setWebsite("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message.");
    } finally { setSending(false); }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div><p className="text-sm font-semibold text-blue-800">Support centre</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Help & Support</h1><p className="mt-1 text-sm text-slate-500">Guidance for uploading, correcting and managing your learning resources.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        <HelpCard title="Uploading a resource" text="Use Add a Resource, choose the correct resource type and course, complete the required details, then submit your PDF for review." />
        <HelpCard title="Responding to revision requests" text="Open Resource Management. Resources needing revision appear first. Read the administrator's comments, correct the details and optionally upload a replacement PDF." />
        <HelpCard title="Approval and publication" text="Submitted resources remain pending until reviewed. Approved resources are published according to their free or paid access setting." />
        <HelpCard title="PDF requirements" text="Upload PDF documents only. The current contributor upload limit is 5 MB per file. Make sure your document is readable and correctly named." />
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Contact TVETOne Support</h2>
        <p className="mt-1 text-sm text-slate-600">Complete this form and your message will be emailed to <strong>tvetoneresources@gmail.com</strong>. We will use your email address to reply.</p>
        <form onSubmit={sendMessage} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name"><input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} /></Field>
            <Field label="Your email address"><input required type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></Field>
          </div>
          <Field label="Subject"><input required maxLength={160} value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} /></Field>
          <Field label="Message"><textarea required rows={5} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} className={inputClass} placeholder="Describe the issue you need help with." /><span className="mt-1 block text-right text-xs text-slate-500">{message.length}/5000</span></Field>
          <div className="hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {feedback && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{feedback}</p>}
          <button disabled={sending} type="submit" className="rounded-lg bg-blue-950 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50">{sending ? "Sending message..." : "Send message"}</button>
        </form>
      </section>
      <div className="flex flex-wrap gap-3"><Link href="/contributor/resources" className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Open Resource Management</Link><Link href="/contributor/terms" className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Contributor terms</Link></div>
    </div>
  );
}

const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100";
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-sm font-semibold text-slate-700">{label}<div className="mt-1">{children}</div></label>; }
function HelpCard({ title, text }: { title: string; text: string }) { return <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-bold text-slate-900">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></section>; }
