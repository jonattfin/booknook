import Link from "next/link";
import { Box, Button, Container, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { Logo } from "@/components/logo";

export default function Home() {
  const listings = mockRepository.searchListings({ limit: 3 }).items;

  return (
    <Box minH="100vh">
      <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <Flex h="82px" align="center" justify="space-between">
          <Logo />
          <Flex gap={2}>
            <Button asChild variant="ghost" size="sm"><Link href="/search">Search</Link></Button>
            <Button asChild size="sm" borderRadius="999px" variant="outline"><Link href="/login">Sign in</Link></Button>
          </Flex>
        </Flex>

        <Flex minH={{ base: "auto", lg: "580px" }} align="center" justify="space-between" direction={{ base: "column", lg: "row" }} gap={10} py={{ base: 10, lg: 14 }}>
          <Box maxW="660px">
            <Text mb={5} px={3} py={2} w="fit-content" borderRadius="full" bg="var(--panel-raised)" fontSize="xs" fontWeight="800" textTransform="uppercase" letterSpacing="0.08em">Used books, clearly described</Text>
            <Heading size={{ base: "3xl", md: "5xl" }} lineHeight="0.98" letterSpacing="-0.055em">Find your next read for less.</Heading>
            <Text mt={7} maxW="560px" color="var(--muted)" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.65">
              Buy used books from independent sellers with transparent condition, price, shipping, and buyer protection.
            </Text>
            <Flex mt={8} gap={3}>
              <Button asChild size="lg" borderRadius="999px" bg="var(--inverse)" color="var(--inverse-foreground)"><Link href="/search">Browse books</Link></Button>
              <Button asChild size="lg" borderRadius="999px" variant="outline"><Link href="/app/seller/listings/new">Sell a book</Link></Button>
            </Flex>
          </Box>
          <Box w={{ base: "full", lg: "430px" }} h="440px" borderRadius="32px" bg="#6657d9" p={8} color="white">
            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em">Popular used books</Text>
            {listings.map((listing) => {
              const title = mockRepository.getBookTitle(listing.titleId);
              return (
                <Flex key={listing.id} mt={4} p={4} borderRadius="16px" bg="rgba(255,255,255,.12)" justify="space-between">
                  <Box><Text fontWeight="800">{title?.title}</Text><Text fontSize="sm">{listing.condition} · {listing.format}</Text></Box>
                  <Text fontWeight="800">${(listing.priceMinor / 100).toFixed(2)}</Text>
                </Flex>
              );
            })}
          </Box>
        </Flex>

        <Heading size="lg" mb={5}>Recently listed</Heading>
        <SimpleGrid columns={{ base: 1, md: 3 }} gap={4} pb={16}>
          {listings.map((listing) => {
            const title = mockRepository.getBookTitle(listing.titleId);
            return (
              <Link key={listing.id} href={`/listings/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <Box p={5} borderRadius="20px" bg="var(--panel)" border="1px solid var(--line)">
                  <Box h="120px" borderRadius="14px" bg={title?.coverColor ?? "#31566f"} />
                  <Text mt={4} fontWeight="800">{title?.title}</Text>
                  <Text fontSize="sm" color="var(--muted)">{listing.condition} · {listing.format}</Text>
                  <Text mt={3} fontWeight="800">${(listing.priceMinor / 100).toFixed(2)} + ${(listing.shippingMinor / 100).toFixed(2)} shipping</Text>
                </Box>
              </Link>
            );
          })}
        </SimpleGrid>
      </Container>
    </Box>
  );
}
