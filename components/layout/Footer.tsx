
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#DCE0E4] bg-white px-5 py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
        <Link
          href="/"
          className="text-lg font-black tracking-tight text-[#15191F]"
        >
          PARKNEAR<span className="text-[#C58B60]">.</span>
        </Link>

        <p className="text-xs text-[#747D87]">
          © 2026 ParkNear. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
