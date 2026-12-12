import Link from "next/link";
import { Box, Button, Container, Heading, Input, Text } from "@chakra-ui/react";

export default function OnboardingPage() {
  return (
    <Box minH="100vh" bg="var(--background)" color="var(--foreground)" py={{ base: 8, md: 14 }}>
    <Container maxW="lg">
      <Heading size="xl" letterSpacing="-0.04em">Welcome to the Oakwood library</Heading>
      <Text mt={2} mb={6} color="var(--muted)">Set your member preferences.</Text>
      <Box borderWidth="1px" borderColor="var(--line)" borderRadius="24px" p={{ base: 5, md: 8 }} bg="var(--panel)" boxShadow="0 24px 70px var(--shadow)">
        <Text mb={2} fontWeight="bold">Display name</Text>
        <Input defaultValue="Jamie Rivera" mb={5} />
        <Text mb={2} fontWeight="bold">Preferred locker</Text>
        <select style={{ width: "100%", height: "48px", padding: "0 12px", border: "1px solid var(--line)", borderRadius: "12px", background: "var(--panel)", color: "var(--foreground)", marginBottom: "20px" }}>
          <option>Oak Street Locker</option>
          <option>Library Locker</option>
          <option>Market Locker</option>
        </select>
        <Text mb={5} fontSize="sm" color="fg.muted">Community rules acknowledge that physical ownership remains with the member and returned books must be in good condition.</Text>
        <Box display="flex" gap={3} flexWrap="wrap">
          <Button asChild colorPalette="teal"><Link href="/app/discover">Finish setup</Link></Button>
          <Button asChild variant="outline"><Link href="/app/my-books/add">Add my first book</Link></Button>
        </Box>
      </Box>
    </Container>
    </Box>
  );
}
