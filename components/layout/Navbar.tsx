
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#DCE0E4] bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="text-2xl font-black tracking-tight text-[#15191F]">
          PARKNEAR<span className="text-[#C58B60]">.</span>
        </Link>

        <Link
          href="/login"
          className="rounded-lg bg-[#15191F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#303740]"
        >
          Log in
        </Link>
      </nav>
    </header>
  );
}
