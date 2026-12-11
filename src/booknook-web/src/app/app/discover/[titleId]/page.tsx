"use client";

import { use } from "react";
import { useState } from "react";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function BookDetailPage({ params }: { params: Promise<{ titleId: string }> }) {
  const { titleId } = use(params);
  const book = mockRepository.getBookTitle(titleId);
  const [requested, setRequested] = useState(false);
  if (!book) return <PageHeader title="Title not found" description="This mock title does not exist." />;

  return (
    <>
      <PageHeader title={book.title} description={`${book.authors.join(", ")} · ${book.language}`} />
      <Flex direction={{ base: "column", md: "row" }} gap={8}>
        <Box w={{ base: "full", md: "280px" }} h="380px" borderRadius="xl" bg={book.coverColor} p={8} color="white" display="flex" alignItems="end">
          <Heading size="lg">{book.title}</Heading>
        </Box>
        <Box flex="1">
          <Text fontWeight="bold" color={book.availableCopies ? "green.600" : "orange.600"}>
            {book.availableCopies ? `${book.availableCopies} copies available` : "No copy currently available"}
          </Text>
          <Box mt={5} p={5} borderWidth="1px" borderRadius="lg" bg="bg.panel">
            <Text fontSize="sm" color="fg.muted">ISBN</Text><Text mb={3}>{book.isbn}</Text>
            <Text fontSize="sm" color="fg.muted">Publisher</Text><Text mb={3}>{book.publisher}</Text>
            <Text fontSize="sm" color="fg.muted">Publication year</Text><Text>{book.publicationYear}</Text>
          </Box>
          {requested ? (
            <Box mt={5} p={4} borderRadius="lg" bg="green.subtle">
              <Text fontWeight="bold">{book.availableCopies ? "Request confirmed" : "Joined the queue"}</Text>
              <Text fontSize="sm">This prototype state will appear in My Requests.</Text>
            </Box>
          ) : (
            <Button mt={5} colorPalette="teal" onClick={() => setRequested(true)}>
              {book.availableCopies ? "Request book" : `Join queue · ${book.queueLength} waiting`}
            </Button>
          )}
        </Box>
      </Flex>
    </>
  );
}
