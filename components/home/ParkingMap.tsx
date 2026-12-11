
"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type ParkingListing = {
  id: string;
  title: string;
  distanceMeters: number;
  location: {
    latitude: number;
    longitude: number;
  } | null;
};

type ParkingMapProps = {
  latitude: number;
  longitude: number;
  radius: number;
  listings: ParkingListing[];
};

const userIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:20px;
      height:20px;
      background:#263CEB;
      border:4px solid white;
      border-radius:50%;
      box-shadow:0 0 0 8px rgba(38,60,235,.2);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const parkingIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:34px;
      height:34px;
      background:#D9FF57;
      color:#111713;
      border:2px solid #111713;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:17px;
      font-weight:800;
      box-shadow:0 3px 10px rgba(0,0,0,.2);
    ">P</div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

export default function ParkingMap({
  latitude,
  longitude,
  radius,
  listings,
}: ParkingMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const initialCenterRef = useRef<[number, number]>([latitude, longitude]);

  // Initialize the map exactly once per mounted component.
  useEffect(() => {
    const container = containerRef.current;

    if (!container || mapRef.current) {
      return;
    }

    const map = L.map(container, {
      center: initialCenterRef.current,
      zoom: 16,
      scrollWheelZoom: true,
    });

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    ).addTo(map);

    const markers = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersRef.current = markers;

    const frame = requestAnimationFrame(() => {
      map.invalidateSize();
    });

    return () => {
      cancelAnimationFrame(frame);

      markers.clearLayers();
      map.remove();

      markersRef.current = null;
      mapRef.current = null;
    };
  }, []);

  // Update the location, radius and parking markers when data changes.
  useEffect(() => {
    const map = mapRef.current;
    const markers = markersRef.current;

    if (!map || !markers) {
      return;
    }

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return;
    }

    map.setView([latitude, longitude], map.getZoom());

    markers.clearLayers();

    L.circle([latitude, longitude], {
      radius,
      color: "#263CEB",
      fillColor: "#263CEB",
      fillOpacity: 0.08,
      weight: 2,
    }).addTo(markers);

    L.marker([latitude, longitude], {
      icon: userIcon,
    })
      .bindPopup("Your search location")
      .addTo(markers);

    listings.forEach((listing) => {
      const location = listing.location;

      if (
        !location ||
        !Number.isFinite(location.latitude) ||
        !Number.isFinite(location.longitude) ||
        location.latitude < -90 ||
        location.latitude > 90 ||
        location.longitude < -180 ||
        location.longitude > 180
      ) {
        return;
      }

      const popupContent = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = listing.title;

      const distance = document.createElement("p");
      distance.textContent = `${listing.distanceMeters} metres away`;

      const privacyNote = document.createElement("p");
      privacyNote.textContent = "Approximate parking location";

      popupContent.append(title, distance, privacyNote);

      L.marker(
        [location.latitude, location.longitude],
        { icon: parkingIcon }
      )
        .bindPopup(popupContent)
        .addTo(markers);
    });
  }, [latitude, longitude, radius, listings]);

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-black/10">
      <div
        ref={containerRef}
        className="h-full w-full"
        style={{ background: "#F4F2E9" }}
      />

      <div className="absolute bottom-4 left-4 z-[1000] rounded-xl bg-white px-4 py-3 shadow-lg">
        <p className="text-xs font-semibold text-gray-500">
          SEARCH RADIUS
        </p>

        <p className="text-lg font-bold text-[#263CEB]">
          {radius >= 1000
            ? `${radius / 1000} km`
            : `${radius} metres`}
        </p>
      </div>
    </div>
  );
}
