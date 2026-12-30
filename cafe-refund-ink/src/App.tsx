import React, { useMemo, useState } from "react";
import { Box, Text, useApp, useInput } from "ink";
import TextInput from "ink-text-input";
import SelectInput from "ink-select-input";
import {
  checkRefund,
  type PaymentMethod,
  type RefundDecision,
} from "./refundLogic.js";

type Step = 0 | 1 | 2 | 3 | 4 | 5;

type SelectItem<T extends string> = { label: string; value: T };

const yesNoItems: SelectItem<"yes" | "no">[] = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];

const paymentItems: SelectItem<PaymentMethod>[] = [
  { label: "Cash  (notes & coins)", value: "cash" },
  { label: "UPI   (digital payment)", value: "upi" },
];

const ACCENT = "#c47a3a"; // chai/caramel
const ACCENT_SOFT = "#e6c9a8";
const GREEN = "#7fb069";
const RED = "#d96c6c";
const YELLOW = "#e2c06a";
const MUTED = "#a89f94";

function Banner() {
  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor={ACCENT}
      paddingX={2}
      paddingY={0}
      marginBottom={1}
    >
      <Text color={ACCENT} bold>
        {"   ( (        "}
      </Text>
      <Text color={ACCENT} bold>
        {"    ) )  ☕  C H A I   C O R N E R   C A F É"}
      </Text>
      <Text color={ACCENT} bold>
        {"  ........    "}
      </Text>
      <Text color={ACCENT_SOFT}>
        {"  |      |]   fresh chai  •  warm bites  •  fair refunds"}
      </Text>
      <Text color={ACCENT_SOFT}>
        {"  \\      /    ─────────────────────────────────────────"}
      </Text>
      <Text color={ACCENT_SOFT}>{"   `----'     Refund Checker (SOP)"}</Text>
    </Box>
  );
}

function MenuBoard() {
  return (
    <Box
      flexDirection="column"
      borderStyle="single"
      borderColor={MUTED}
      paddingX={2}
      marginBottom={1}
      width={52}
    >
      <Text color={ACCENT_SOFT} bold>
        {"  ~ today's counter ~"}
      </Text>
      <Text color={MUTED}>{"  masala chai ......... Rs.30"}</Text>
      <Text color={MUTED}>{"  samosa .............. Rs.25"}</Text>
      <Text color={MUTED}>{"  bun maska ........... Rs.40"}</Text>
      <Text color={MUTED}>{"  filter coffee ....... Rs.35"}</Text>
    </Box>
  );
}

function StepHeader({ step, total }: { step: number; total: number }) {
  const filled = "●".repeat(step);
  const empty = "○".repeat(Math.max(0, total - step));
  return (
    <Box marginBottom={1}>
      <Text color={MUTED}>step {step}/{total} </Text>
      <Text color={ACCENT}>{filled}</Text>
      <Text color={MUTED}>{empty}</Text>
    </Box>
  );
}

function Field({
  label,
  value,
  active,
}: {
  label: string;
  value: string;
  active?: boolean;
}) {
  return (
    <Box>
      <Text color={active ? ACCENT : MUTED}>{active ? "› " : "  "}{label}: </Text>
      <Text color={active ? "white" : ACCENT_SOFT}>{value}</Text>
    </Box>
  );
}

function DecisionView({
  decision,
  onReset,
}: {
  decision: RefundDecision;
  onReset: () => void;
}) {
  const color =
    decision.decision === "Approve"
      ? GREEN
      : decision.decision === "Reject"
        ? RED
        : YELLOW;

  const icon =
    decision.decision === "Approve"
      ? "✓"
      : decision.decision === "Reject"
        ? "✗"
        : "!";

  const note =
    decision.decision === "Approve"
      ? "Refund can be processed."
      : decision.decision === "Reject"
        ? "Refund cannot be processed."
        : "Manager approval is required before refund.";

  return (
    <Box flexDirection="column">
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor={color}
        paddingX={2}
        paddingY={0}
        marginBottom={1}
      >
        <Text color={color} bold>
          {icon}  DECISION: {decision.decision.toUpperCase()}
        </Text>
        <Text color={ACCENT_SOFT}>{note}</Text>
      </Box>

      <Box flexDirection="column" marginBottom={1}>
        <Text color={ACCENT} bold>
          Reasons (SOP):
        </Text>
        {decision.reasons.map((r, i) => (
          <Text key={i} color={MUTED}>
            {"  - "}{r}
          </Text>
        ))}
      </Box>

      <Box marginBottom={1}>
        <Text color={ACCENT}>Refund method: </Text>
        <Text color={ACCENT_SOFT} bold>
          {decision.refundMethod ? decision.refundMethod.toUpperCase() : "N/A"}
        </Text>
        {decision.refundMethod ? (
          <Text color={MUTED}> (same as original payment)</Text>
        ) : null}
      </Box>

      <Box
        borderStyle="single"
        borderColor={MUTED}
        paddingX={2}
        flexDirection="column"
      >
        <Text color={MUTED}>
          Press <Text color={ACCENT} bold>r</Text> to check another refund, or{" "}
          <Text color={ACCENT} bold>q</Text> to quit.
        </Text>
      </Box>
    </Box>
  );
}

