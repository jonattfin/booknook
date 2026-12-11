"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { CopyStatusBadge, PageHeader } from "@/components/shared";

export default function RoutesPage() {
  const [ready, setReady] = useState(false);
  const copies = mockRepository.getOperatorWorkQueue().filter((copy) => ["At hub", "Assigned to route"].includes(copy.state));
  return (
    <>
      <PageHeader title="Exchange routes" description="Group checked-in copies by destination locker." />
      <Flex gap={3} mb={5} wrap="wrap">
        {mockRepository.getLockers().map((locker) => (
          <Button key={locker.id} size="sm" variant="outline">{locker.name}</Button>
        ))}
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
        {copies.map((copy) => {
          const book = mockRepository.getBookTitle(copy.titleId);
          return (
            <Box key={copy.id} borderWidth="1px" borderRadius="xl" p={5} bg="bg.panel">
              <Heading size="sm">{book?.title}</Heading>
              <Text fontSize="sm" color="fg.muted">{copy.code}</Text>
              <Box mt={3}><CopyStatusBadge state={copy.state} /></Box>
              <Button mt={4} size="sm" variant="outline">Assign to locker</Button>
            </Box>
          );
        })}
      </SimpleGrid>
      <Button mt={6} colorPalette="teal" onClick={() => setReady(true)}>Mark route ready</Button>
      {ready && <Text mt={3} color="green.600" fontWeight="bold">Route marked ready for locker loading.</Text>}
    </>
  );
}
