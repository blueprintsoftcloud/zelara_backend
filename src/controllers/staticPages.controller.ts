// src/controllers/staticPages.controller.ts
//
// About Us / Terms & Conditions / Help Center — the three standalone content pages
// that don't fit companySettings.controller.ts's flat-string-field model (each is a
// small structured blob, not a single value). Same AppSetting key-value pattern as
// HERO_CONFIG/FOOTER_CONFIG: one JSON-stringified blob per page, upserted as a whole on
// save. Contact Us deliberately has no key here — it reuses SEO_ORG_ADDRESS/PHONE/EMAIL
// (companySettings.controller.ts) plus PAGE_CONTACT_INTRO, so an admin never fills in
// the same business info twice.

import { Request, Response } from "express";
import logger from "../utils/logger";
import { createAuditLog } from "../utils/auditLog";

const PAGE_KEYS = {
  about: "PAGE_ABOUT",
  terms: "PAGE_TERMS",
  privacy: "PAGE_PRIVACY",
  help: "PAGE_HELP",
} as const;
type PageName = keyof typeof PAGE_KEYS;

const DEFAULT_ABOUT = {
  title: "About Us",
  body: "Tell your customers who you are, what you stand for, and why they should shop with you. Edit this from Content Pages in the admin dashboard.",
};

const DEFAULT_TERMS = {
  title: "Terms & Conditions",
  body: `Effective date: 26 December 2026

These Terms and Conditions govern your use of zelaraboutique.qa and any purchase you make from Zelara Boutique. By browsing the website or placing an order, you agree to these terms. Please read them carefully.

## 1. About Us
This website is operated by ZELARA TRADING, operating under the trade name Zelara Boutique, a business registered in the State of Qatar under Commercial Registration No. 257033 and licensed for e-commerce activity under E-commerce Licence No. 347880.

"Zelara Boutique", "we", "us" and "our" refer to ZELARA TRADING.

- Trade name: Zelara Boutique
- Legal entity: ZELARA TRADING
- Commercial Registration (CR) No.: 257033
- E-commerce Licence No.: 347880
- Website: zelaraboutique.qa

## 2. Eligibility and Accounts
- You must be at least 18 years old, or use the website under the supervision of a parent or guardian, to place an order.
- You agree to provide accurate, complete and current information, including your name, phone number, delivery address and email address, when placing an order.
- If you create an account, you are responsible for keeping your login details confidential and for all activity under your account.

## 3. Products and Descriptions
- We make reasonable efforts to describe and photograph our products accurately, including fabric, design, colour and available sizes.
- Colours may appear slightly different on screen due to lighting and device settings.
- Size guidance is provided for reference. If you are unsure, please contact us before ordering.
- All products are subject to availability. If an item becomes unavailable after you order, we will inform you and offer an alternative or a full refund.

## 4. Prices and Payment
- All prices are shown in Qatari Riyals (QAR) and include applicable charges unless stated otherwise. Delivery fees, if applicable, are shown before you confirm your order.
- We accept electronic payment methods offered at checkout and may offer cash on delivery where available.
- Licensed payment providers process card payments securely. We do not store or have access to your full card details.
- If a product is listed at an obviously incorrect price due to a technical or data-entry error, we will contact you before dispatch. You may proceed at the correct price or cancel for a full refund.

## 5. Orders and Confirmation
- Your order is an offer to buy. A contract is formed when we confirm the order by message, email or phone.
- We may decline or cancel an order in cases of suspected fraud, incorrect pricing, unavailability or incomplete delivery information. If payment was taken, it will be refunded in full.
- We will provide an invoice or order confirmation showing the items, prices, delivery charges and total paid. Please keep it for return, exchange or warranty enquiries.

## 6. Delivery
- We deliver within the State of Qatar. The estimated delivery time will be confirmed when we accept your order.
- Please ensure that someone is available to receive the order. If delivery fails due to an incorrect address or no response, we will contact you to arrange redelivery; additional delivery charges may apply.
- Please check the parcel upon delivery. If it is damaged, incorrect or incomplete, contact us as soon as possible.
- Ownership and risk pass to you when the products are delivered to you or your nominated recipient.

## 7. Cancellations
Our website and account area do not provide an order-cancellation option. To request cancellation, contact us directly through the WhatsApp support number or Help Center as soon as possible. Cancellation may be possible if the order has not yet been dispatched. Once dispatched, the applicable return, exchange and refund process applies.

## 8. Returns, Exchanges and Refunds
Please contact us before returning or exchanging a product. Return or exchange eligibility, timing and conditions may depend on the product, its condition and applicable consumer protection law.

Nothing in these terms limits your rights under Qatar's Consumer Protection Law No. (8) of 2008.

## 9. Intellectual Property
The Zelara Boutique name, logo, website content, product photographs, text and design belong to ZELARA TRADING or our licensors. They may not be copied, reproduced or used commercially without our written permission.

## 10. Acceptable Use
You agree not to misuse the website, including attempting unauthorised access, introducing harmful code, placing false orders or using the website for any unlawful purpose under Qatari law.

## 11. Liability
- We are responsible for supplying products that match their description and are free from defects, as required by Qatari law.
- To the extent permitted by law, we are not liable for indirect or consequential losses or for delays caused by events outside our reasonable control.
- Nothing in these terms excludes liability that cannot lawfully be excluded under the laws of Qatar.

## 12. Privacy
We handle your personal data in accordance with our Privacy Policy and Qatar's Law No. (13) of 2016 on Personal Data Privacy Protection.

## 13. Complaints
If you are unhappy with a product or service, please contact us through our Contact Us page. We aim to acknowledge complaints within two working days and resolve them as quickly as possible.

If a complaint is not resolved, you may contact the Ministry of Commerce and Industry or the competent consumer protection authority through its official channels.

## 14. Governing Law
These terms are governed by the laws of the State of Qatar, including Law No. (16) of 2010 on Electronic Commerce and Transactions and Law No. (8) of 2008 on Consumer Protection. Any dispute is subject to the jurisdiction of the competent courts of the State of Qatar.

## 15. Changes to These Terms
We may update these terms from time to time. The latest version will be posted on this page with a revised effective date. Orders already confirmed are governed by the terms in force at the time of ordering.`,
};

