"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { CopyStatusBadge, PageHeader } from "@/components/shared";

export default function ExceptionsPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const exceptions = mockRepository.getOperatorWorkQueue().filter((copy) => ["Deposit overdue", "Pickup expired", "Loan overdue", "Lost", "Damaged", "Disputed"].includes(copy.state));
  return (
    <>
      <PageHeader title="Operational exceptions" description="Review overdue, disputed, damaged, and missing copies." />
      {exceptions.length === 0 ? <Text>No exceptions.</Text> : (
        <Box display="grid" gap={4}>
          {exceptions.map((copy) => {
            const book = mockRepository.getBookTitle(copy.titleId);
            return (
              <Box key={copy.id} borderWidth="1px" borderRadius="xl" p={5} bg="bg.panel">
                <Flex justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
                  <Box>
                    <Heading size="sm">{book?.title}</Heading>
                    <Text fontSize="sm" color="fg.muted">{copy.code}</Text>
                    <Box mt={3}><CopyStatusBadge state={copy.state} /></Box>
                  </Box>
                  <Flex gap={2} wrap="wrap" align="start">
                    <Button size="sm" variant="outline" onClick={() => setSelected(copy.id)}>Add note</Button>
                    <Button size="sm" variant="outline">Escalate</Button>
                  </Flex>
                </Flex>
                {selected === copy.id && <Text mt={4} p={3} borderRadius="md" bg="yellow.subtle" fontSize="sm">Operator note saved in mock review state.</Text>}
              </Box>
            );
          })}
        </Box>
      )}
    </>
  );
}
