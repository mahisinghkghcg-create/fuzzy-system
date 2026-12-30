# Cafe Refund Agent

## Reference
- SOP: `Cafe refund SOP.pdf` (Chai Corner Café — Standard Operating Procedure: Customer Refunds)
- Implementation: `refund_checker.py`

## Purpose
Decide whether a customer refund should be **Approved**, **Rejected**, or escalated to **Ask manager**, following the Cafe refund SOP.

## Inputs
Collect these fields for each refund request:
- `days_since_purchase` (number): days since the purchase date.
- `has_bill` (bool): whether the customer can show the bill.
- `is_opened` (bool): whether the food/drink has been opened.
- `amount_inr` (number): refund amount in INR (₹).
- `payment_method` (string): original payment method (`cash` or `upi`).

## Refund Rules (from SOP)
1. A refund is allowed only within 7 days of purchase.
2. The customer must show the bill.
3. Food or drink that has been opened gets no refund.
4. Refunds above ₹500 need manager approval.

## Decision Logic
Evaluate rules in this order:
1. **Reject** if any of rules 1–3 fails:
   - `days_since_purchase > 7` (rule 1 fails)
   - `has_bill` is false (rule 2 fails)
   - `is_opened` is true (rule 3 fails)
2. **Ask manager** if rules 1–3 pass and the amount is above ₹500 (`amount_inr > 500`, rule 4).
3. **Approve** otherwise (rules 1–3 pass and amount is ₹500 or less).

## Payout Rule
When a refund is approved (or approved by manager), pay it back the same way the customer paid: **cash or UPI** (`payment_method`).

## Output
Return a structured decision:
- `decision`: `Approve` | `Reject` | `Ask manager`
- `reasons`: list of rule checks that drove the decision
- `refund_method`: original `payment_method` when decision is `Approve` (or after manager approval); `null` when `Reject`

## Example
- days_since_purchase=3, has_bill=true, is_opened=false, amount_inr=250, payment_method="upi"
  -> **Approve**, refund via UPI.
- days_since_purchase=10, has_bill=true, is_opened=false, amount_inr=200, payment_method="cash"
  -> **Reject** (rule 1: over 7 days).
- days_since_purchase=2, has_bill=true, is_opened=false, amount_inr=800, payment_method="upi"
  -> **Ask manager** (rule 4: amount above ₹500).
