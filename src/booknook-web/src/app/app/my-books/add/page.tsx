"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, Flex, Heading, Input, Text } from "@chakra-ui/react";
import { PageHeader } from "@/components/shared";
import { mockRepository } from "@/providers/mock-repository";

export default function AddBookPage() {
  const router = useRouter();
  const [isbn, setIsbn] = useState("");
  const [found, setFound] = useState(false);
  const [cityId, setCityId] = useState("city-1");
  const [libraryId, setLibraryId] = useState("library-1");
  const [condition, setCondition] = useState<"New" | "Good" | "Fair" | "Damaged">("Good");
  const cities = mockRepository.getCities();
  const libraries = mockRepository.getLibraries(cityId);

  const lookup = () => setFound(isbn.length >= 10);
  const createCopy = () => {
    const copy = mockRepository.addBookCopy({
      isbn,
      title: found ? "The Martian" : undefined,
      condition,
      lendingAvailable: true,
      cityId,
      libraryId,
    });
    router.push(`/app/my-books/${copy.id}`);
  };

  return (
    <>
      <PageHeader title="Add a book" description="Add a physical copy by ISBN or enter details manually." />
      <Box maxW="2xl" borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={{ base: 5, md: 7 }} bg="var(--panel)" color="var(--foreground)">
        <Heading size="sm">ISBN lookup</Heading>
        <Flex gap={3} mt={3}>
          <Input value={isbn} onChange={(event) => setIsbn(event.target.value)} placeholder="9780307887436" />
          <Button onClick={lookup} colorPalette="teal">Look up</Button>
        </Flex>
        {isbn && !found && <Text mt={2} fontSize="sm" color="red.600">No mock title found. Enter the details manually below.</Text>}
        <Box mt={6}>
          <Text mb={2} fontWeight="bold">City</Text>
          <select style={{ width: "100%", height: "44px", padding: "0 12px", border: "1px solid var(--line)", borderRadius: "8px", background: "var(--panel)", color: "var(--foreground)", marginBottom: "16px" }}
            value={cityId} onChange={(event) => {
              const nextCityId = event.target.value;
              setCityId(nextCityId);
              const firstLibrary = mockRepository.getLibraries(nextCityId)[0];
              setLibraryId(firstLibrary?.id ?? "");
            }}>
            {cities.map((city) => <option key={city.id} value={city.id}>{city.name}, {city.region}</option>)}
          </select>
          <Text mb={2} fontWeight="bold">Library</Text>
          <select style={{ width: "100%", height: "44px", padding: "0 12px", border: "1px solid var(--line)", borderRadius: "8px", background: "var(--panel)", color: "var(--foreground)", marginBottom: "16px" }}
            value={libraryId} onChange={(event) => setLibraryId(event.target.value)}>
            {libraries.map((library) => <option key={library.id} value={library.id}>{library.name}</option>)}
          </select>
          <Text mb={2} fontWeight="bold">Title</Text><Input defaultValue={found ? "The Martian" : ""} mb={4} />
          <Text mb={2} fontWeight="bold">Authors</Text><Input defaultValue={found ? "Andy Weir" : ""} mb={4} />
          <Text mb={2} fontWeight="bold">Condition</Text>
          <select style={{ width: "100%", height: "44px", padding: "0 12px", border: "1px solid var(--line)", borderRadius: "8px", background: "var(--panel)", color: "var(--foreground)", marginBottom: "16px" }}
            value={condition} onChange={(event) => setCondition(event.target.value as "New" | "Good" | "Fair" | "Damaged")}>
            <option>New</option><option>Good</option><option>Fair</option><option>Damaged</option>
          </select>
          <Text mb={2} fontWeight="bold">Lending notes</Text><Input mb={4} placeholder="Optional notes for other members" />
          <Box h="100px" borderWidth="1px" borderColor="var(--line)" borderRadius="md" borderStyle="dashed" display="flex" alignItems="center" justifyContent="center" mb={5}>
            <Text fontSize="sm" color="var(--muted)">Condition photo placeholder</Text>
          </Box>
          <Flex gap={3}>
            <Button colorPalette="teal" onClick={createCopy}>Create copy</Button>
            <Button variant="outline" onClick={() => { setIsbn(""); setFound(false); setCityId("city-1"); setLibraryId("library-1"); }}>Clear</Button>
          </Flex>
        </Box>
      </Box>
    </>
  );
}
