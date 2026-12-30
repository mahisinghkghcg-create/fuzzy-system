"""
Interactive refund checker for Chai Corner Cafe.

Asks refund-related questions one by one, then applies the Cafe refund SOP
to decide: Approve, Reject, or Ask manager.

SOP reference: Cafe refund SOP.pdf
Decision logic: refund_checker.py
"""

from __future__ import annotations

from refund_checker import decide_refund


def ask_int(prompt: str, *, min_value: int | None = None) -> int:
    while True:
        raw = input(prompt).strip()
        try:
            value = int(raw)
        except ValueError:
            print("Please enter a whole number (e.g., 3).")
            continue
        if min_value is not None and value < min_value:
            print(f"Please enter a value >= {min_value}.")
            continue
        return value


def ask_float(prompt: str, *, min_value: float | None = None) -> float:
    while True:
        raw = input(prompt).strip().replace(",", "")
        try:
            value = float(raw)
        except ValueError:
            print("Please enter a number (e.g., 250 or 250.50).")
            continue
        if min_value is not None and value < min_value:
            print(f"Please enter a value >= {min_value:g}.")
            continue
        return value


def ask_yes_no(prompt: str) -> bool:
    while True:
        raw = input(prompt).strip().lower()
        if raw in ("y", "yes"):
            return True
        if raw in ("n", "no"):
            return False
        print("Please answer yes or no (y/n).")


def ask_choice(prompt: str, choices: list[str]) -> str:
    normalized = [c.lower() for c in choices]
    choices_display = "/".join(normalized)
    while True:
        raw = input(prompt).strip().lower()
        if raw in normalized:
            return raw
        print(f"Please choose one of: {choices_display}.")


def print_result(result: dict) -> None:
    print()
    print("=" * 40)
    print(f"Decision: {result['decision']}")
    print("-" * 40)
    print("Reasons:")
    for reason in result["reasons"]:
        print(f" - {reason}")
    if result["refund_method"]:
        print(f"Refund method: {result['refund_method']} (same as original payment)")
    else:
        print("Refund method: none (refund not approved)")
    print("=" * 40)


def main() -> None:
    print("Chai Corner Cafe - Refund Checker")
    print("Answer the following questions to check refund eligibility.")
    print()

    days_since_purchase = ask_int("1) How many days since the purchase? ", min_value=0)
    has_bill = ask_yes_no("2) Does the customer have the bill? (yes/no): ")
    is_opened = ask_yes_no("3) Is the food or drink opened? (yes/no): ")
    amount_inr = ask_float("4) Refund amount in INR: ", min_value=0.0)
    payment_method = ask_choice("5) Original payment method (cash/upi): ", ["cash", "upi"])

    result = decide_refund(
        days_since_purchase=days_since_purchase,
        has_bill=has_bill,
        is_opened=is_opened,
        amount_inr=amount_inr,
        payment_method=payment_method,
    )

    print_result(result)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nCancelled.")