export function App() {
  const { exit } = useApp();
  const [step, setStep] = useState<Step>(0);

  const [daysInput, setDaysInput] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [days, setDays] = useState<number | null>(null);
  const [hasBill, setHasBill] = useState<boolean | null>(null);
  const [isOpened, setIsOpened] = useState<boolean | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setStep(0);
    setDaysInput("");
    setAmountInput("");
    setDays(null);
    setHasBill(null);
    setIsOpened(null);
    setAmount(null);
    setPaymentMethod(null);
    setError(null);
  };

  useInput((input, key) => {
    // Avoid quitting while the user is typing in a text field (steps 0 and 3).
    const typingStep = step === 0 || step === 3;
    if (key.ctrl && input === "c") {
      exit();
      return;
    }
    if (!typingStep && (input === "q" || key.escape)) {
      exit();
      return;
    }
    if (step === 5 && (input === "r" || input === "R")) {
      reset();
    }
  });

  const decision: RefundDecision | null = useMemo(() => {
    if (step !== 5) return null;
    if (
      days === null ||
      hasBill === null ||
      isOpened === null ||
      amount === null ||
      paymentMethod === null
    ) {
      return null;
    }
    return checkRefund({
      daysSincePurchase: days,
      hasBill,
      isOpened,
      amountInr: amount,
      paymentMethod,
    });
  }, [step, days, hasBill, isOpened, amount, paymentMethod]);

  const submitDays = () => {
    const trimmed = daysInput.trim();
    if (!/^\d+$/.test(trimmed)) {
      setError("Please enter a whole number of days (e.g., 3).");
      return;
    }
    const n = Number(trimmed);
    if (n < 0) {
      setError("Days cannot be negative.");
      return;
    }
    setError(null);
    setDays(n);
    setStep(1);
  };

  const submitAmount = () => {
    const trimmed = amountInput.trim().replace(/,/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
      setError("Please enter a valid amount (e.g., 250 or 250.50).");
      return;
    }
    const n = Number(trimmed);
    if (n < 0) {
      setError("Amount cannot be negative.");
      return;
    }
    setError(null);
    setAmount(n);
    setStep(4);
  };

  return (
    <Box flexDirection="column" paddingX={1} paddingY={1}>
      <Banner />
      {step < 5 ? <MenuBoard /> : null}

      <Box flexDirection="column" marginBottom={1}>
        <Field
          label="Days since purchase"
          value={days === null ? "..." : String(days)}
          active={step === 0}
        />
        <Field
          label="Customer has bill"
          value={hasBill === null ? "..." : hasBill ? "Yes" : "No"}
          active={step === 1}
        />
        <Field
          label="Food/drink opened"
          value={isOpened === null ? "..." : isOpened ? "Yes" : "No"}
          active={step === 2}
        />
        <Field
          label="Refund amount"
          value={amount === null ? "..." : `Rs.${amount}`}
          active={step === 3}
        />
        <Field
          label="Payment method"
          value={paymentMethod === null ? "..." : paymentMethod.toUpperCase()}
          active={step === 4}
        />
      </Box>

      {step < 5 ? <StepHeader step={(step + 1) as number} total={5} /> : null}

      {error ? (
        <Box marginBottom={1}>
          <Text color={RED}>! {error}</Text>
        </Box>
      ) : null}

      {step === 0 && (
        <Box>
          <Text color={ACCENT} bold>
            {"? "}How many days since the purchase?{" "}
          </Text>
          <TextInput
            value={daysInput}
            onChange={setDaysInput}
            onSubmit={submitDays}
            placeholder="e.g. 3"
          />
        </Box>
      )}

      {step === 1 && (
        <Box flexDirection="column">
          <Text color={ACCENT} bold>
            {"? "}Does the customer have the bill?
          </Text>
          <SelectInput
            items={yesNoItems}
            onSelect={(item) => {
              setError(null);
              setHasBill(item.value === "yes");
              setStep(2);
            }}
          />
        </Box>
      )}

      {step === 2 && (
        <Box flexDirection="column">
          <Text color={ACCENT} bold>
            {"? "}Is the food or drink opened?
          </Text>
          <SelectInput
            items={yesNoItems}
            onSelect={(item) => {
              setError(null);
              setIsOpened(item.value === "yes");
              setStep(3);
            }}
          />
        </Box>
      )}

      {step === 3 && (
        <Box>
          <Text color={ACCENT} bold>
            {"? "}Refund amount (INR): Rs.
          </Text>
          <TextInput
            value={amountInput}
            onChange={setAmountInput}
            onSubmit={submitAmount}
            placeholder="e.g. 250"
          />
        </Box>
      )}

      {step === 4 && (
        <Box flexDirection="column">
          <Text color={ACCENT} bold>
            {"? "}Original payment method?
          </Text>
          <SelectInput
            items={paymentItems}
            onSelect={(item) => {
              setError(null);
              setPaymentMethod(item.value);
              setStep(5);
            }}
          />
        </Box>
      )}

      {step === 5 && decision ? (
        <DecisionView decision={decision} onReset={reset} />
      ) : null}

      {step < 5 ? (
        <Box marginTop={1}>
          <Text color={MUTED}>press q to quit</Text>
        </Box>
      ) : null}
    </Box>
  );
}
