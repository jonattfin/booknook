"use client";

import Link from "next/link";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { useCart } from "@/components/cart-context";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader, EmptyState } from "@/components/shared";

export default function CartPage() {
  const { items, count, remove, clear } = useCart();
  const cartItems = items.map((id) => mockRepository.getListing(id)).filter((listing): listing is NonNullable<ReturnType<typeof mockRepository.getListing>> => Boolean(listing));

  if (count === 0) {
    return (
      <>
        <PageHeader title="Cart" description="Your selected books." />
        <EmptyState title="Your cart is empty" description="Add a book from its detail page to see it here." href="/search" action="Browse books" />
      </>
    );
  }

  const subtotal = cartItems.reduce((sum: number, listing: NonNullable<ReturnType<typeof mockRepository.getListing>>) => sum + listing.priceMinor, 0);

  return (
    <>
      <PageHeader
        title="Cart"
        description={`${count} ${count === 1 ? "book" : "books"} selected.`}
        action={
          <Button variant="outline" size="sm" h="36px" fontSize="xs" onClick={clear}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Clear cart
          </Button>
        }
      />
      <Flex direction={{ base: "column", md: "row" }} align="start" gap={6}>
        <Box flex="1" w="full">
          {cartItems.map((listing: NonNullable<ReturnType<typeof mockRepository.getListing>>) => {
            const title = mockRepository.getBookTitle(listing.titleId);
            return (
              <Flex key={listing.id} className="book-card" p={4} mb={3} borderRadius="6px" border="1px solid var(--line)" bg="#ffffff" gap={4} align="center">
                <Box className="book-cover" w="72px" h="108px" flexShrink={0} borderRadius="10px" backgroundImage={`url(${title?.coverImage})`} backgroundSize="cover" backgroundPosition="center" />
                <Box flex="1">
                  <Heading size="sm">{title?.title}</Heading>
                  <Text mt={1} color="var(--muted)" fontSize="sm">{listing.condition} · {listing.format}</Text>
                  <Text mt={2} fontWeight="800">{(listing.priceMinor / 100).toFixed(2)} lei</Text>
                </Box>
                <Button variant="outline" size="sm" h="36px" px={3} fontSize="xs" aria-label={`Remove ${title?.title}`} onClick={() => remove(listing.id)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  Remove
                </Button>
              </Flex>
            );
          })}
        </Box>
        <Box w={{ base: "full", md: "300px" }} p={5} borderRadius="6px" border="1px solid var(--line)" bg="#ffffff">
          <Heading size="sm">Summary</Heading>
          <Flex mt={4} justify="space-between"><Text color="var(--muted)">Subtotal</Text><Text fontWeight="800">{(subtotal / 100).toFixed(2)} lei</Text></Flex>
          <Text mt={3} fontSize="xs" color="var(--muted)">Shipping is calculated at checkout.</Text>
          <Button asChild variant="outline" w="full" mt={5}><Link href="/app/checkout">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16l-1.5 9h-13L4 7zM7 7l1-3h8l1 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Checkout
          </Link></Button>
        </Box>
      </Flex>
    </>
  );
}
