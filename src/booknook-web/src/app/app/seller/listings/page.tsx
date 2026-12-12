import Link from "next/link";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function SellerListingsPage() {
  const listings = mockRepository.getMyListings();
  return (
    <>
      <PageHeader title="My listings" description="Manage listing status, pricing, and inventory." action={<Button asChild colorPalette="teal"><Link href="/app/seller/listings/new">Create listing</Link></Button>} />
      {listings.map((listing) => {
        const title = mockRepository.getBookTitle(listing.titleId);
        return (
          <Flex key={listing.id} p={5} mb={3} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)" justify="space-between" align="center">
            <Box><Heading size="sm">{title?.title}</Heading><Text fontSize="sm" color="var(--muted)">{listing.condition} · {listing.format}</Text></Box>
            <Flex align="center" gap={4}><Text fontWeight="800">${(listing.priceMinor / 100).toFixed(2)}</Text><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="xs">{listing.status}</Text></Flex>
          </Flex>
        );
      })}
    </>
  );
}
