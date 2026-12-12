"use client";

import Link from "next/link";
import { useState } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { EmptyState, PageHeader } from "@/components/shared";

export default function RequestsPage() {
  const [tab, setTab] = useState("Active");
  const requests = mockRepository.getMyRequests();
  const filtered = requests.filter((request) => tab === "Active" ? ["Active", "Ready for pickup"].includes(request.status) : request.status === tab);

  return (
    <>
      <PageHeader title="My requests" description="Reservations, queues, and pickup deadlines." />
      <Flex gap={2} mb={5} wrap="wrap">
        {["Active", "Ready for pickup", "Completed", "Canceled"].map((name) => (
          <Button key={name} size="sm" variant={tab === name ? "solid" : "outline"} colorPalette={tab === name ? "teal" : "gray"} onClick={() => setTab(name)}>{name}</Button>
        ))}
      </Flex>
      {filtered.length === 0 ? <EmptyState title={`No ${tab.toLowerCase()} requests`} description="Browse the catalog to find your next book." href="/app/discover" /> : (
        <Box display="grid" gap={4}>
          {filtered.map((request) => {
            const book = mockRepository.getBookTitle(request.titleId);
            return (
              <Box key={request.id} borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={5} bg="var(--panel)" color="var(--foreground)">
                <Flex justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
                  <Box>
                    <Text fontWeight="bold" fontSize="lg">{book?.title}</Text>
                    <Text fontSize="sm" color="var(--muted)">{request.status}</Text>
                    {request.queuePosition && <Text mt={2} fontWeight="bold">Queue position {request.queuePosition}</Text>}
                    {request.deadline && <Text mt={2} fontSize="sm" color="orange.600">Pick up by {new Date(request.deadline).toLocaleString()}</Text>}
                  </Box>
                  <Flex gap={2} align="start">
                    {request.status === "Ready for pickup" && <Button asChild size="sm" colorPalette="teal"><Link href="/app/my-loans">Pickup instructions</Link></Button>}
                    {["Active", "Ready for pickup"].includes(request.status) && <Button size="sm" variant="outline">Cancel</Button>}
                  </Flex>
                </Flex>
              </Box>
            );
          })}
        </Box>
      )}
    </>
  );
}
