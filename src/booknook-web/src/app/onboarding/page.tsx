import Link from "next/link";
import { Box, Button, Container, Heading, Input, Text } from "@chakra-ui/react";

export default function OnboardingPage() {
  return (
    <Box minH="100vh" bg="var(--background)" color="var(--foreground)" py={{ base: 8, md: 14 }}>
    <Container maxW="lg">
      <Heading size="xl" letterSpacing="-0.04em">Welcome to BookNook</Heading>
      <Text mt={2} mb={6} color="var(--muted)">Set your buyer and seller preferences.</Text>
      <Box borderWidth="1px" borderColor="var(--line)" borderRadius="24px" p={{ base: 5, md: 8 }} bg="var(--panel)" boxShadow="0 24px 70px var(--shadow)">
        <Text mb={2} fontWeight="bold">Display name</Text>
        <Input defaultValue="Jamie Rivera" mb={5} />
        <Text mb={2} fontWeight="bold">Country</Text>
        <select style={{ width: "100%", height: "48px", padding: "0 12px", border: "1px solid var(--line)", borderRadius: "12px", background: "var(--panel)", color: "var(--foreground)", marginBottom: "20px" }}>
          <option>United States</option>
          <option>Canada</option>
        </select>
        <Text mb={5} fontSize="sm" color="fg.muted">Listing and marketplace rules require accurate condition descriptions and timely fulfillment.</Text>
        <Box display="flex" gap={3} flexWrap="wrap">
          <Button asChild colorPalette="teal"><Link href="/search">Finish setup</Link></Button>
          <Button asChild variant="outline"><Link href="/app/seller/listings/new">Sell my first book</Link></Button>
        </Box>
      </Box>
    </Container>
    </Box>
  );
}
