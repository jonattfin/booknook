import { Box, Button, Container, Heading, Text, VStack } from "@chakra-ui/react";

export default function Home() {
  return (
    <Container maxW="5xl" py={{ base: 12, md: 20 }}>
      <VStack align="start" gap={6}>
        <Box>
          <Heading size="3xl">BookNook</Heading>
          <Text mt={3} maxW="2xl" color="fg.muted" fontSize="lg">
            Turn your bookshelf into part of the neighborhood library.
          </Text>
        </Box>
        <VStack align="start" gap={3}>
          <Button colorPalette="teal" size="lg">
            Discover books
          </Button>
          <Text fontSize="sm" color="fg.muted">
            MVP foundation ready for catalog and exchange workflows.
          </Text>
        </VStack>
      </VStack>
    </Container>
  );
}