const DEFAULT_PRIVACY = {
  title: "Privacy Policy",
  body: `Effective date: 26 December 2026

Your privacy matters to us. This Privacy Policy explains what personal data Zelara Boutique collects, why we collect it, how we protect it and the rights you have, in line with Qatar's Law No. (13) of 2016 on Personal Data Privacy Protection.

## 1. Who We Are
The data controller is ZELARA TRADING, operating under the trade name Zelara Boutique, registered in the State of Qatar under Commercial Registration No. 257033 and E-commerce Licence No. 347880.

For any privacy question or request, please contact us using the contact details provided on our Contact Us page.

## 2. Personal Data We Collect
We may collect the following personal information when you use our website or place an order:

- Contact & order details: Name, phone number, email address, delivery address, products ordered, sizes, colours and order history.
- Payment details: Payment status, payment method and transaction references. Card payments are processed by licensed payment providers; we do not receive or store your full card number.
- Communications: Messages you send us through WhatsApp, phone, email or social media, including enquiries, return requests and complaints.
- Technical data: Basic information such as device type, browser, IP address and pages visited, used to maintain website security and functionality.

We do not intentionally collect sensitive personal data, and our website is not specifically directed at children.

## 3. Why We Use Your Data
We use your personal information for the following purposes:

- To process, deliver and support your orders, returns, exchanges and refunds.
- To communicate with you about your purchases and answer your enquiries.
- To manage customer accounts and provide customer support.
- To prevent fraud and keep our website and services secure.
- To improve our website and shopping experience.
- To meet our legal, accounting and regulatory obligations in Qatar.
- To send you product updates, news and promotional offers, where you have provided the required consent.

We process your personal data with your consent, where necessary to fulfil our contract with you, or where required by applicable law.

## 4. Sharing Your Data
We never sell your personal data. We share it only where necessary to provide our services:

- Delivery and courier partners, to deliver your orders.
- Licensed payment providers, to process payments and refunds.
- Website hosting and IT service providers, to maintain our website and systems.
- Customer communication service providers, to support customer enquiries.
- Government or regulatory authorities in Qatar, where disclosure is required by law.

Some service providers may store or process data outside Qatar. Where this happens, we take reasonable steps to ensure your data receives appropriate protection in accordance with Qatari law.

## 5. Cookies
Our website may use cookies and similar storage technologies that are essential for its operation, such as maintaining login sessions, remembering shopping cart items and supporting website functionality.

If we introduce analytics or marketing cookies in the future, we will obtain your consent where required and update this policy accordingly.

You can also manage cookies through your browser settings, although disabling essential cookies may affect certain website features.

## 6. How We Protect Your Data
We use appropriate technical and organisational measures to protect your personal data, including secure (HTTPS) connections, restricted access and trusted service providers.

We take reasonable steps to prevent unauthorised access, loss, misuse or disclosure of your information.

If a personal data breach occurs that could seriously harm you, we will notify you and the competent authority as required by applicable law.

## 7. How Long We Keep Data
We keep personal data only as long as necessary for the purposes explained above.

For example, order, invoice and transaction records may be retained for the periods required under applicable Qatari commercial, accounting and tax requirements.

When information is no longer needed, we will take appropriate steps to delete or anonymise it securely, subject to legal retention obligations.

## 8. Your Rights
Under Qatar's Law No. (13) of 2016, you may have the right to:

- Be informed about how your personal data is processed.
- Access your personal data and receive a copy.
- Request correction of inaccurate or incomplete data.
- Request deletion of your data when it is no longer needed, where legally applicable.
- Withdraw your consent, including consent to marketing messages.
- Object to processing where permitted under applicable law.

To make a privacy-related request, please contact us using the details provided on our Contact Us page. We may request information to verify your identity before processing your request.

If you are not satisfied with our response, you may raise a complaint with the competent data protection authority in Qatar.

## 9. Changes to This Policy
We may update this Privacy Policy from time to time to reflect changes in our business practices, website functionality or applicable legal requirements.

The latest version will always be available on this page with its revised effective date.`,
};

