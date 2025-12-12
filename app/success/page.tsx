"use client";

import { useEffect, useState } from "react";
import { Box, Button, Card, CardBody, CardHeader, Heading, Stack, Text, useToast } from "@chakra-ui/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "../../lib/api";

export default function SuccessPage() {
  const params = useSearchParams();
  const paymentIntent = params.get("payment_intent");
  const status = params.get("redirect_status");
  const companyId = params.get("companyId");
  const year = params.get("year");
  const month = params.get("month");
  const amount = params.get("amount");
  const toast = useToast();
  const [recorded, setRecorded] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);

  useEffect(() => {
    const record = async () => {
      if (status !== "succeeded") return;
      if (!companyId || !year || !month || !amount) return;
      if (recorded) return;
      try {
        await api.recordPayment({
          companyId,
          year: Number(year),
          month: Number(month),
          amount: Number(amount),
          paymentIntentId: paymentIntent ?? undefined,
          type: "MONTHLY",
        });
        setRecorded(true);
        toast({
          title: "Payment recorded",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } catch (err) {
        setRecordError((err as Error).message);
        toast({
          title: "Record payment failed",
          description: (err as Error).message,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
    };
    void record();
  }, [amount, companyId, month, paymentIntent, recorded, status, toast, year]);

  return (
    <Box p={10} color="white">
      <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)" shadow="xl">
        <CardHeader>
          <Stack spacing={2}>
            <Text fontSize="sm" color="white" letterSpacing="0.08em">
              PAYMENT
            </Text>
            <Heading size="lg" color="white">
              Payment Successful
            </Heading>
            <Text color="white">
              Thank you! Your payment was processed. You can return to the payment page or admin
              dashboard.
            </Text>
          </Stack>
        </CardHeader>
        <CardBody>
          <Stack spacing={4}>
            {paymentIntent && (
              <Text color="whiteAlpha.800" fontSize="sm">
                Payment Intent: {paymentIntent}
              </Text>
            )}
            {status && (
              <Text color="whiteAlpha.800" fontSize="sm">
                Status: {status}
              </Text>
            )}
            {recorded && (
              <Text color="green.300" fontSize="sm">
                Payment recorded in backend.
              </Text>
            )}
            {recordError && (
              <Text color="red.300" fontSize="sm">
                Record error: {recordError}
              </Text>
            )}
            <Stack direction="row" spacing={4}>
              <Button as={Link} href="/pay" colorScheme="blue">
                Back to Pay
              </Button>
              <Button as={Link} href="/admin" variant="outline" colorScheme="whiteAlpha">
                Go to Admin
              </Button>
            </Stack>
          </Stack>
        </CardBody>
      </Card>
    </Box>
  );
}

