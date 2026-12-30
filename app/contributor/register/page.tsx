"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import ContributorTermsContent from "../terms-content";

export default function ContributorRegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!termsAccepted) {
      setError("You must accept the Contributor Terms and Conditions.");
      return;
    }

    if (password.length < 6) {
      setError("Your password must have at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          specialization,
          experience,
          contributor_application: "true",
          contributor_terms_version: "contributor-terms-v1",
          contributor_terms_accepted_at: new Date().toISOString(),
        },
      },
    });

    setLoading(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (!data.user) {
      setError("Registration could not be completed. Please try again.");
      return;
    }

    setMessage(
      data.session
        ? "Your account and contributor application have been created. Your application is awaiting administrator review."
        : "Your registration has been received. Please check your email to confirm your account. Your contributor application is awaiting administrator review. This may take up to 2 business days."
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-md sm:p-8">
        <div className="mb-8 text-center">
          <div className="mb-3 text-4xl">🎓</div>
          <h1 className="text-3xl font-extrabold text-blue-950">
            Become a TVETOne Contributor
          </h1>
          <p className="mt-3 text-slate-600">
            Create your account and apply to share your learning resources with
            the TVET community.
          </p>
        </div>

        {message ? (
          <div className="rounded-lg border border-green-200 bg-green-50 p-5 text-green-800">
            {message}
            <p className="mt-4">
              <Link href="/contributor/login" className="font-bold underline">
                Go to contributor login
              </Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Full Name
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="e.g. 0712345678"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Area of Specialization
              </label>
              <input
                required
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="e.g. Electrical Engineering"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Experience and Background
              </label>
              <textarea
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                rows={4}
                className="w-full rounded-lg border p-3"
                placeholder="Tell us briefly about your training, qualifications or experience."
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Create Password
              </label>
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="At least 6 characters"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Confirm Password
              </label>
              <input
                required
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border p-3"
                placeholder="Enter your password again"
              />
            </div>

            <section className="overflow-hidden rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 p-4">
                <h2 className="text-lg font-bold text-blue-950">
                  Contributor Terms and Conditions
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Version: contributor-terms-v1 · Effective date: 25 December 2026
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Please read all the terms below. You can review them here
                  without leaving the registration page.
                </p>
              </div>

              <div
                className="max-h-[460px] overflow-y-auto p-4 sm:p-5"
                tabIndex={0}
                aria-label="Full TVETOne Contributor Terms and Conditions"
              >
                <ContributorTermsContent />
              </div>

              <div className="border-t border-slate-200 bg-slate-50 p-4">
                <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                  <input
                    type="checkbox"
                    required
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-orange-500"
                  />
                  <span>
                    I confirm that I have read, understood and agree to these
                    Contributor Terms and Conditions, including the 70%
                    contributor / 30% TVETOne revenue-sharing arrangement and
                    the KSh 500 minimum withdrawal threshold.
                  </span>
                </label>
              </div>
            </section>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Create Account & Apply"}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                href="/contributor/login"
                className="font-semibold text-orange-600 hover:underline"
              >
                Log in
              </Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
