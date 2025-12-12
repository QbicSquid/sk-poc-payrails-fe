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
              Redirect to Stripe Checkout using the backend payment endpoint.
            </Text>
          </Stack>
        </CardHeader>
        <Divider borderColor="rgba(255,255,255,0.08)" />
        <CardBody>
          <Stack spacing={6} maxW="xl">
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
              <Button
                colorScheme="blue"
                size="lg"
                onClick={handleCheckout}
                isLoading={loading}
              >
                Go to Checkout
              </Button>
            </HStack>
          </Stack>
        </CardBody>
      </Card>
    </Box>
  );
}

