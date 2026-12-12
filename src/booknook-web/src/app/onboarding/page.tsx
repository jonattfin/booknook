import Link from "next/link";
import { Box, Button, Container, Heading, Input, NativeSelect, Text } from "@chakra-ui/react";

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
        <NativeSelect.Root mb={5}>
          <NativeSelect.Field h="48px" borderRadius="12px">
            <option>United States</option>
            <option>Canada</option>
            <option>Romania</option>
          </NativeSelect.Field>
        </NativeSelect.Root>
        <Text mb={5} fontSize="sm" color="fg.muted">Listing and marketplace rules require accurate condition descriptions and timely fulfillment.</Text>
        <Box display="flex" gap={3} flexWrap="wrap">
          <Button asChild variant="outline" aria-label="Finish setup"><Link href="/search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12l4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Finish
          </Link></Button>
          <Button asChild variant="outline" aria-label="Sell my first book"><Link href="/app/seller/listings/new">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            Add book
          </Link></Button>
        </Box>
      </Box>
    </Container>
    </Box>
  );
}
