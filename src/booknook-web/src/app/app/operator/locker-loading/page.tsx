"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function LockerLoadingPage() {
  const [complete, setComplete] = useState(false);
  const lockers = mockRepository.getLockers();
  const copies = mockRepository.getOperatorWorkQueue().filter((copy) => copy.state === "Ready for pickup");

  return (
    <>
      <PageHeader title="Locker loading" description="Assign copies to lockers and create pickup instructions." />
      <Flex gap={3} mb={5} wrap="wrap">
        {lockers.map((locker) => <Button key={locker.id} size="sm" variant="outline">{locker.name}</Button>)}
      </Flex>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
        {copies.map((copy, index) => {
          const book = mockRepository.getBookTitle(copy.titleId);
          return (
            <Box key={copy.id} borderWidth="1px" borderRadius="xl" p={5} bg="bg.panel">
              <Heading size="sm">{book?.title}</Heading>
              <Text mt={1} fontSize="sm" color="fg.muted">{copy.code}</Text>
              <Text mt={3}>Compartment: A-{String(index + 4).padStart(2, "0")}</Text>
              <Text fontSize="sm">Mock pickup code: 4821{index}</Text>
              <Button mt={4} size="sm" colorPalette="teal">Mark loaded</Button>
            </Box>
          );
        })}
      </SimpleGrid>
      <Button mt={6} colorPalette="teal" onClick={() => setComplete(true)}>Complete locker loading</Button>
      {complete && <Text mt={3} color="green.600" fontWeight="bold">Pickup availability confirmed.</Text>}
    </>
  );
}
