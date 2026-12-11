"use client";

import { use } from "react";
import { Box, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function IssueDetailPage({ params }: { params: Promise<{ issueId: string }> }) {
  const { issueId } = use(params);
  const issue = mockRepository.getIssues().find((item) => item.id === issueId);
  if (!issue) return <PageHeader title="Issue not found" />;
  return (
    <>
      <PageHeader title={`Issue ${issue.id}`} description={`${issue.category} · ${issue.status}`} />
      <Box maxW="3xl" borderWidth="1px" borderRadius="xl" p={6} bg="bg.panel">
        <Heading size="sm">Description</Heading>
        <Text mt={3}>{issue.description}</Text>
        <Box mt={5} p={4} borderRadius="lg" bg="gray.subtle">
          <Text fontWeight="bold">Review timeline</Text>
          <Text mt={2} fontSize="sm">Created {issue.createdAt}</Text>
          <Text fontSize="sm">Operator or administrator review will appear here.</Text>
        </Box>
      </Box>
    </>
  );
}
