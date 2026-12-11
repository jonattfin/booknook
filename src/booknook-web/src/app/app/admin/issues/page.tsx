"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function AdminIssuesPage() {
  const [resolved, setResolved] = useState<string[]>([]);
  return (
    <>
      <PageHeader title="Issues" description="Resolve custody disputes and administrative corrections." />
      <Box display="grid" gap={4}>
        {mockRepository.getIssues().map((issue) => (
          <Box key={issue.id} borderWidth="1px" borderRadius="xl" p={5} bg="bg.panel">
            <Flex justify="space-between" direction={{ base: "column", sm: "row" }} gap={3}>
              <Box>
                <Heading size="sm">{issue.category} · {issue.severity} severity</Heading>
                <Text mt={2}>{issue.description}</Text>
                <Text mt={2} fontSize="sm" color="fg.muted">{resolved.includes(issue.id) ? "Resolved with audit note" : issue.status}</Text>
              </Box>
              {issue.status !== "Resolved" && !resolved.includes(issue.id) && (
                <Flex gap={2} align="start">
                  <Button size="sm" variant="outline">Assign</Button>
                  <Button size="sm" colorPalette="teal" onClick={() => setResolved((items) => [...items, issue.id])}>Resolve</Button>
                </Flex>
              )}
            </Flex>
          </Box>
        ))}
      </Box>
    </>
  );
}
