"""
Cafe refund checker agent.

Implements the decision logic from "Cafe refund SOP.pdf"
(Chai Corner Café — Standard Operating Procedure: Customer Refunds).
"""

from __future__ import annotations

from dataclasses import dataclass, asdict
from typing import Literal, Optional


Decision = Literal["Approve", "Reject", "Ask manager"]
PaymentMethod = Literal["cash", "upi"]


@dataclass
class RefundRequest:
    days_since_purchase: int
    has_bill: bool
    is_opened: bool
    amount_inr: float
    payment_method: PaymentMethod

    def validate(self) -> None:
        if self.days_since_purchase < 0:
            raise ValueError("days_since_purchase cannot be negative")
        if self.amount_inr < 0:
            raise ValueError("amount_inr cannot be negative")
        normalized = self.payment_method.lower()
        if normalized not in ("cash", "upi"):
            raise ValueError("payment_method must be 'cash' or 'upi'")
        self.payment_method = normalized  # type: ignore[assignment]


@dataclass
class RefundDecision:
    decision: Decision
    reasons: list[str]
    refund_method: Optional[PaymentMethod]

    def to_dict(self) -> dict:
        return asdict(self)


def check_refund(request: RefundRequest) -> RefundDecision:
    """Apply the Cafe refund SOP and return a decision.

    Rules (from SOP):
      1. A refund is allowed only within 7 days of purchase.
      2. The customer must show the bill.
      3. Food or drink that has been opened gets no refund.
      4. Refunds above ₹500 need manager approval.

    Decision:
      - If any of rules 1 to 3 fails: Reject.
      - If rules 1 to 3 pass and the amount is above ₹500: Ask manager.
      - Otherwise: Approve.
    Refunds are paid back the same way the customer paid (cash or UPI).
    """
    request.validate()
    reasons: list[str] = []

    # Rules 1-3: eligibility gates.
    rule1_pass = request.days_since_purchase <= 7
    rule2_pass = request.has_bill is True
    rule3_pass = request.is_opened is False

    if rule1_pass:
        reasons.append("Rule 1 pass: purchase is within 7 days.")
    else:
        reasons.append(
            f"Rule 1 fail: purchase was {request.days_since_purchase} days ago (limit is 7 days)."
        )

    if rule2_pass:
        reasons.append("Rule 2 pass: customer showed the bill.")
    else:
        reasons.append("Rule 2 fail: customer did not show the bill.")

    if rule3_pass:
        reasons.append("Rule 3 pass: item is not opened.")
    else:
        reasons.append("Rule 3 fail: opened food/drink is not eligible for refund.")

    rules_1_to_3_pass = rule1_pass and rule2_pass and rule3_pass

    if not rules_1_to_3_pass:
        return RefundDecision(decision="Reject", reasons=reasons, refund_method=None)

    # Rule 4: manager approval threshold.
    if request.amount_inr > 500:
        reasons.append(
            f"Rule 4: amount INR {request.amount_inr:g} is above INR 500, manager approval required."
        )
        return RefundDecision(
            decision="Ask manager",
            reasons=reasons,
            refund_method=request.payment_method,
        )

    reasons.append(
        f"Rule 4 pass: amount INR {request.amount_inr:g} is within INR 500, no manager approval needed."
    )
    reasons.append(f"Payout: refund via {request.payment_method}.")
    return RefundDecision(
        decision="Approve",
        reasons=reasons,
        refund_method=request.payment_method,
    )


def decide_refund(
    *,
    days_since_purchase: int,
    has_bill: bool,
    is_opened: bool,
    amount_inr: float,
    payment_method: str,
) -> dict:
    """Convenience wrapper that accepts plain arguments and returns a dict."""
    request = RefundRequest(
        days_since_purchase=days_since_purchase,
        has_bill=has_bill,
        is_opened=is_opened,
        amount_inr=float(amount_inr),
        payment_method=payment_method.lower(),  # type: ignore[arg-type]
    )
    return check_refund(request).to_dict()


def _demo() -> None:
    examples = [
        dict(days_since_purchase=3, has_bill=True, is_opened=False, amount_inr=250, payment_method="upi"),
        dict(days_since_purchase=10, has_bill=True, is_opened=False, amount_inr=200, payment_method="cash"),
        dict(days_since_purchase=2, has_bill=True, is_opened=False, amount_inr=800, payment_method="upi"),
        dict(days_since_purchase=1, has_bill=False, is_opened=False, amount_inr=100, payment_method="cash"),
        dict(days_since_purchase=1, has_bill=True, is_opened=True, amount_inr=100, payment_method="cash"),
    ]
    for ex in examples:
        result = decide_refund(**ex)
        print(f"Input: {ex}")
        print(f"Decision: {result['decision']}")
        for reason in result["reasons"]:
            print(f"  - {reason}")
        print(f"Refund method: {result['refund_method']}")
        print()


if __name__ == "__main__":
    _demo()
