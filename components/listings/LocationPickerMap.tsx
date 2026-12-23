
"use client";

import { useEffect } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";

type LocationPickerMapProps = {
  latitude: number | null;
  longitude: number | null;
  onLocationChange: (latitude: number, longitude: number) => void;
};

const defaultCenter: [number, number] = [12.2958, 76.6394];

const parkingIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 42px;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #123D35;
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 3px 12px rgba(0,0,0,0.3);
    ">
      <span style="transform: rotate(45deg); font-size: 20px;">P</span>
    </div>
  `,
  iconSize: [42, 42],
  iconAnchor: [21, 42],
});

function MapClickHandler({
  onLocationChange,
}: {
  onLocationChange: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onLocationChange(
        event.latlng.lat,
        event.latlng.lng
      );
    },
  });

  return null;
}

function MapCenterUpdater({
  latitude,
  longitude,
}: {
  latitude: number | null;
  longitude: number | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      map.setView([latitude, longitude], 17);
    }
  }, [latitude, longitude, map]);

  return null;
}

export default function LocationPickerMap({
  latitude,
  longitude,
  onLocationChange,
}: LocationPickerMapProps) {
  const selectedPosition: [number, number] | null =
    latitude !== null && longitude !== null
      ? [latitude, longitude]
      : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#DCE5DE]">
      <MapContainer
        center={defaultCenter}
        zoom={13}
        scrollWheelZoom
        className="h-[250px] w-full sm:h-[350px]"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onLocationChange={onLocationChange} />

        <MapCenterUpdater
          latitude={latitude}
          longitude={longitude}
        />

        {selectedPosition && (
          <Marker
            position={selectedPosition}
            icon={parkingIcon}
            draggable
            eventHandlers={{
              dragend(event) {
                const position = event.target.getLatLng();

                onLocationChange(
                  position.lat,
                  position.lng
                );
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
