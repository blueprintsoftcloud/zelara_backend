// src/services/shipping.service.ts
// Single source of truth for shipping calculation.
// Replaces duplicate Haversine code in orderController.js and addressController.js.

import { env } from "../config/env";
import { normalizeQatarMunicipality, isQatarCountry } from "../utils/qatar";
import { normalizeUaeEmirate } from "../utils/uae";

// Keep env-based warehouse as the sync default (used when callers already have coords)
export const DEFAULT_WAREHOUSE = {
  lat: parseFloat(env.WAREHOUSE_LAT) || 25.2854,
  lng: parseFloat(env.WAREHOUSE_LNG) || 51.5310,
};

// ── Configurable shipping ──────────────────────────────────────────────────────

export interface ShippingConfig {
  uaeFlatRate?: number;
  emirateRates?: Record<string, number>;
  qatarFlatRate?: number;
  municipalityRates?: Record<string, number>;
  calculateShippingForCOD?: boolean;
  calculateShippingForOnline?: boolean;
}

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  uaeFlatRate: 15,
  qatarFlatRate: 15,
  calculateShippingForCOD: true,
  calculateShippingForOnline: true,
};

export interface ShippingBreakdown {
  shippingCharge: number;
  distanceKm: number;
  type: "qatar_flat_rate" | "uae_flat_rate" | "unsupported_country";
  label: string;
}

export const calculateShippingWithConfig = async (
  _customerLat: number,
  _customerLng: number,
  country: string,
  _state: string,
  _city: string = "",
  _zipCode: string = "",
  config: ShippingConfig = DEFAULT_SHIPPING_CONFIG,
  _warehouseLat: number = DEFAULT_WAREHOUSE.lat,
  _warehouseLng: number = DEFAULT_WAREHOUSE.lng,
): Promise<ShippingBreakdown> => {
  const isQatar = isQatarCountry(undefined, country);
  const isUae = country.trim().toLowerCase() === "united arab emirates";

  if (isQatar) {
    const municipality = normalizeQatarMunicipality(_state) ?? _state;
    const flatRate = Number(config.qatarFlatRate ?? config.uaeFlatRate ?? 15);
    const rates = config.municipalityRates ?? config.emirateRates ?? {};
    const charge = Number(rates[municipality] ?? flatRate);

    return {
      shippingCharge: charge,
      distanceKm: 0,
      type: "qatar_flat_rate",
      label: `Qatar delivery to ${municipality || "selected location"} — QAR ${charge}`,
    };
  }

  if (isUae) {
    const emirate = normalizeUaeEmirate(_state) ?? "selected emirate";
    const flatRate = Number(config.uaeFlatRate ?? 15);
    const charge = Number(config.emirateRates?.[emirate] ?? flatRate);
    return {
      shippingCharge: charge,
      distanceKm: 0,
      type: "uae_flat_rate",
      label: `UAE delivery to ${emirate} — QAR ${charge}`,
    };
  }

  return {
    shippingCharge: 0,
    distanceKm: 0,
    type: "unsupported_country",
    label: "Delivery is only available within Qatar",
  };
};
