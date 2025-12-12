"use client";

import { Box, Button, Card, CardBody, CardHeader, Heading, Stack, Text } from "@chakra-ui/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function SuccessPage() {
  const params = useSearchParams();
  const paymentIntent = params.get("payment_intent");
  const status = params.get("redirect_status");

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

