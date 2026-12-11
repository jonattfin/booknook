"use client";

import { useState } from "react";
import { Box, Button, Flex, Heading, Input, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { CopyStatusBadge, PageHeader } from "@/components/shared";

export default function CheckInPage() {
  const [code, setCode] = useState("");
  const [checked, setChecked] = useState(false);
  const copy = mockRepository.getOperatorWorkQueue().find((item) => item.code === code);
  const book = copy ? mockRepository.getBookTitle(copy.titleId) : undefined;

  return (
    <>
      <PageHeader title="Hub check-in" description="Scan or enter a unique copy code." />
      <SimpleGrid columns={{ base: 1, lg: 2 }} gap={5}>
        <Box borderWidth="1px" borderRadius="xl" p={5} bg="bg.panel">
          <Heading size="sm">Find copy</Heading>
          <Flex mt={4} gap={3}>
            <Input value={code} onChange={(event) => { setCode(event.target.value); setChecked(false); }} placeholder="BN-WOOD-0060" />
            <Button onClick={() => setChecked(true)} colorPalette="teal">Scan</Button>
          </Flex>
          {checked && !copy && <Text mt={3} color="red.600" fontSize="sm">Copy not found. Try BN-WOOD-0060 or enter it manually.</Text>}
        </Box>
        {copy && (
          <Box borderWidth="1px" borderRadius="xl" p={5} bg="bg.panel">
            <Heading size="md">{book?.title}</Heading>
            <Text fontSize="sm" color="fg.muted">{copy.code}</Text>
            <Flex mt={4} gap={3} wrap="wrap">
              <CopyStatusBadge state={copy.state} />
              <Text fontSize="sm">Condition: {copy.condition}</Text>
            </Flex>
            <Text mt={4} mb={2} fontWeight="bold">Next condition</Text>
            <Box as="select" w="full" h="40px" px={3} borderWidth="1px" borderRadius="md" bg="bg.panel" mb={4}>
              <option>Good</option><option>New</option><option>Fair</option><option>Damaged</option>
            </Box>
            <Button colorPalette="teal" onClick={() => setChecked(true)}>Confirm at hub</Button>
            {checked && <Text mt={3} color="green.600" fontWeight="bold">Copy checked in successfully.</Text>}
          </Box>
        )}
      </SimpleGrid>
    </>
  );
}
