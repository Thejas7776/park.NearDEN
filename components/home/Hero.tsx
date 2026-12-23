
'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Hero() {
  const router = useRouter();

  const heroRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  async function handleAction(destination: string) {
    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        cache: 'no-store',
      });

      const data = await response.json();

      if (response.ok && data.authenticated) {
        router.push(destination);
      } else {
        router.push(`/login?next=${encodeURIComponent(destination)}`);
      }
    } catch {
      router.push(`/login?next=${encodeURIComponent(destination)}`);
    }
  }

  useEffect(() => {
    const element = heroRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    setTilt({ x: y * -5, y: x * 5 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#F4F2E9] text-[#111713]"
    >
      <style>{`
        @keyframes pn-rise {
          from { opacity: 0; transform: translateY(35px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pn-draw {
          from { stroke-dashoffset: 1000; }
          to { stroke-dashoffset: 0; }
        }

        @keyframes pn-marker {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-8px) scale(1.04); }
        }

        @keyframes pn-ring {
          0% { transform: scale(.65); opacity: .65; }
          100% { transform: scale(1.8); opacity: 0; }
        }

        .pn-reveal {
          opacity: 0;
          animation: pn-rise .85s cubic-bezier(.2,.75,.25,1) forwards;
        }

        .pn-route {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: pn-draw 2.4s ease .6s forwards;
        }

        .pn-marker {
          animation: pn-marker 3s ease-in-out infinite;
        }

        .pn-ring {
          animation: pn-ring 2.4s ease-out infinite;
        }

        .pn-stagger-1 { animation-delay: .12s; }
        .pn-stagger-2 { animation-delay: .28s; }
        .pn-stagger-3 { animation-delay: .44s; }
        .pn-stagger-4 { animation-delay: .6s; }

        @media (prefers-reduced-motion: reduce) {
          .pn-reveal, .pn-route, .pn-marker, .pn-ring {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
            stroke-dashoffset: 0 !important;
          }
        }
      `}</style>

      {/* Background typography */}
      <div className="pointer-events-none absolute -right-5 top-5 select-none overflow-hidden text-[18vw] font-black leading-none tracking-[-0.1em] text-[#EAE8DE]">
        PARK
      </div>

      <div className="relative mx-auto max-w-[1500px] px-4 pb-12 pt-5 sm:px-10 sm:pb-24 sm:pt-7 lg:px-16 lg:pt-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.08fr] lg:gap-8">

          {/* LEFT: Editorial content */}
          <div className="relative z-10">
            <div className={`mb-5 flex items-center gap-3 sm:mb-6 ${visible ? 'pn-reveal' : 'opacity-0'}`}>
              <span className="h-3 w-3 rotate-45 bg-[#789200]" />
              <span className="text-[11px] font-black uppercase tracking-[0.22em] text-[#789200]">
                PARKING, WITHOUT THE HUNT
              </span>
            </div>

            {/* City pride message */}
            <div className={`mb-6 max-w-xl rounded-r-2xl border-l-[5px] border-[#789200] bg-[#EAF2DF] px-4 py-4 shadow-[0_12px_30px_rgba(23,43,35,0.08)] sm:mb-8 sm:px-6 sm:py-5 ${visible ? 'pn-reveal pn-stagger-1' : 'opacity-0'}`}>
              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#944C00]">
                🌿 A CITY WE LOVE
              </p>

              <h2 className="mt-1 text-lg font-black tracking-tight text-green-900 sm:text-2xl">
                Mysuru, Cleanest city in India.!
              </h2>

              <div className="mt-2.5 max-w-md text-sm leading-6 text-[#4A6158] sm:mt-3 sm:text-base">
                <p>Lets make our city cleaner, together.</p>

                <p className="mt-1">
                  Find parking nearby, keep roads clear, reduce traffic,
                  and make our neighbourhoods more beautiful.
                </p>
              </div>
            </div>

            <h1 className={`max-w-[720px] text-[clamp(2.85rem,8.2vw,8.5rem)] font-black leading-[0.86] tracking-[-0.08em] ${visible ? 'pn-reveal pn-stagger-2' : 'opacity-0'}`}>
              PARKING
              <br />
              <span className="relative inline-block text-[#789200]">
                IS
                <span className="absolute -bottom-1.5 left-0 h-[6px] w-full bg-[#D9FF57] sm:-bottom-2 sm:h-[7px]" />
              </span>
              <br />
              <span className="font-serif font-normal italic tracking-[-0.07em]">
                closer.
              </span>
            </h1>

            <div className={`mt-6 flex max-w-lg gap-3.5 sm:mt-9 sm:gap-4 ${visible ? 'pn-reveal pn-stagger-3' : 'opacity-0'}`}>
              <div className="mt-1 w-1 shrink-0 bg-[#789200]" />
              <p className="text-sm leading-7 text-[#59615B] sm:text-lg sm:leading-8">
                Discover private parking spaces around your destination.
                Find a nearby spot shared by someone in your neighbourhood.
              </p>
            </div>

            {/* Mobile-first CTAs */}
            <div className={`mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden ${visible ? 'pn-reveal pn-stagger-4' : 'opacity-0'}`}>
              <button
                type="button"
                onClick={() => handleAction('/find-parking')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#789208] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#111111]"
              >
                Find parking
                <span aria-hidden="true">↗</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('/dashboard/listings/new')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#18211C] bg-[#F4F2E9] px-6 py-3.5 text-sm font-bold text-[#111713] transition hover:bg-[#789200]"
              >
                Share your space
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="mt-9 flex items-center gap-4 border-t border-[#D7D8CE] pt-5 sm:mt-14 sm:gap-5 sm:pt-6">
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#263CEB]" />
                <span className="h-2 w-2 rounded-full bg-[#789200]" />
                <span className="h-2 w-2 rounded-full bg-[#18211C]" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#777F76]">
                One space can make a difference.
              </p>
            </div>
          </div>

          {/* RIGHT: Parking visual and desktop action buttons */}
          <div
            className={`relative mx-auto w-full max-w-[690px] ${visible ? 'pn-reveal pn-stagger-2' : 'opacity-0'}`}
            onMouseMove={handleMove}
            onMouseLeave={resetTilt}
            style={{ perspective: '1200px' }}
          >
            {/* ACTION BUTTONS (Desktop) */}
            <div className="mb-6 hidden flex-wrap justify-end gap-3 lg:flex">
              <button
                type="button"
                onClick={() => handleAction('/find-parking')}
                className="group inline-flex items-center gap-3 rounded-full bg-[#789208] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#111111] hover:shadow-[0_14px_35px_rgba(38,60,235,.25)]"
              >
                Find parking
                <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                  ↗
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('/dashboard/listings/new')}
                className="group inline-flex items-center gap-3 rounded-full border-2 border-[#18211C] bg-[#F4F2E9] px-6 py-3.5 text-sm font-bold text-[#111713] transition-all duration-300 hover:-translate-y-1 hover:bg-[#789200]"
              >
                Share your space
                <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </button>
            </div>

            <div
              className="relative transition-transform duration-300 ease-out"
              style={{
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
            >
              {/* Main visual */}
              <div className="relative min-h-[360px] overflow-hidden rounded-[1.75rem] bg-[#789201] p-4 shadow-[0_35px_80px_rgba(38,60,235,.18)] sm:min-h-[570px] sm:rounded-[2rem] sm:p-7">

                <div className="pointer-events-none absolute -right-4 -top-16 text-[13rem] font-black leading-none tracking-[-0.12em] text-white/[0.055] sm:text-[17rem]">
                  P
                </div>

                <div className="relative z-10 flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.22em] text-[#263CEB]">
                      YOUR NEXT PARKING SPOT
                    </p>
                    <h2 className="mt-2 text-xl font-bold leading-tight text-white sm:mt-3 sm:text-3xl">
                      Find your way
                      <br />
                      to a better spot.
                    </h2>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9FF57] text-xl font-bold text-[#17211B] transition-transform duration-500 hover:rotate-45 sm:h-12 sm:w-12 sm:text-2xl">
                    ↗
                  </div>
                </div>

                {/* Neighbourhood map */}
                <div className="relative mt-5 h-[240px] overflow-hidden rounded-[1.25rem] bg-[#EAEBDD] sm:mt-7 sm:h-[375px] sm:rounded-[1.5rem]">

                  <div
                    className="absolute inset-0 opacity-40"
                    style={{
                      backgroundImage: 'radial-gradient(#AAB3A3 1px, transparent 1px)',
                      backgroundSize: '17px 17px',
                    }}
                  />

                  {/* Abstract city blocks */}
                  <div className="absolute left-[5%] top-[6%] h-[18%] w-[23%] rotate-[-5deg] rounded-xl bg-[#C5D0B9]" />
                  <div className="absolute right-[7%] top-[7%] h-[20%] w-[26%] rotate-[4deg] rounded-xl bg-[#C5D0B9]" />
                  <div className="absolute left-[5%] bottom-[8%] h-[20%] w-[24%] rotate-[4deg] rounded-xl bg-[#C5D0B9]" />
                  <div className="absolute right-[5%] bottom-[7%] h-[22%] w-[27%] rotate-[-5deg] rounded-xl bg-[#C5D0B9]" />
                  <div className="absolute left-[38%] top-[5%] h-[14%] w-[19%] rounded-xl bg-[#D2D8C7]" />
                  <div className="absolute left-[38%] bottom-[5%] h-[14%] w-[19%] rounded-xl bg-[#D2D8C7]" />

                  {/* Roads and animated route */}
                  <svg
                    viewBox="0 0 600 375"
                    className="absolute inset-0 h-full w-full"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <g stroke="#FFFFFF" strokeWidth="27">
                      <path d="M-20 120 C120 80 180 170 290 160 S440 80 630 135" />
                      <path d="M110 -20 C170 100 220 170 180 260 S230 350 260 400" />
                      <path d="M470 -20 C390 90 430 190 500 400" />
                    </g>

                    <g stroke="#B8C0AF" strokeWidth="1.5" strokeDasharray="7 9">
                      <path d="M-20 120 C120 80 180 170 290 160 S440 80 630 135" />
                      <path d="M110 -20 C170 100 220 170 180 260 S230 350 260 400" />
                      <path d="M470 -20 C390 90 430 190 500 400" />
                    </g>

                    <path
                      className="pn-route"
                      d="M90 285 C170 245 170 195 270 190 S370 225 445 125"
                      stroke="#263CEB"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray="9 10"
                    />

                    <circle cx="90" cy="285" r="7" fill="#263CEB" />
                    <circle cx="445" cy="125" r="8" fill="#263CEB" />
                  </svg>

                  {/* Destination marker */}
                  <div className="absolute left-[15%] top-[65%] z-10">
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-full border-[4px] border-white bg-[#263CEB] text-xl text-white shadow-xl">
                      ⌖
                      <span className="pn-ring absolute inset-0 rounded-full border-2 border-[#263CEB]" />
                    </div>
                  </div>

                  {/* Illustrative parking symbols */}
                  <div className="pn-marker absolute right-[20%] top-[23%] z-10">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white bg-[#D9FF57] text-lg font-black text-[#17211B] shadow-lg">
                      P
                    </div>
                  </div>

                  <div
                    className="pn-marker absolute left-[46%] top-[69%] z-10"
                    style={{ animationDelay: '.8s' }}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white bg-[#D9FF57] text-lg font-black text-[#17211B] shadow-lg">
                      P
                    </div>
                  </div>

                  {/* Destination label */}
                  <div className="absolute left-4 top-4 z-20 rounded-xl bg-white px-4 py-3 shadow-lg">
                    <p className="text-[9px] font-bold tracking-widest text-[#788276]">
                      DESTINATION
                    </p>
                    <p className="mt-1 text-xs font-black text-[#17211B]">
                      Your location
                    </p>
                  </div>

                  <div className="absolute bottom-4 right-4 z-20 rounded-full bg-[#17211B] px-4 py-2 text-[9px] font-bold tracking-wider text-white">
                    ILLUSTRATIVE MAP
                  </div>
                </div>

                {/* Visual footer */}
                <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
                  <p className="text-[10px] font-bold tracking-[0.16em] text-white/80">
                    DISCOVER YOUR NEIGHBOURHOOD
                  </p>
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-8 rounded-full bg-[#D9FF57]" />
                    <span className="h-1.5 w-3 rounded-full bg-white/30" />
                    <span className="h-1.5 w-3 rounded-full bg-white/30" />
                  </div>
                </div>

              </div>

              {/* Lime corner accent */}
              <div className="hidden sm:block absolute -bottom-5 -left-5 -z-10 h-28 w-28 rounded-[2rem] bg-[#D9FF57]" />
            </div>

            {/* Side label */}
            <div className="absolute -right-2 top-[44%] hidden rotate-90 text-[9px] font-black tracking-[0.3em] text-[#263CEB] sm:block">
              PARKNEAR / DISCOVERY
            </div>
          </div>
        </div>
      </div>

      {/* Bottom colour signature */}
      <div className="grid h-2 grid-cols-3">
        <div className="bg-[#263CEB]" />
        <div className="bg-[#D9FF57]" />
        <div className="bg-[#17211B]" />
      </div>
    </section>
  );
}
