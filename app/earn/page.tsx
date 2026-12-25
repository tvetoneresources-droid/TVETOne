
import Link from "next/link";

export default function EarnPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-blue-950 px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 font-semibold uppercase tracking-widest text-orange-400">
            TVETOne Contributor Programme
          </p>

          <h1 className="mb-6 text-4xl font-extrabold md:text-5xl">
            Share Your Knowledge. Earn from Your Skills.
          </h1>

          <p className="mx-auto max-w-2xl text-lg leading-8 text-blue-100">
            Are you a TVET trainer, student, graduate or professional?
            Turn your learning materials into an opportunity to earn
            while helping others access quality TVET resources.
          </p>

          <Link
            href="/contributor/register"
            className="mt-8 inline-block rounded-lg bg-orange-500 px-8 py-4 font-bold text-white shadow-lg transition hover:bg-orange-600"
          >
            Apply to Become a Contributor
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-10 text-center text-3xl font-bold text-blue-950">
          How It Works
        </h2>

        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-xl bg-white p-7 shadow-sm">
            <div className="mb-4 text-3xl">📝</div>
            <h3 className="mb-3 text-xl font-bold text-blue-950">
              1. Apply
            </h3>
            <p className="text-slate-600">
              Create an account and submit your contributor application
              for review.
            </p>
          </div>

          <div className="rounded-xl bg-white p-7 shadow-sm">
            <div className="mb-4 text-3xl">📚</div>
            <h3 className="mb-3 text-xl font-bold text-blue-950">
              2. Upload Resources
            </h3>
            <p className="text-slate-600">
              Once approved, upload notes, revision materials, past
              papers and other learning resources.
            </p>
          </div>

          <div className="rounded-xl bg-white p-7 shadow-sm">
            <div className="mb-4 text-3xl">💰</div>
            <h3 className="mb-3 text-xl font-bold text-blue-950">
              3. Earn
            </h3>
            <p className="text-slate-600">
              Earn a share of revenue when learners purchase your
              approved resources.
            </p>
          </div>
        </div>

        <div className="mt-14 rounded-xl border border-orange-200 bg-orange-50 p-7">
          <h2 className="mb-3 text-xl font-bold text-blue-950">
            Quality and Approval
          </h2>
          <p className="leading-7 text-slate-700">
            All contributor applications are reviewed by the TVETOne
            administration. Uploaded resources are also checked before
            they are published. Contributors must only submit materials
            they own or have permission to distribute.
          </p>
        </div>

        <div className="mt-12 text-center">
          <h2 className="mb-3 text-2xl font-bold text-blue-950">
            Ready to share your knowledge?
          </h2>
          <Link
            href="/contributor/register"
            className="inline-block rounded-lg bg-orange-500 px-8 py-3 font-bold text-white hover:bg-orange-600"
          >
            Become a Contributor
          </Link>

          <p className="mt-5 text-sm text-slate-600">
            Already have a contributor account?{" "}
            <Link
              href="/contributor/login"
              className="font-semibold text-orange-600 hover:underline"
            >
              Log in here
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}