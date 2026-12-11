"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function AdminLockersPage() {
  const [message, setMessage] = useState("");
  return (
    <>
      <PageHeader title="Lockers" description="Manage approved pickup and return locations." action={<Button colorPalette="teal" onClick={() => setMessage("New locker draft created.")}>Add locker</Button>} />
      {message && <Text mb={4} p={3} borderRadius="md" bg="green.subtle" color="green.700">{message}</Text>}
      <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
        {mockRepository.getLockers().map((locker) => (
          <Box key={locker.id} borderWidth="1px" borderRadius="xl" p={5} bg="bg.panel">
            <Heading size="sm">{locker.name}</Heading>
            <Text mt={2} fontSize="sm" color="fg.muted">{locker.address}</Text>
            <Text mt={4} fontWeight="bold">{locker.occupancy}/{locker.capacity} occupied</Text>
            <Text fontSize="sm" color={locker.status === "Active" ? "green.600" : "red.600"}>{locker.status}</Text>
            <Flex mt={4} gap={2}>
              <Button size="sm" variant="outline">Edit</Button>
              <Button size="sm" variant="ghost">{locker.status === "Active" ? "Disable" : "Enable"}</Button>
            </Flex>
          </Box>
        ))}
      </SimpleGrid>
    </>
  );
}
