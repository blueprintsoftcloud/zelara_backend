import {
  QATAR_MUNICIPALITIES,
  normalizeQatarMunicipality,
  isQatarCountry,
} from "../src/utils/qatar";
import {
  CANONICAL_QATAR_PHONE_REGEX,
  normalizeStrictQatarPhone,
  normalizeQatarMobile,
  normalizeUaeMobile,
} from "../src/utils/identity";
import { addressSchema } from "../src/schemas/address.schema";
import {
  calculateShippingWithConfig,
} from "../src/services/shipping.service";
import { Order, Product, Coupon, Address } from "../src/models/mongoose";
import { envSchema } from "../src/config/env";

describe("Qatar Localization Suite", () => {
  describe("1. Qatar Municipalities & Geo-normalization", () => {
    it("defines the 8 official Baladiyat (Municipalities) of Qatar", () => {
      expect(QATAR_MUNICIPALITIES).toEqual([
        "Doha",
        "Al Rayyan",
        "Al Wakrah",
        "Al Daayen",
        "Al Khor",
        "Umm Salal",
        "Al Shahaniya",
        "Al Shamal",
      ]);
      expect(QATAR_MUNICIPALITIES.length).toBe(8);
    });

    it("correctly identifies and normalizes municipality names regardless of case or whitespace", () => {
      expect(normalizeQatarMunicipality("  doha  ")).toBe("Doha");
      expect(normalizeQatarMunicipality("AL RAYYAN")).toBe("Al Rayyan");
      expect(normalizeQatarMunicipality("al wakrah")).toBe("Al Wakrah");
      expect(normalizeQatarMunicipality("al daayen")).toBe("Al Daayen");
      expect(normalizeQatarMunicipality("lusail")).toBe("Al Daayen");
      expect(normalizeQatarMunicipality("al khor")).toBe("Al Khor");
      expect(normalizeQatarMunicipality("umm salal")).toBe("Umm Salal");
      expect(normalizeQatarMunicipality("al shahaniya")).toBe("Al Shahaniya");
      expect(normalizeQatarMunicipality("al shamal")).toBe("Al Shamal");
    });

    it("returns null for non-Qatar territories or invalid municipalities", () => {
      expect(normalizeQatarMunicipality("Dubai")).toBeNull();
      expect(normalizeQatarMunicipality("Abu Dhabi")).toBeNull();
      expect(normalizeQatarMunicipality("Riyadh")).toBeNull();
      expect(normalizeQatarMunicipality("")).toBeNull();
      expect(normalizeQatarMunicipality(undefined)).toBeNull();
    });

    it("identifies Qatar country names and country codes correctly", () => {
      expect(isQatarCountry("QA", "Qatar")).toBe(true);
      expect(isQatarCountry("qa", "State of Qatar")).toBe(true);
      expect(isQatarCountry(undefined, "Qatar")).toBe(true);
      expect(isQatarCountry("QA", undefined)).toBe(true);
      expect(isQatarCountry("AE", "United Arab Emirates")).toBe(false);
      expect(isQatarCountry("IN", "India")).toBe(false);
    });
  });

  describe("2. Qatar Mobile Phone Validation & Normalization (+974, 8 digits)", () => {
    it("normalizes diverse valid Qatar mobile formats to canonical 8-digit strings", () => {
      expect(normalizeQatarMobile("+974 5512 3456")).toBe("55123456");
      expect(normalizeQatarMobile("00974-3312-3456")).toBe("33123456");
      expect(normalizeQatarMobile("974 6612 3456")).toBe("66123456");
      expect(normalizeQatarMobile("77123456")).toBe("77123456");
    });

    it("validates canonical Qatar mobile numbers matching CANONICAL_QATAR_PHONE_REGEX", () => {
      expect(CANONICAL_QATAR_PHONE_REGEX.test("33123456")).toBe(true);
      expect(CANONICAL_QATAR_PHONE_REGEX.test("55123456")).toBe(true);
      expect(CANONICAL_QATAR_PHONE_REGEX.test("66123456")).toBe(true);
      expect(CANONICAL_QATAR_PHONE_REGEX.test("77123456")).toBe(true);
      expect(normalizeStrictQatarPhone("55123456")).toBe("55123456");
    });

    it("rejects invalid mobile numbers", () => {
      expect(CANONICAL_QATAR_PHONE_REGEX.test("22123456")).toBe(false);
      expect(CANONICAL_QATAR_PHONE_REGEX.test("5512345")).toBe(false); // 7 digits
      expect(CANONICAL_QATAR_PHONE_REGEX.test("551234567")).toBe(false); // 9 digits
      expect(normalizeQatarMobile("invalid123")).toBeNull();
    });

    it("normalizes Qatar numbers via general mobile normalizer", () => {
      expect(normalizeUaeMobile("+974 5512 3456")).toBe("55123456");
      expect(normalizeUaeMobile("55123456")).toBe("55123456");
    });
  });

  describe("3. Qatar Address Validation & Defaults", () => {
    it("accepts valid Qatar address without requiring a postal code", () => {
      const parsed = addressSchema.parse({
        fullAddress: "Villa 14, Street 980, Zone 55",
        city: "Al Rayyan",
        state: "Al Rayyan",
        country: "Qatar",
      });

      expect(parsed).toMatchObject({
        fullAddress: "Villa 14, Street 980, Zone 55",
        city: "Al Rayyan",
        state: "Al Rayyan",
        country: "Qatar",
        zipCode: "",
      });
    });

    it("instantiates Mongoose Address model with Qatar default country", async () => {
      const address = new Address({
        userId: "507f1f77bcf86cd799439011",
        fullAddress: "Pearl Qatar, Tower 22",
        city: "Doha",
        state: "Doha",
        country: "Qatar",
      });

      await expect(address.validate()).resolves.toBeUndefined();
      expect(address.country).toBe("Qatar");
      expect(address.state).toBe("Doha");
    });
  });

  describe("4. Qatar Shipping Calculations", () => {
    it("calculates flat rate shipping for Qatar destinations", async () => {
      const breakdown = await calculateShippingWithConfig(
        25.2854,
        51.5310,
        "Qatar",
        "Doha",
        "Doha",
        "",
        { qatarFlatRate: 20 },
      );

      expect(breakdown.shippingCharge).toBe(20);
      expect(breakdown.type).toBe("qatar_flat_rate");
      expect(breakdown.label).toContain("Qatar delivery to Doha — QAR 20");
      expect(breakdown.distanceKm).toBe(0);
    });

    it("applies per-municipality rates when configured", async () => {
      const customConfig = {
        qatarFlatRate: 15,
        municipalityRates: {
          Doha: 12,
          "Al Shamal": 30,
        },
      };

      const dohaDelivery = await calculateShippingWithConfig(
        25.2854,
        51.531,
        "Qatar",
        "Doha",
        "Doha",
        "",
        customConfig,
      );
      expect(dohaDelivery.shippingCharge).toBe(12);

      const shamalDelivery = await calculateShippingWithConfig(
        26.1158,
        51.2175,
        "Qatar",
        "Al Shamal",
        "Al Shamal",
        "",
        customConfig,
      );
      expect(shamalDelivery.shippingCharge).toBe(30);

      // Falls back to flat rate for other municipalities
      const rayyanDelivery = await calculateShippingWithConfig(
        25.3289,
        51.4244,
        "Qatar",
        "Al Rayyan",
        "Al Rayyan",
        "",
        customConfig,
      );
      expect(rayyanDelivery.shippingCharge).toBe(15);
    });

    it("rejects deliveries outside Qatar and UAE", async () => {
      const breakdown = await calculateShippingWithConfig(
        19.076,
        72.8777,
        "India",
        "Maharashtra",
      );

      expect(breakdown.type).toBe("unsupported_country");
      expect(breakdown.shippingCharge).toBe(0);
      expect(breakdown.label).toContain("Delivery is only available within Qatar");
    });
  });

  describe("5. Currency & Payment Schema Defaults", () => {
    it("defaults Product currency to QAR", () => {
      const product = new Product({
        title: "Designer Abaya",
        price: 450,
        slug: "designer-abaya",
        categories: ["60d5ec49f1b2c8b1f8e4e1a1"],
      });
      expect(product.currency).toBe("QAR");
    });

    it("defaults Coupon currency to QAR", () => {
      const coupon = new Coupon({
        code: "QATAR2026",
        discountType: "fixed",
        discountValue: 50,
        minOrderAmount: 200,
        maxUses: 100,
        expiryDate: new Date(Date.now() + 86400000),
      });
      expect(coupon.currency).toBe("QAR");
    });

    it("defaults Order currency to QAR and accepts POD payment method", () => {
      const order = new Order({
        userId: "507f1f77bcf86cd799439011",
        totalAmount: 350,
        finalAmount: 350,
        paymentMethod: "POD",
        paymentStatus: "PENDING",
        orderStatus: "PROCESSING",
        shippingAddress: {
          fullName: "Fatima Al-Kuwari",
          mobileNumber: "+97455123456",
          fullAddress: "Zone 55, Street 100",
          city: "Doha",
          state: "Doha",
          country: "Qatar",
        },
      });

      expect(order.currency).toBe("QAR");
      expect(order.paymentMethod).toBe("POD");
    });
  });

  describe("6. Environment Validation for Qatar Production", () => {
    it("allows production boot without NOMOD_API_KEY when online payment is disabled", () => {
      const validProdEnv = {
        NODE_ENV: "production",
        PORT: "5000",
        ALLOWED_ORIGINS: "https://zelaraboutique.qa",
        STOREFRONT_URL: "https://zelaraboutique.qa",
        MONGO_URL: "mongodb+srv://user:pass@cluster.mongodb.net/db",
        JWT_SECRET: "8fce30e55041d2f6cc652cf9d74984ef0dfe121f8a5b0c822a95d6e998cdea52",
        REFRESH_TOKEN_SECRET: "48a0253651b9f1f5a4abd060144d7a80919ef0831f218ff2b498d05ef1cc6402",
        OTP_HMAC_SECRET: "f2369f8c370c7bbcd0380d67e74975a317a304e17e3814c74faefa791a07c8ff",
        OUTBOX_ENC_KEY: "ecd8bb0fd2bf36388cd97730fdd6d6266073996fdbc02f695168945658b08634",
        NOMOD_API_KEY: "disabled_not_in_use",
      };

      const result = envSchema.safeParse(validProdEnv);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.STOREFRONT_URL).toBe("https://zelaraboutique.qa");
        expect(result.data.WAREHOUSE_LAT).toBe("25.2854");
        expect(result.data.WAREHOUSE_LNG).toBe("51.5310");
      }
    });
  });
});
