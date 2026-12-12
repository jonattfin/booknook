import Link from "next/link";
import { notFound } from "next/navigation";
import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";

export function generateStaticParams() {
  return mockRepository.searchListings({ limit: 100 }).items.map((listing) => ({ listingId: listing.id }));
}

export default async function ListingPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  const listing = mockRepository.getListing(listingId);
  if (!listing) notFound();
  const title = mockRepository.getBookTitle(listing.titleId);

  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} gap={8} py={8}>
      <Box h={{ base: "380px", md: "520px" }} borderRadius="24px" bg={title?.coverColor ?? "#31566f"} p={8} color="white">
        <Text fontSize="sm" textTransform="uppercase">{listing.format}</Text>
        <Heading size="2xl" mt={12} maxW="360px">{title?.title}</Heading>
        <Text mt={4}>{title?.authors.join(", ")}</Text>
      </Box>
      <Box>
        <Heading size="xl">{title?.title}</Heading>
        <Text mt={2} color="var(--muted)">ISBN {title?.isbn}</Text>
        <Flex mt={5} gap={2}><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="sm">{listing.condition}</Text><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="sm">{listing.format}</Text></Flex>
        <Heading size="lg" mt={6}>${(listing.priceMinor / 100).toFixed(2)}</Heading>
        <Text color="var(--muted)">+ ${(listing.shippingMinor / 100).toFixed(2)} shipping</Text>
        <Text mt={6}>{listing.description}</Text>
        {listing.defects.length > 0 && <Box mt={5}><Text fontWeight="800">Seller-noted defects</Text>{listing.defects.map((defect) => <Text key={defect} color="var(--muted)">• {defect}</Text>)}</Box>}
        <Flex mt={8} gap={3}>
          <Button asChild colorPalette="teal"><Link href="/app/checkout">Buy now</Link></Button>
          <Button variant="outline">Add to cart</Button>
        </Flex>
      </Box>
    </SimpleGrid>
  );
}
