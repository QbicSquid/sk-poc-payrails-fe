"use client";

import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  FormControl,
  FormLabel,
  Heading,
  HStack,
  Input,
  Select,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../../lib/api";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";

export default function PayPage() {
  const toast = useToast();
  const [companies, setCompanies] = useState<{ companyId: string }[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [amount, setAmount] = useState(0);
  const [year] = useState<number>(new Date().getUTCFullYear());
  const [month] = useState<number>(new Date().getUTCMonth() + 1);
  const [successUrl, setSuccessUrl] = useState("http://localhost:3001/success");
  const [cancelUrl, setCancelUrl] = useState("http://localhost:3001/cancel");
  const [description, setDescription] = useState("One-time operational payment");
  const [receiptEmail, setReceiptEmail] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingDue, setLoadingDue] = useState(false);
  const [message, setMessage] = useState("");

  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
  const stripePromise = useMemo(() => loadStripe(publishableKey), [publishableKey]);

  const elementsOptions = useMemo(
    () =>
      clientSecret
        ? {
            clientSecret,
            appearance: { theme: "night" as const },
          }
        : undefined,
    [clientSecret]
  );

  const handleCreateIntent = async () => {
    setLoading(true);
    try {
      if (!amount || amount <= 0) {
        throw new Error("Monthly due not available yet");
      }
      const res = await api.createPaymentIntent({
        companyId,
        amount,
        description,
        receiptEmail: receiptEmail || undefined,
      });
      setClientSecret(res.clientSecret);
      setMessage("Payment Intent ready. Complete the payment below.");
    } catch (err) {
      toast({
        title: "Payment intent failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const loadCompanies = async () => {
    try {
      const list = await api.listCompanies();
      setCompanies(list);
      if (!companyId && list.length > 0) {
        setCompanyId(list[0].companyId);
      }
    } catch (err) {
      toast({
        title: "Load companies failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    void loadCompanies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const origin = window.location.origin;
      setSuccessUrl(`${origin}/success`);
      setCancelUrl(`${origin}/pay`);
    }
  }, []);

  useEffect(() => {
    const fetchDue = async () => {
      if (!companyId) return;
      setLoadingDue(true);
      try {
        const due = (await api.monthlyDue({ companyId, year, month })) as {
          total?: number;
          platformFeeDue?: number;
          monthlyFeeDue?: number;
          consumptionFee?: number;
        };
        const total = Number(due.total ?? 0);
        setAmount(total);
        setDescription(`Monthly due for ${companyId} (${year}-${month})`);
        setMessage(`Monthly due total: ${total}`);
      } catch (err) {
        toast({
          title: "Fetch monthly due failed",
          description: (err as Error).message,
          status: "error",
          duration: 4000,
          isClosable: true,
        });
      } finally {
        setLoadingDue(false);
      }
    };
    void fetchDue();
  }, [companyId, year, month, toast]);

  return (
    <Box p={10} color="white">
      <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)" shadow="xl">
        <CardHeader>
          <Stack spacing={2}>
            <Text fontSize="sm" color="white" letterSpacing="0.08em">
              PAYMENTS
            </Text>
            <Heading size="lg" color="white">
              Make a Payment
            </Heading>
            <Text color="white">
              Create a Payment Intent and complete it using Stripe Payment Element.
            </Text>
          </Stack>
        </CardHeader>
        <Divider borderColor="rgba(255,255,255,0.08)" />
        <CardBody>
          <Stack spacing={6} maxW="xl">
            <HStack spacing={4} flexWrap="wrap">
              <FormControl>
                <FormLabel color="white">Company</FormLabel>
                <Select
                  placeholder="Select company"
                  bg="black"
                  borderColor="rgba(255,255,255,0.2)"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  _hover={{ borderColor: "blue.400" }}
                  color="white"
                  sx={{ option: { backgroundColor: "black", color: "white" } }}
                >
                  {companies.map((c) => (
                    <option key={c.companyId} value={c.companyId}>
                      {c.companyId}
                    </option>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel color="white">Year</FormLabel>
                <Input
                  type="number"
                  bg="rgba(255,255,255,0.04)"
                  borderColor="rgba(255,255,255,0.08)"
                  value={year}
                  isReadOnly
                  _hover={{ borderColor: "blue.400" }}
                  color="white"
                  _placeholder={{ color: "whiteAlpha.700" }}
                />
              </FormControl>
              <FormControl>
                <FormLabel color="white">Month</FormLabel>
                <Input
                  type="number"
                  bg="rgba(255,255,255,0.04)"
                  borderColor="rgba(255,255,255,0.08)"
                  value={month}
                  isReadOnly
                  _hover={{ borderColor: "blue.400" }}
                  color="white"
                  _placeholder={{ color: "whiteAlpha.700" }}
                />
              </FormControl>
            </HStack>

            <HStack spacing={4} flexWrap="wrap">
              <FormControl>
                <FormLabel color="white">Amount (USD, from monthly due)</FormLabel>
                <Input
                  bg="rgba(255,255,255,0.04)"
                  borderColor="rgba(255,255,255,0.08)"
                  value={amount}
                  isReadOnly
                  _hover={{ borderColor: "blue.400" }}
                  color="white"
                  _placeholder={{ color: "whiteAlpha.700" }}
                />
              </FormControl>
            </HStack>

            <FormControl>
              <FormLabel color="white">Description</FormLabel>
              <Input
                bg="rgba(255,255,255,0.04)"
                borderColor="rgba(255,255,255,0.08)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                _hover={{ borderColor: "blue.400" }}
                color="white"
                _placeholder={{ color: "whiteAlpha.700" }}
              />
            </FormControl>

            <FormControl>
              <FormLabel color="white">Receipt Email (optional)</FormLabel>
              <Input
                bg="rgba(255,255,255,0.04)"
                borderColor="rgba(255,255,255,0.08)"
                value={receiptEmail}
                onChange={(e) => setReceiptEmail(e.target.value)}
                _hover={{ borderColor: "blue.400" }}
                color="white"
                _placeholder={{ color: "whiteAlpha.700" }}
              />
            </FormControl>

            <FormControl>
              <FormLabel color="white">Success URL</FormLabel>
              <Input
                bg="rgba(255,255,255,0.04)"
                borderColor="rgba(255,255,255,0.08)"
                value={successUrl}
                onChange={(e) => setSuccessUrl(e.target.value)}
                _hover={{ borderColor: "blue.400" }}
                color="white"
                _placeholder={{ color: "whiteAlpha.700" }}
              />
            </FormControl>
            <FormControl>
              <FormLabel color="white">Cancel URL</FormLabel>
              <Input
                bg="rgba(255,255,255,0.04)"
                borderColor="rgba(255,255,255,0.08)"
                value={cancelUrl}
                onChange={(e) => setCancelUrl(e.target.value)}
                _hover={{ borderColor: "blue.400" }}
                color="white"
                _placeholder={{ color: "whiteAlpha.700" }}
              />
            </FormControl>

            <HStack>
              <Button colorScheme="blue" size="lg" onClick={handleCreateIntent} isLoading={loading}>
                Proceed to Payment
              </Button>
            </HStack>

            {message && (
              <Text color="white" fontSize="sm">
                {message}
              </Text>
            )}
            {loadingDue && (
              <Text color="whiteAlpha.700" fontSize="sm">
                Fetching monthly due...
              </Text>
            )}

            {clientSecret && elementsOptions && (
              <Elements stripe={stripePromise} options={elementsOptions}>
                <PaymentForm
                  successUrl={successUrl}
                  onMessage={setMessage}
                  companyId={companyId}
                  year={year}
                  month={month}
                  amount={amount}
                />
              </Elements>
            )}
          </Stack>
        </CardBody>
      </Card>
    </Box>
  );
}

function PaymentForm({
  successUrl,
  onMessage,
  companyId,
  year,
  month,
  amount,
}: {
  successUrl: string;
  onMessage: (msg: string) => void;
  companyId: string;
  year: number;
  month: number;
  amount: number;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    const returnUrl = `${successUrl}?companyId=${encodeURIComponent(
      companyId
    )}&year=${year}&month=${month}&amount=${amount}`;
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: returnUrl,
      },
      redirect: "if_required",
    });

    if (error) {
      onMessage(error.message || "Payment failed");
    } else if (paymentIntent) {
      if (paymentIntent.status === "succeeded") {
        const url = new URL(successUrl);
        if (paymentIntent.id) {
          url.searchParams.set("payment_intent", paymentIntent.id);
        }
        url.searchParams.set("redirect_status", paymentIntent.status);
        url.searchParams.set("year", year.toString());
        url.searchParams.set("month", month.toString());
        url.searchParams.set("amount", amount.toString());
        window.location.href = url.toString();
        return;
      }
      onMessage(`Payment ${paymentIntent.status}`);
    } else {
      onMessage("Payment submitted");
    }
    setSubmitting(false);
  };

  return (
    <Box mt={4}>
      <form onSubmit={handleSubmit}>
        <PaymentElement />
        <Button
          mt={4}
          colorScheme="green"
          type="submit"
          isLoading={submitting}
          loadingText="Processing"
        >
          Pay now
        </Button>
      </form>
    </Box>
  );
}

