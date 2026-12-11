"use client";

import { use } from "react";
import { Box, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { CopyStatusBadge, PageHeader, StatusTimeline } from "@/components/shared";

export default function CustodyDetailPage({ params }: { params: Promise<{ copyId: string }> }) {
  const { copyId } = use(params);
  const copy = mockRepository.getOperatorWorkQueue().find((item) => item.id === copyId);
  if (!copy) return <PageHeader title="Copy not found" />;
  const book = mockRepository.getBookTitle(copy.titleId);
  return (
    <>
      <PageHeader title={book?.title ?? "Custody record"} description={copy.code} />
      <Box borderWidth="1px" borderRadius="xl" p={6} bg="bg.panel" maxW="3xl">
        <CopyStatusBadge state={copy.state} />
        <Text mt={4} fontSize="sm" color="fg.muted">Location</Text>
        <Text fontWeight="bold">{copy.location}</Text>
        <Heading size="sm" mt={6} mb={4}>Custody events</Heading>
        <StatusTimeline events={mockRepository.getCustodyEvents(copy.id)} />
      </Box>
    </>
  );
}
