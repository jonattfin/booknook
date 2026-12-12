"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { BookTitle, Listing } from "@/types";
import { PageHeader } from "@/components/shared";

export default function SellerListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [titles, setTitles] = useState<Record<string, BookTitle>>({});
  useEffect(() => {
    graphqlRepository.getMyListings().then((items) => {
      setListings(items);
      items.forEach((listing) => {
        graphqlRepository.getBookTitle(listing.titleId).then((title) => {
          if (title) setTitles((current) => ({ ...current, [listing.titleId]: title }));
        });
      });
    });
  }, []);
  return (
    <>
      <PageHeader title="My listings" description="Manage listing status, pricing, and inventory." action={<Button asChild variant="outline" aria-label="Create listing"><Link href="/app/seller/listings/new">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        Create
      </Link></Button>} />
      {listings.map((listing) => {
        const title = titles[listing.titleId];
        return (
          <Flex key={listing.id} className="book-card" p={5} mb={3} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)" justify="space-between" align="center">
            <Flex align="center" gap={4}>
              <Box className="book-cover" w="72px" h="108px" flexShrink={0} borderRadius="10px" backgroundImage={`url(${title?.coverImage})`} backgroundSize="cover" backgroundPosition="center" />
              <Box><Heading size="sm">{title?.title}</Heading><Text fontSize="sm" color="var(--muted)">{listing.condition} · {listing.format}</Text></Box>
            </Flex>
            <Flex align="center" gap={4}><Text fontWeight="800">{(listing.priceMinor / 100).toFixed(2)} lei</Text><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="xs">{listing.status}</Text></Flex>
          </Flex>
        );
      })}
    </>
  );
}
