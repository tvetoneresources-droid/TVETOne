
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
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-3">

        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/tvetone-logo.webp"
            alt="TVETOne Resource Hub"
            width={240}
            height={100}
            priority
            className="h-16 w-56 object-cover object-center"
          />
        </Link>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold">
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

          <Link
            href="/earn"
            className="rounded-lg bg-orange-500 px-5 py-2.5 font-bold text-white shadow-sm transition hover:bg-orange-600"
          >
            Earn
          </Link>
        </nav>

      </div>
    </header>
  );
}
