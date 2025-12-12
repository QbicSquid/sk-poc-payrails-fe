"use client";

import { Box, Button, Heading, Input, Stack, Text, useToast } from "@chakra-ui/react";
import { useState } from "react";
import { api } from "../../lib/api";

export default function PayPage() {
  const toast = useToast();
  const [successUrl, setSuccessUrl] = useState("http://localhost:3001/success");
  const [cancelUrl, setCancelUrl] = useState("http://localhost:3001/cancel");
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const res = await api.checkout({ successUrl, cancelUrl });
      if (res.url) {
        window.location.href = res.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (err) {
      toast({
        title: "Checkout failed",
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
    <Box p={10}>
      <Stack spacing={4} maxW="lg">
        <Heading size="lg">Make a Payment</Heading>
        <Text>Redirect to Stripe Checkout using the backend payment endpoint.</Text>
        <Stack>
          <Text fontWeight="semibold">Success URL</Text>
          <Input value={successUrl} onChange={(e) => setSuccessUrl(e.target.value)} />
          <Text fontWeight="semibold">Cancel URL</Text>
          <Input value={cancelUrl} onChange={(e) => setCancelUrl(e.target.value)} />
        </Stack>
        <Button colorScheme="blue" onClick={handleCheckout} isLoading={loading}>
          Go to Checkout
        </Button>
      </Stack>
    </Box>
  );
}

