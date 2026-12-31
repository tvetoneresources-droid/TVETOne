"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Past Papers", href: "/past-papers" },
  { name: "Marking Schemes", href: "/marking-schemes" },
  { name: "Learning Resources", href: "/learning-resources" },
  { name: "Circulars", href: "/circulars" },
  { name: "TVET Institutions", href: "/tvet-institutions" },
  { name: "Industrial Attachment", href: "/industrial-attachment" },
  { name: "Job Opportunities", href: "/job-opportunities" },
  { name: "About Us", href: "/#about" },
];

export default function PublicNavbar() {
  const pathname = usePathname();

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/contributor")
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-[1600px] flex-nowrap items-center justify-between gap-3 px-3 py-3">

        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/tvetone-logo.webp"
            alt="TVETOne Resource Hub"
            width={240}
            height={100}
            priority
           className="h-12 w-40 object-cover object-center"
          />
        </Link>

<nav className="flex flex-nowrap items-center gap-x-5 whitespace-nowrap text-sm font-semibold">
  {navLinks.map((item) => {
    const isActive =
      pathname === item.href ||
      (item.href !== "/" &&
        !item.href.includes("#") &&
        pathname.startsWith(item.href));

    return (
      <Link
        key={item.name}
        href={item.href}
        className={
          isActive
            ? "text-orange-600"
            : "text-slate-700 transition hover:text-orange-600"
        }
      >
        {item.name}
      </Link>
    );
  })}

  {/* EARN BUTTON */}
  <Link
    href="/earn"
    className="rounded-lg bg-orange-500 px-4 py-2 font-bold text-white shadow-sm transition hover:bg-orange-600"
  >
    Earn
  </Link>

  {/* SIGN IN DROPDOWN */}
  <details className="group relative">
    <summary className="flex cursor-pointer list-none items-center gap-1 px-2 py-2 font-bold text-orange-600 transition hover:text-orange-700 [&::-webkit-details-marker]:hidden">
      Sign In
      <svg
        className="h-4 w-4 transition-transform group-open:rotate-180"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.09 1.032l-4.25 4.5a.75.75 0 01-1.09 0l-4.25-4.5a.75.75 0 01.02-1.052z"
          clipRule="evenodd"
        />
      </svg>
    </summary>

    <div className="absolute right-0 top-full z-50 mt-3 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
      <div className="px-4 py-3 font-semibold text-slate-700">
        Learner
      </div>

      <div className="border-t border-slate-100" />

      <div className="px-4 py-3">
        <p className="mb-2 font-bold text-blue-950">Contributor</p>

        <div className="flex gap-4 text-sm">
          <Link
            href="/contributor/login"
            className="font-semibold text-slate-700 hover:text-orange-600"
          >
            Sign In
          </Link>

          <Link
            href="/contributor/register"
            className="font-semibold text-orange-600 hover:text-orange-700"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  </details>
</nav>

      </div>
    </header>
  );
}