const DEFAULT_HELP = {
  title: "Help Center",
  faqs: [
    { question: "How do I track my order?", answer: "You can track your order from the My Orders page once it has shipped." },
    { question: "What is your return policy?", answer: "Add your store's return policy here from Content Pages in the admin dashboard." },
  ],
};

const DEFAULTS: Record<PageName, unknown> = {
  about: DEFAULT_ABOUT,
  terms: DEFAULT_TERMS,
  privacy: DEFAULT_PRIVACY,
  help: DEFAULT_HELP,
};

const parseJsonOrDefault = <T>(value: string | undefined, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const parseTermsPage = (value: string | undefined) => {
  const terms = parseJsonOrDefault(value, DEFAULT_TERMS);
  const body = `${terms.body || ""}`.trim();
  const isLegacy =
    body.startsWith("Welcome to our store") ||
    body.startsWith("Add your store's terms") ||
    (body.includes("Add your store") && body.includes("terms"));
  return isLegacy ? DEFAULT_TERMS : terms;
};

const parsePrivacyPage = (value: string | undefined) => {
  const privacy = parseJsonOrDefault(value, DEFAULT_PRIVACY);
  const body = `${privacy.body || ""}`.trim();
  const isLegacy =
    body.startsWith("We value your privacy") ||
    body.includes("payment confirmation solely to process your orders") ||
    body.includes("please contact our support team");
  return isLegacy ? DEFAULT_PRIVACY : privacy;
};

// GET /api/pages — public (customer-facing static pages + the admin editor both read this)
export const getStaticPages = async (_req: Request, res: Response) => {
  try {
    const rows = (await prisma.appSetting.findMany({
      where: { key: { in: Object.values(PAGE_KEYS) } },
    })) || [];
    const map: Record<string, string> = {};
    for (const row of rows) map[row.key] = row.value;

    res.status(200).json({
      about: parseJsonOrDefault(map[PAGE_KEYS.about], DEFAULT_ABOUT),
      terms: parseTermsPage(map[PAGE_KEYS.terms]),
      privacy: parsePrivacyPage(map[PAGE_KEYS.privacy]),
      help: parseJsonOrDefault(map[PAGE_KEYS.help], DEFAULT_HELP),
    });
  } catch (err: any) {
    logger.error("getStaticPages error", err);
    res.status(500).json({ message: "Error fetching pages" });
  }
};

// PUT /api/admin/pages/:page — admin/staff (BANNER_EDIT)
export const updateStaticPage = async (req: Request, res: Response) => {
  try {
    const page = req.params.page as PageName;
    if (!(page in PAGE_KEYS)) {
      res.status(400).json({ message: "Unknown page" });
      return;
    }
    const content = req.body as object;
    const key = PAGE_KEYS[page];
    const value = JSON.stringify(content);
    await prisma.appSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
    await createAuditLog({ req, action: `UPDATE_PAGE_${page.toUpperCase()}`, entity: "AppSetting", entityId: key });
    res.status(200).json({ message: "Page updated", [page]: content ?? DEFAULTS[page] });
  } catch (err: any) {
    logger.error("updateStaticPage error", err);
    res.status(500).json({ message: "Error updating page" });
  }
};
