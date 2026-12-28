import { useEffect, useRef, useState } from "react";
import type * as L from "leaflet";
import { CATEGORY, type Category } from "@/lib/format";

export type Pin = { id: number; name: string; lat: number; lng: number; category: Category };

export default function SalonMap({ pins, origin, radius, activeId, onSelect }: { pins: Pin[]; origin?: { lat: number; lng: number }; radius?: number; activeId?: number | null; onSelect?: (id: number) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const [lib, setLib] = useState<{ L: typeof L; map: L.Map } | null>(null);
  const markers = useRef(new Map<number, L.Marker>());
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    let map: L.Map | null = null;
    let dead = false;
    let ro: ResizeObserver | null = null;
    import("leaflet").then((Leaflet) => {
      if (dead || !el.current) return;
      map = Leaflet.map(el.current, { scrollWheelZoom: false, zoomControl: false }).setView([12.97, 77.62], 12);
      Leaflet.control.zoom({ position: "bottomright" }).addTo(map);
      Leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap contributors", maxZoom: 19 }).addTo(map);
      ro = new ResizeObserver(() => map?.invalidateSize());
      ro.observe(el.current);
      setLib({ L: Leaflet, map });
    });
    return () => {
      dead = true;
      ro?.disconnect();
      map?.remove();
    };
  }, []);

  useEffect(() => {
    if (!lib) return;
    const { L: Leaflet, map } = lib;
    const group = Leaflet.layerGroup().addTo(map);
    markers.current.clear();
    pins.forEach((p, i) => {
      const icon = Leaflet.divIcon({ className: "", iconSize: [34, 34], iconAnchor: [17, 38], html: `<div class="tf-pin" style="background:${CATEGORY[p.category].color}"><b>${i + 1}</b></div>` });
      const m = Leaflet.marker([p.lat, p.lng], { icon, title: p.name, alt: p.name }).addTo(group).bindTooltip(p.name, { direction: "top", offset: [0, -36] });
      m.on("click", () => select.current?.(p.id));
      markers.current.set(p.id, m);
    });
    if (origin) {
      Leaflet.marker([origin.lat, origin.lng], { icon: Leaflet.divIcon({ className: "", iconSize: [18, 18], html: '<div class="tf-you"></div>' }), title: "Your location" }).addTo(group);
      if (radius) {
        const circle = Leaflet.circle([origin.lat, origin.lng], { radius: radius * 1000, color: "#a9645c", weight: 1.5, fillColor: "#d9a79a", fillOpacity: 0.08 }).addTo(group);
        map.fitBounds(circle.getBounds(), { padding: [10, 10] });
      }
    } else if (pins.length) {
      map.fitBounds(Leaflet.latLngBounds(pins.map((p) => [p.lat, p.lng])), { padding: [50, 50], maxZoom: 14 });
    }
    return () => void group.remove();
  }, [lib, pins, origin, radius]);

  useEffect(() => {
    markers.current.forEach((m, id) => {
      m.getElement()?.firstElementChild?.classList.toggle("on", id === activeId);
      m.setZIndexOffset(id === activeId ? 1000 : 0);
    });
  }, [activeId, pins, lib]);

  return <div ref={el} className="isolate h-full w-full" />;
}
