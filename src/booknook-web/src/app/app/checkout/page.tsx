"use client";

import Link from "next/link";
import { Box, Button, Heading, Input, Text } from "@chakra-ui/react";
import { PageHeader } from "@/components/shared";

export default function CheckoutPage() {
  return (
    <>
      <PageHeader title="Checkout" description="Review shipping and payment before placing the order." />
      <Box maxW="2xl" p={{ base: 5, md: 7 }} borderRadius="20px" border="1px solid var(--line)" bg="var(--panel)">
        <Heading size="sm" mb={5}>Shipping address</Heading>
        <Input defaultValue="Jamie Rivera" mb={3} placeholder="Full name" />
        <Input defaultValue="123 Market Street" mb={3} placeholder="Address" />
        <Text mt={6} mb={3} fontWeight="800">Payment</Text>
        <Input defaultValue="•••• •••• •••• 4242" mb={5} />
        <Button asChild variant="outline" aria-label="Place order"><Link href="/app/orders">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16l-1.5 9h-13L4 7zM7 7l1-3h8l1 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="8" cy="19" r="1" fill="currentColor" /><circle cx="17" cy="19" r="1" fill="currentColor" /></svg>
          Place order
        </Link></Button>
      </Box>
    </>
  );
}
