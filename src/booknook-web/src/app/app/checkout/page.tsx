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
        <Button asChild colorPalette="teal"><Link href="/app/orders">Place order</Link></Button>
      </Box>
    </>
  );
}
