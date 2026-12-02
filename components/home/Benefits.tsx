
const benefits = [
  {
    label: "FOR CAR OWNERS",
    title: "A better place for your car.",
    description:
      "No more worrying about where to park. Discover residential parking spaces near your home that suit your vehicle, budget and schedule.",
    features: [
      "Discover nearby parking spaces",
      "Compare prices and facilities",
      "Choose flexible parking durations",
      "Connect directly with homeowners",
    ],
    icon: "🚘",
    theme: "dark",
  },
  {
    label: "FOR HOMEOWNERS",
    title: "Make your empty space valuable.",
    description:
      "Have an unused parking space? List it on ParkNear, decide your own price and earn additional income from your neighbourhood.",
    features: [
      "List your unused parking space",
      "Set your own parking prices",
      "Manage availability and requests",
      "Earn additional income",
    ],
    icon: "🏡",
    theme: "light",
  },
];

export default function Benefits() {
  return (
    <section
      id="list-space"
      className="bg-[#F2F3F4] px-6 py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.25em] text-[#A97852]">
            MADE FOR EVERYONE
          </p>

          <h2 className="mt-4 text-4xl font-bold tracking-tight text-[#15191F] sm:text-5xl">
            Two sides. One simple solution.
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#747D87]">
            ParkNear creates value for people who need parking
            and people who have parking space to share.
          </p>
        </div>

        {/* Benefit Cards */}
        <div className="mt-14 grid gap-7 md:grid-cols-2">
          {benefits.map((benefit) => {
            const isDark = benefit.theme === "dark";

            return (
              <article
                key={benefit.label}
                className={`rounded-[28px] p-8 sm:p-10 ${
                  isDark
                    ? "bg-[#15191F] text-white"
                    : "border border-[#DCE0E4] bg-white text-[#15191F]"
                }`}
              >
                {/* Icon and Label */}
                <div className="flex items-center justify-between">
                  <p
                    className={`text-xs font-bold tracking-[0.2em] ${
                      isDark ? "text-[#C58B60]" : "text-[#A97852]"
                    }`}
                  >
                    {benefit.label}
                  </p>

                  <span className="text-4xl">{benefit.icon}</span>
                </div>

                {/* Content */}
                <h3 className="mt-9 max-w-sm text-3xl font-bold leading-tight">
                  {benefit.title}
                </h3>

                <p
                  className={`mt-5 text-sm leading-8 ${
                    isDark ? "text-[#B9C2CB]" : "text-[#747D87]"
                  }`}
                >
                  {benefit.description}
                </p>

                {/* Features */}
                <ul className="mt-8 space-y-4">
                  {benefit.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 text-sm font-medium"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C58B60]/15 text-xs text-[#C58B60]">
                        ✓
                      </span>

                      {feature}
                    </li>
                  ))}
                </ul>

                {/* Action */}
                <a
                  href={isDark ? "#find-parking" : "#how-it-works"}
                  className={`mt-10 inline-flex items-center gap-3 rounded-full px-6 py-3 text-sm font-bold transition ${
                    isDark
                      ? "bg-[#C58B60] text-[#15191F] hover:bg-[#D9A77F]"
                      : "bg-[#15191F] text-white hover:bg-[#C58B60] hover:text-[#15191F]"
                  }`}
                >
                  {isDark ? "Find Parking" : "Explore Listing"}
                  <span>↗</span>
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

