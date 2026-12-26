# Digitally DZ

Bilingual subscription catalog for Algeria, with a Next.js storefront, a Supabase-backed owner dashboard, and a browser-only pricing worksheet.

- `/` offers search, category filters, saved products, plans, a basket and order tracking.
- `/adminxyz` signs in through Supabase Auth. Store and order access is restricted by Postgres RLS. The existing installation uses the portfolio owner's verified account.
- `/tarifs` saves proposed prices locally for copying. It never publishes or sends the draft.

## Development

Use Node 22 or 24. Run `npm ci`, then `npm run dev`. Without environment variables, the sample catalog and checkout simulation work locally. Use `npm run check` and `npm run build` before releasing.

Provision an empty store using db/store.sql only once. Review its private owner predicate and supply a matching one on other installations. Replace SERVER_SHA256 with the SHA-256 hex digest of a new 32-byte random access string. Configure the original string as the server-only DZ_STORE_ACCESS environment variable. Use Supabase's project URL and publishable key for the two public values in .env.example. Never expose a service role key, private tokens, or customer information.

Deployment uses Vercel's Next.js preset. Keep NEXT_PUBLIC_ALLOW_SALES=false for non-commercial previews. Demo orders stay on the customer's device. For commercial hosting, verify reseller authorization, replace the draft plans, publish merchant terms and privacy information, enter verified payment instructions and test fulfillment. The commercial build switch and the admin setting must both be on for sales. Manual payment reference review and e-mail delivery are handled by the owner. No automatic billing or delivery is integrated.

## Design references

Read [DESIGN.md](DESIGN.md) for the project-specific design system and the Awesome Design MD integration; [AGENTS.md](AGENTS.md) guides coding agents on design changes and review.

Based on the commerce design tokens and product card layout from [Meykiio/design-systems, 02 Commerce Storefront](https://github.com/Meykiio/design-systems/tree/main/systems/02-commerce-storefront). Custom motion and accessibility behavior informed by [Frontend UX Motion Skills](https://github.com/AbdullahNaveed/frontend-ux-motion-skills) and [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). Product identifiers from Simple Icons and custom SVGs. Product marks belong to their respective owners. The Digitally DZ monogram is adapted from the owner's artwork.

## Owner finance setup

After the store schema, apply the private_store_finances migration once. The store writes supplier_costs as a separate restricted column in the same revision as catalog edits. Only public sale prices belong in the catalog JSON. Never put purchase costs in products, preview data, or payment instructions.

The owner enters whole dinars. Payment verification captures the saved purchase prices and time. Delivery does not count as a second sale. Changing prices later leaves earlier sales intact. An unknown cost keeps net profit unavailable until the owner enters the order's total purchase cost. Zero is an explicit cost. Monthly reports use Algeria time. Other expenses are recorded separately from catalog edits. Net profit here is collected revenue less recorded purchases and other expenses. The report excludes simulated orders.

Run node --test tests/checkout.cjs for an isolated simulated transfer and customer lookup.

## Manual transfer receipts

Apply private_payment_receipts after private_store_finances. In Paiements, set Reçu obligatoire per method and save. Existing methods accept orders with a transfer reference alone. Tester un reçu only previews an image in memory.

The customer can attach a JPG, PNG or WebP up to 6 MiB. The browser resizes it and the server decodes and re-encodes a bounded JPEG before inserting it with the order. The public tracking role cannot select the receipt or its presence flag. The owner loads a single image on request under Commandes. Verify the actual credit, amount and reference on the bank statement before approving. After review the owner can remove the image while preserving the order. No automatic expiry is configured.

## Telegram order notifications

Apply the private_telegram_pairing migration. Create a dedicated bot via [BotFather](https://t.me/BotFather), store only its token in the server-only production secret `DZ_TELEGRAM_BOT_TOKEN`, and redeploy. The owner dashboard Telegram tab generates a short-lived random code to send to the bot in a private chat. Matching a fresh exact Telegram update pairs the destination without copying a chat ID. The owner can disconnect or re-pair. An optional server-only `DZ_TELEGRAM_CHAT_ID` remains supported as a fixed override; preview deployments cannot send or pair. Don't paste a token in chat or store it in the repository.

Only a successful real order insert can trigger an alert. Only amount and item count, plus the owner dashboard link, are included. No customer identifiers, tracking codes, payment references, receipts, or supplier costs are sent. If Telegram fails or is slow, the order still remains in the dashboard; delivery is best-effort, not a durable notification queue. Simulated orders do not trigger alerts. Test requests require the authenticated owner RLS policy. The sales switch remains unchanged.

Run `node --test tests/checkout.cjs tests/telegram.cjs` with local mock data; no actual alerts are sent.
