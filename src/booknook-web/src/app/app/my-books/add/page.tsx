"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, Flex, Heading, Input, Text } from "@chakra-ui/react";
import { PageHeader } from "@/components/shared";

export default function AddBookPage() {
  const router = useRouter();
  const [isbn, setIsbn] = useState("");
  const [found, setFound] = useState(false);

  const lookup = () => setFound(isbn.length >= 10);
  const createCopy = () => router.push("/app/my-books/copy-1");

  return (
    <>
      <PageHeader title="Add a book" description="Add a physical copy by ISBN or enter details manually." />
      <Box maxW="2xl" borderWidth="1px" borderRadius="xl" p={{ base: 5, md: 7 }} bg="bg.panel">
        <Heading size="sm">ISBN lookup</Heading>
        <Flex gap={3} mt={3}>
          <Input value={isbn} onChange={(event) => setIsbn(event.target.value)} placeholder="9780307887436" />
          <Button onClick={lookup} colorPalette="teal">Look up</Button>
        </Flex>
        {isbn && !found && <Text mt={2} fontSize="sm" color="red.600">No mock title found. Enter the details manually below.</Text>}
        <Box mt={6}>
          <Text mb={2} fontWeight="bold">Title</Text><Input defaultValue={found ? "The Martian" : ""} mb={4} />
          <Text mb={2} fontWeight="bold">Authors</Text><Input defaultValue={found ? "Andy Weir" : ""} mb={4} />
          <Text mb={2} fontWeight="bold">Condition</Text>
          <Box as="select" w="full" h="40px" px={3} borderWidth="1px" borderRadius="md" bg="bg.panel" mb={4}>
            <option>New</option><option>Good</option><option>Fair</option><option>Damaged</option>
          </Box>
          <Text mb={2} fontWeight="bold">Lending notes</Text><Input mb={4} placeholder="Optional notes for other members" />
          <Box h="100px" borderWidth="1px" borderRadius="md" borderStyle="dashed" display="flex" alignItems="center" justifyContent="center" mb={5}>
            <Text fontSize="sm" color="fg.muted">Condition photo placeholder</Text>
          </Box>
          <Flex gap={3}>
            <Button colorPalette="teal" onClick={createCopy}>Create copy</Button>
            <Button variant="outline" onClick={() => setIsbn("")}>Clear</Button>
          </Flex>
        </Box>
      </Box>
    </>
  );
}
