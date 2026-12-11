"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, Input, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function AdminMembersPage() {
  const [query, setQuery] = useState("");
  const members = mockRepository.getMembers().filter((member) => `${member.name} ${member.email}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHeader title="Members" description="Review and moderate pilot membership." />
      <Input mb={5} maxW="md" placeholder="Search members" value={query} onChange={(event) => setQuery(event.target.value)} />
      <Box display="grid" gap={3}>
        {members.map((member) => (
          <Box key={member.id} borderWidth="1px" borderRadius="lg" p={4} bg="bg.panel">
            <Flex justify="space-between" direction={{ base: "column", sm: "row" }} gap={3}>
              <Box>
                <Heading size="sm">{member.name}</Heading>
                <Text fontSize="sm" color="fg.muted">{member.email}</Text>
                <Text mt={2} fontSize="sm">{member.status} · {member.activeLoanCount} active loans · {member.copyCount} copies · {member.creditBalance} credits</Text>
              </Box>
              <Flex gap={2} align="start">
                {member.status === "Pending" && <Button size="sm" colorPalette="teal">Approve</Button>}
                {member.status === "Active" && <Button size="sm" variant="outline">Suspend</Button>}
              </Flex>
            </Flex>
          </Box>
        ))}
      </Box>
    </>
  );
}
