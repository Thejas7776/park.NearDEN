
export default function ParkingSearch() {
return (
    <section
    id="find-parking"
    className="bg-[#F2F3F4] px-5 py-14 sm:py-20"
    >
<div className="mx-auto max-w-4xl">
        <h2 className="text-2xl font-bold text-[#15191F] sm:text-3xl">
Find parking
        </h2>

        <p className="mt-2 text-sm text-[#747D87]">
Search for available spaces near your location.
        </p>

        <div className="mt-7 grid gap-4 rounded-2xl border border-[#DCE0E4] bg-white p-5 shadow-sm sm:grid-cols-2">
<div>
<label className="mb-2 block text-sm font-semibold text-[#303740]">
Location
            </label>
            <input
type="text"
placeholder="Enter area or location"
className="w-full rounded-lg border border-[#DCE0E4] px-4 py-3 text-sm outline-none focus:border-[#C58B60]"
            />
</div>

<div>
            <label className="mb-2 block text-sm font-semibold text-[#303740]">
Parking duration
            </label>
            <select
defaultValue="short"
className="w-full rounded-lg border border-[#DCE0E4] bg-white px-4 py-3 text-sm outline-none focus:border-[#C58B60]"
            >
<option value="short">1–7 days</option>
<option value="medium">8–30 days</option>
<option value="long">More than 30 days</option>
            </select>
</div>

<button
            type="button"
            className="rounded-lg bg-[#15191F] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#303740] sm:col-span-2"
>
            Search Parking
</button>
        </div>
</div>
    </section>
);
}