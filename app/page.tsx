"use client";

import { Box, Button, Heading, Stack, Text } from "@chakra-ui/react";
import Link from "next/link";

export default function Home() {
  return (
    <Box p={10}>
      <Stack spacing={6} maxW="lg">
        <Heading>Analytics Frontend</Heading>
        <Text>Quick links to payments and admin dashboards.</Text>
        <Stack direction={{ base: "column", sm: "row" }} spacing={4}>
          <Button as={Link} href="/pay" colorScheme="blue">
            Go to Pay
          </Button>
          <Button as={Link} href="/admin" variant="outline" colorScheme="gray">
            Go to Admin
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
