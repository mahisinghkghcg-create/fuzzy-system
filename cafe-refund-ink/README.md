# Chai Corner Café — Refund Checker (React Ink)

A small cafe-themed terminal app (built with **React + Ink**) that asks refund questions one by one and gives a decision based on the Chai Corner Café refund SOP.

## SOP (from `../Cafe refund SOP.pdf`)
1. A refund is allowed only within 7 days of purchase.
2. The customer must show the bill.
3. Food or drink that has been opened gets no refund.
4. Refunds above ₹500 need manager approval.

**Decision:** If any of rules 1–3 fails → **Reject**. If 1–3 pass and amount > ₹500 → **Ask manager**. Otherwise → **Approve**. Refunds are paid back the same way the customer paid (cash or UPI).

## Run
Requires Node.js (18+ recommended) and npm.

```bash
cd cafe-refund-ink
npm install
npm start
```

## Controls
- Answer each question one by one (type or select).
- `r` — check another refund (on the result screen)
- `q` — quit
