import Link from "next/link";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function FavoritesPage() {
  const listings = mockRepository.searchListings({ limit: 3 }).items.slice(0, 2);
  return (
    <>
      <PageHeader title="Favorites" description="Listings saved for later." />
      {listings.map((listing) => {
        const title = mockRepository.getBookTitle(listing.titleId);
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
