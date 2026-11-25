// src/utils/warehouseSettings.ts
// Reads warehouse coordinates from AppSetting table (DB-backed).
// Warehouse coordinates remain configurable for operational use.

import { AppSetting } from "../models/mongoose";
import { env } from "../config/env";

const DEFAULT_LAT = parseFloat(env.WAREHOUSE_LAT) || 25.2854;
const DEFAULT_LNG = parseFloat(env.WAREHOUSE_LNG) || 51.5310;

export interface WarehouseCoords {
  lat: number;
  lng: number;
}

export async function getWarehouseCoords(): Promise<WarehouseCoords> {
  const [latSetting, lngSetting] = await Promise.all([
    AppSetting.findOne({ key: "WAREHOUSE_LAT" }),
    AppSetting.findOne({ key: "WAREHOUSE_LNG" }),
  ]);

  return {
    lat: latSetting ? parseFloat(latSetting.value) : DEFAULT_LAT,
    lng: lngSetting ? parseFloat(lngSetting.value) : DEFAULT_LNG,
  };
}

// ── Shipping config ────────────────────────────────────────────────────────────

import type { ShippingConfig } from "../services/shipping.service";
import { QATAR_MUNICIPALITIES } from "./qatar";
import { UAE_EMIRATES } from "./uae";

const SHIPPING_DEFAULTS: Record<string, string> = {
  SHIPPING_QATAR_FLAT_RATE_QAR: "15",
  SHIPPING_QATAR_MUNICIPALITY_RATES_QAR: "",
  SHIPPING_UAE_FLAT_RATE_AED: "15",
  SHIPPING_UAE_EMIRATE_RATES_AED: "",
  SHIPPING_CALCULATE_COD: "true",
  SHIPPING_CALCULATE_ONLINE: "true",
};

export async function getShippingConfigFromDB(): Promise<ShippingConfig> {
  const keys = Object.keys(SHIPPING_DEFAULTS);
  const settings = await AppSetting.find({ key: { $in: keys } });
  const map: Record<string, any> = {};
  for (const s of settings) map[s.key] = s.value;

  const flatRate = Number(
    map["SHIPPING_QATAR_FLAT_RATE_QAR"] ?? map["SHIPPING_UAE_FLAT_RATE_AED"] ?? 15,
  );

  const parsedQatarRates = map["SHIPPING_QATAR_MUNICIPALITY_RATES_QAR"]
    ? JSON.parse(map["SHIPPING_QATAR_MUNICIPALITY_RATES_QAR"])
    : {};
  const municipalityRates = Object.fromEntries(
    QATAR_MUNICIPALITIES.map((mun) => [
      mun,
      Number(parsedQatarRates[mun] ?? flatRate),
    ]),
  );

  const parsedEmirateRates = map["SHIPPING_UAE_EMIRATE_RATES_AED"]
    ? JSON.parse(map["SHIPPING_UAE_EMIRATE_RATES_AED"])
    : {};
  const emirateRates = Object.fromEntries(
    UAE_EMIRATES.map((emirate) => [
      emirate,
      Number(parsedEmirateRates[emirate] ?? flatRate),
    ]),
  );

  return {
    qatarFlatRate: flatRate,
    municipalityRates,
    uaeFlatRate: flatRate,
    emirateRates,
    calculateShippingForCOD: map["SHIPPING_CALCULATE_COD"] !== "false" && map["SHIPPING_CALCULATE_COD"] !== false,
    calculateShippingForOnline: map["SHIPPING_CALCULATE_ONLINE"] !== "false" && map["SHIPPING_CALCULATE_ONLINE"] !== false,
  };
}
