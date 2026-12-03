
"use client";

import { useEffect } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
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
  html: `<div style="width:20px;height:20px;background:#263CEB;border:4px solid white;border-radius:50%;box-shadow:0 0 0 8px rgba(38,60,235,.2)"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const parkingIcon = L.divIcon({
  className: "",
  html: `<div style="width:34px;height:34px;background:#D9FF57;color:#111713;border:2px solid #111713;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:800;box-shadow:0 3px 10px rgba(0,0,0,.2)">P</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

function MapUpdater({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], map.getZoom());
  }, [latitude, longitude, map]);

  return null;
}

export default function ParkingMap({
  latitude,
  longitude,
  radius,
  listings,
}: ParkingMapProps) {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-black/10">
      <MapContainer
        center={[latitude, longitude]}
        zoom={16}
        scrollWheelZoom
        className="h-full w-full"
        style={{ background: "#F4F2E9" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater latitude={latitude} longitude={longitude} />

        <Circle
          center={[latitude, longitude]}
          radius={radius}
          pathOptions={{
            color: "#263CEB",
            fillColor: "#263CEB",
            fillOpacity: 0.08,
            weight: 2,
          }}
        />

        <Marker position={[latitude, longitude]} icon={userIcon}>
          <Popup>Your search location</Popup>
        </Marker>

        {listings.map((listing) => {
          if (!listing.location) return null;

          return (
            <Marker
              key={listing.id}
              position={[
                listing.location.latitude,
                listing.location.longitude,
              ]}
              icon={parkingIcon}
            >
              <Popup>
                <strong>{listing.title}</strong>
                <p>{listing.distanceMeters} metres away</p>
                <p>Approximate parking location</p>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <div className="absolute bottom-4 left-4 z-[1000] rounded-xl bg-white px-4 py-3 shadow-lg">
        <p className="text-xs font-semibold text-gray-500">
          SEARCH RADIUS
        </p>
        <p className="text-lg font-bold text-[#263CEB]">
          {radius >= 1000 ? `${radius / 1000} km` : `${radius} metres`}
        </p>
      </div>
    </div>
  );
}
