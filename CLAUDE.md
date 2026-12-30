# frontdesk-next

## Conventions

- every clickable support phone number opens `SupportTile` (`src/modules/catalog/components/SupportTile.tsx`, QR code on desktop, call and copy buttons on touch), never a bare `tel:` link; `hospitality-v2` does the same with `CallUsDialog` — keep the two in step
- the guest's own phone number in `BookingSections.tsx` stays a plain `tel:` link, it is not a support number
- cart work shows feedback where it happens: call `useCartActivityWhile(pending)` (`src/modules/cart/cartActivity.ts`) in any component that runs a cart action; it drives the top `CartActivityBar`, the cart badge skeleton in `CartMenu` and `BusyRegion`
- each route group has a `loading.tsx` using `PageSkeleton`
- reading the clock in a server component needs `await io()` from `next/cache` before `Date.now()` or `new Date()` (Cache Components)
- expected PMS statuses are passed as the third argument to `callPmsApi` so they are not logged as errors
- every price breakdown uses `PriceSlip` (`src/components/frontdesk/PriceSlip.tsx`); `hospitality-v2` does the same through `FareBreakdown` — keep the two in step
- pages with a pay or continue-to-payment button show it below `lg` in the fixed `PayBar` (`src/components/frontdesk/PayBar.tsx`) with the total, and hide the inline button there
- check-in items can be changed after submitting only while something is still unpaid (`canChangeCheckInItems`); a change saves to the cart and to the check-in form
