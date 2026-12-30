/**
 * Cafe refund decision logic.
 * Source: Cafe refund SOP.pdf (Chai Corner Café — Standard Operating Procedure: Customer Refunds)
 *
 * Rules:
 * 1. A refund is allowed only within 7 days of purchase.
 * 2. The customer must show the bill.
 * 3. Food or drink that has been opened gets no refund.
 * 4. Refunds above ₹500 need manager approval.
 *
 * Decision:
 * - If any of rules 1 to 3 fails: Reject.
 * - If rules 1 to 3 pass and the amount is above ₹500: Ask manager.
 * - Otherwise: Approve.
 * Refunds are paid back the same way the customer paid (cash or UPI).
 */

export type Decision = "Approve" | "Reject" | "Ask manager";
export type PaymentMethod = "cash" | "upi";

export interface RefundRequest {
  daysSincePurchase: number;
  hasBill: boolean;
  isOpened: boolean;
  amountInr: number;
  paymentMethod: PaymentMethod;
}

export interface RefundDecision {
  decision: Decision;
  reasons: string[];
  refundMethod: PaymentMethod | null;
}

export function checkRefund(request: RefundRequest): RefundDecision {
  const reasons: string[] = [];

  const rule1Pass = request.daysSincePurchase <= 7;
  const rule2Pass = request.hasBill === true;
  const rule3Pass = request.isOpened === false;

  if (rule1Pass) {
    reasons.push("Rule 1 pass: purchase is within 7 days.");
  } else {
    reasons.push(
      `Rule 1 fail: purchase was ${request.daysSincePurchase} days ago (limit is 7 days).`
    );
  }

  if (rule2Pass) {
    reasons.push("Rule 2 pass: customer showed the bill.");
  } else {
    reasons.push("Rule 2 fail: customer did not show the bill.");
  }

  if (rule3Pass) {
    reasons.push("Rule 3 pass: item is not opened.");
  } else {
    reasons.push("Rule 3 fail: opened food/drink is not eligible for refund.");
  }

  const rules1to3Pass = rule1Pass && rule2Pass && rule3Pass;

  if (!rules1to3Pass) {
    return { decision: "Reject", reasons, refundMethod: null };
  }

  if (request.amountInr > 500) {
    reasons.push(
      `Rule 4: amount Rs.${request.amountInr} is above Rs.500, manager approval required.`
    );
    return {
      decision: "Ask manager",
      reasons,
      refundMethod: request.paymentMethod,
    };
  }

  reasons.push(
    `Rule 4 pass: amount Rs.${request.amountInr} is within Rs.500, no manager approval needed.`
  );
  reasons.push(`Payout: refund via ${request.paymentMethod.toUpperCase()}.`);
  return {
    decision: "Approve",
    reasons,
    refundMethod: request.paymentMethod,
  };
}
