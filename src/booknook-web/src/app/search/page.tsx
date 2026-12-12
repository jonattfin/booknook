"use client";

import Link from "next/link";
import { useState } from "react";
import { Box, Button, Flex, Heading, Input, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const results = mockRepository.searchListings({ query });

  return (
    <>
      <PageHeader title="Search used books" description="Compare condition, price, shipping, and seller ratings." />
      <Flex gap={3} mb={6}><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, author, or ISBN" /><Button colorPalette="teal">Search</Button></Flex>
      <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
        {results.items.map((listing) => {
          const title = mockRepository.getBookTitle(listing.titleId);
          return (
            <Link key={listing.id} href={`/listings/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <Box p={5} borderRadius="20px" bg="var(--panel)" border="1px solid var(--line)">
                <Box h="150px" borderRadius="14px" bg={title?.coverColor ?? "#31566f"} />
                <Heading size="sm" mt={4}>{title?.title}</Heading>
                <Text fontSize="sm" color="var(--muted)">{listing.condition} · {listing.format}</Text>
                <Text mt={3} fontWeight="800">${(listing.priceMinor / 100).toFixed(2)} <Text as="span" fontWeight="normal" color="var(--muted)">+ ${(listing.shippingMinor / 100).toFixed(2)} shipping</Text></Text>
              </Box>
            </Link>
          );
        })}
      </SimpleGrid>
    </>
  );
}
