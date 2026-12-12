"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { BookTitle, Listing } from "@/types";
import { PageHeader } from "@/components/shared";

export default function FavoritesPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [titles, setTitles] = useState<Record<string, BookTitle>>({});
  useEffect(() => {
    graphqlRepository.getMyFavorites().then((items) => {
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
      <PageHeader title="Favorites" description="Listings saved for later." />
      {listings.map((listing) => {
        const title = titles[listing.titleId];
        return (
          <Link key={listing.id} href={`/listings/${listing.id}`}>
            <Flex className="book-card" p={5} mb={3} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)" gap={4} align="center">
              <Box className="book-cover" w="72px" h="108px" flexShrink={0} borderRadius="10px" backgroundImage={`url(${title?.coverImage})`} backgroundSize="cover" backgroundPosition="center" />
              <Box><Heading size="sm">{title?.title}</Heading><Text mt={1} color="var(--muted)">{(listing.priceMinor / 100).toFixed(2)} lei · {listing.condition}</Text></Box>
            </Flex>
          </Link>
        );
      })}
    </>
  );
}
