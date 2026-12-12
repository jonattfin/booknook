import { Box, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function FavoritesPage() {
  const listings = mockRepository.searchListings({ limit: 3 }).items.slice(0, 2);
  return (
    <>
      <PageHeader title="Favorites" description="Listings saved for later." />
      {listings.map((listing) => {
        const title = mockRepository.getBookTitle(listing.titleId);
        return <Box key={listing.id} p={5} mb={3} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)"><Heading size="sm">{title?.title}</Heading><Text mt={1} color="var(--muted)">${(listing.priceMinor / 100).toFixed(2)} · {listing.condition}</Text></Box>;
      })}
    </>
  );
}
