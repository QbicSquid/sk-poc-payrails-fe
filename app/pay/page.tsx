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
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../../lib/api";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";

export default function PayPage() {
  const toast = useToast();
  const [companyId, setCompanyId] = useState("c-demo");
  const [amount, setAmount] = useState(25);
  const [successUrl, setSuccessUrl] = useState("http://localhost:3001/success");
  const [cancelUrl, setCancelUrl] = useState("http://localhost:3001/cancel");
  const [description, setDescription] = useState("One-time operational payment");
  const [receiptEmail, setReceiptEmail] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(false);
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
                <FormLabel color="white">Company ID</FormLabel>
                <Input
                  bg="rgba(255,255,255,0.04)"
                  borderColor="rgba(255,255,255,0.08)"
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  _hover={{ borderColor: "blue.400" }}
                  color="white"
                  _placeholder={{ color: "whiteAlpha.700" }}
                />
              </FormControl>
              <FormControl>
                <FormLabel color="white">Amount (USD)</FormLabel>
                <Input
                  type="number"
                  bg="rgba(255,255,255,0.04)"
                  borderColor="rgba(255,255,255,0.08)"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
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
                Create Payment Intent
              </Button>
            </HStack>

            {message && (
              <Text color="white" fontSize="sm">
                {message}
              </Text>
            )}

            {clientSecret && elementsOptions && (
              <Elements stripe={stripePromise} options={elementsOptions}>
                <PaymentForm successUrl={successUrl} onMessage={setMessage} />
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
}: {
  successUrl: string;
  onMessage: (msg: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: successUrl,
      },
      redirect: "if_required",
    });

    if (error) {
      onMessage(error.message || "Payment failed");
    } else if (paymentIntent) {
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

