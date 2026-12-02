
const steps = [
  {
    number: "01",
    title: "Discover a space",
    description:
      "Explore available residential parking spaces near your home. Compare location, price and facilities.",
    icon: "⌖",
  },
  {
    number: "02",
    title: "Connect with owners",
    description:
      "Choose your preferred parking space, select your dates and send a request to the homeowner.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Park with confidence",
    description:
      "Once your request is accepted, coordinate with the homeowner and enjoy convenient parking.",
    icon: "◈",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-white px-6 py-24 text-[#15191F] lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-[#A97852]">
              HOW PARKNEAR WORKS
            </p>

            <h2 className="mt-4 max-w-xl text-4xl font-bold tracking-tight sm:text-5xl">
              Three steps.
              <br />
              One better parking experience.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-[#747D87]">
            Finding a parking space shouldnt be complicated.
            We make it easier to discover, connect and reserve
            residential parking.
          </p>
        </div>

        {/* Steps */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="group rounded-3xl border border-[#E5E8EB] bg-[#F7F8F9] p-8 transition-all duration-300 hover:-translate-y-2 hover:border-[#C58B60]/50 hover:shadow-xl hover:shadow-black/[0.05]"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold tracking-widest text-[#A97852]">
                  STEP {step.number}
                </span>

                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#15191F] text-2xl text-[#C58B60] transition group-hover:bg-[#C58B60] group-hover:text-[#15191F]">
                  {step.icon}
                </span>
              </div>

              <h3 className="mt-12 text-xl font-bold">
                {step.title}
              </h3>

              <p className="mt-4 text-sm leading-7 text-[#747D87]">
                {step.description}
              </p>

              <div className="mt-8 h-1 w-12 rounded-full bg-[#C58B60] transition-all duration-300 group-hover:w-20" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}