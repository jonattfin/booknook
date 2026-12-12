"use client";

import { use } from "react";
import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { CopyStatusBadge, PageHeader, StatusTimeline } from "@/components/shared";

export default function CopyDetailPage({ params }: { params: Promise<{ copyId: string }> }) {
  const { copyId } = use(params);
  const copy = mockRepository.getMyCopies().find((item) => item.id === copyId) ?? mockRepository.getOperatorWorkQueue().find((item) => item.id === copyId);
  if (!copy) return <PageHeader title="Copy not found" />;
  const book = mockRepository.getBookTitle(copy.titleId);
  const events = mockRepository.getCustodyEvents(copy.id);

  return (
    <>
      <PageHeader title={book?.title ?? "Book copy"} description={`${copy.code} · ${copy.condition} condition`} />
      <SimpleGrid columns={{ base: 1, md: 2 }} gap={5}>
        <Box borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={5} bg="var(--panel)" color="var(--foreground)">
          <Heading size="sm">Copy status</Heading>
          <Box mt={4}><CopyStatusBadge state={copy.state} /></Box>
          <Text mt={4} fontSize="sm" color="var(--muted)">Current location</Text>
          <Text fontWeight="bold">{copy.location}</Text>
          <Text mt={4} fontSize="sm" color="var(--muted)">Lending availability</Text>
          <Text fontWeight="bold">{copy.lendingAvailable ? "Lending enabled" : "Lending paused"}</Text>
          <Flex mt={5} gap={2} wrap="wrap">
            <Button size="sm" variant="outline">{copy.lendingAvailable ? "Pause lending" : "Resume lending"}</Button>
            <Button size="sm" variant="outline">Request recall</Button>
          </Flex>
        </Box>
        <Box borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={5} bg="var(--panel)" color="var(--foreground)">
          <Heading size="sm" mb={5}>Custody timeline</Heading>
          {events.length ? <StatusTimeline events={events} /> : <Text color="var(--muted)">No custody events for this prototype copy.</Text>}
        </Box>
      </SimpleGrid>
    </>
  );
}
