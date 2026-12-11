"use client";

import Link from "next/link";
import { useState } from "react";
import { Box, Button, Flex, Input, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";

export default function DiscoverPage() {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("All");
  const results = mockRepository.searchBooks({ query, language });

  return (
    <>
      <Flex justify="space-between" align="start" mb="22px" direction={{ base: "column", md: "row" }} gap={4}>
        <Box>
          <Text mb="7px" fontSize="11px" letterSpacing="0.08em" color="#8a8d94" fontWeight="650" textTransform="uppercase">Oakwood neighborhood</Text>
          <Text fontSize={{ base: "30px", md: "42px" }} lineHeight="1.05" letterSpacing="-0.055em" fontWeight="650" color="#1d1f24">Neighborhood catalog</Text>
          <Text mt="8px" fontSize="14px" color="#777b82">Browse shared books available around you.</Text>
        </Box>
        <Button asChild h="38px" px="14px" borderRadius="999px" border="1px solid #dedfe2" variant="outline" color="#1d1f24" fontSize="12px">
          <Link href="/app/my-books/add">+ Add a book</Link>
        </Button>
      </Flex>

      <Box mb="18px" border="1px solid #e6e7e9" borderRadius="4px" overflow="hidden">
        <Box px="18px" py="14px" borderBottom="1px solid #e6e7e9" display="flex" alignItems="center" justifyContent="space-between">
          <Text fontSize="14px" fontWeight="700">Featured neighborhood activity</Text>
          <Text fontSize="11px" color="#777b82">Updated today</Text>
        </Box>
        <Box display={{ base: "block", lg: "grid" }} gridTemplateColumns="minmax(0, 1.65fr) 340px" minH="320px">
          <Box p={{ base: 5, md: "28px" }} borderRight={{ base: "none", lg: "1px solid #e6e7e9" }} position="relative" overflow="hidden">
            <Text fontSize="11px" letterSpacing="0.08em" color="#b53d57" fontWeight="700" textTransform="uppercase">Available near you</Text>
            <Flex mt="54px" align="end" justify="space-between" gap={6}>
              <Box>
                <Text fontSize={{ base: "28px", md: "38px" }} lineHeight="1" letterSpacing="-0.05em" fontWeight="650">The Martian</Text>
                <Text mt="10px" color="#777b82" fontSize="14px">Andy Weir · English · 2014</Text>
                <Button asChild mt="22px" h="40px" px="18px" borderRadius="999px" bg="#1d1f24" color="white" fontSize="12px">
                  <Link href="/app/discover/title-1">View title</Link>
                </Button>
              </Box>
              <Box w={{ base: "110px", md: "180px" }} h={{ base: "150px", md: "230px" }} flexShrink={0} borderRadius="5px 5px 1px 1px" bg="linear-gradient(135deg, #bd5b50, #7d302e)" boxShadow="18px 18px 0 #f1f2f3" position="relative">
                <Box position="absolute" left="14px" right="14px" top="18px" borderTop="1px solid rgba(255,255,255,0.55)" />
              </Box>
            </Flex>
          </Box>
          <Box>
            {[["132", "Shared books"], ["24", "Active readers"], ["3", "Local lockers"]].map(([value, label]) => (
              <Flex key={label} px="22px" py="24px" justify="space-between" align="center" borderBottom="1px solid #e6e7e9">
                <Text fontSize="12px" color="#777b82">{label}</Text>
                <Text fontSize="24px" lineHeight="1" letterSpacing="-0.04em" fontWeight="650">{value}</Text>
              </Flex>
            ))}
          </Box>
        </Box>
      </Box>

      <Box border="1px solid #e6e7e9" borderRadius="4px" mb="14px">
        <Flex px="16px" py="12px" align="center" justify="space-between" borderBottom="1px solid #e6e7e9">
          <Text fontSize="14px" fontWeight="700">Available titles</Text>
          <Text fontSize="11px" color="#777b82">{results.length} results</Text>
        </Flex>
        <Flex gap="12px" px="16px" py="14px" direction={{ base: "column", md: "row" }} borderBottom="1px solid #e6e7e9">
          <Input placeholder="Search title, author, or ISBN" value={query} onChange={(event) => setQuery(event.target.value)} h="40px" borderRadius="4px" border="1px solid #dedfe2" bg="white" />
          <select style={{ minWidth: "180px", height: "40px", padding: "0 10px", border: "1px solid #dedfe2", borderRadius: "4px", background: "white", color: "#1d1f24" }} value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option>All</option>
          <option>English</option>
          <option>Spanish</option>
          <option>French</option>
          </select>
        </Flex>
      </Box>
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="12px">
        {results.map((book) => (
          <Box key={book.id} border="1px solid #e6e7e9" borderRadius="4px" overflow="hidden" bg="white" transition="all 160ms ease" _hover={{ borderColor: "#cfd0d4", boxShadow: "0 8px 24px rgba(29,31,36,0.06)" }}>
            <Box h="145px" p="18px" color="white" position="relative" overflow="hidden" bg={`linear-gradient(135deg, ${book.coverColor}, #4d555a)`}>
              <Box position="absolute" right="-28px" bottom="-45px" w="100px" h="100px" borderRadius="50%" border="1px solid rgba(255,255,255,0.20)" />
              <Text fontSize="9px" textTransform="uppercase" letterSpacing="0.10em" opacity={0.75}>{book.authors.join(", ")}</Text>
              <Text mt="10px" fontWeight="650" fontSize="18px" lineHeight="1.1" maxW="220px" lineClamp={2}>{book.title}</Text>
            </Box>
            <Box p="16px">
              <Text fontSize="10px" textTransform="uppercase" letterSpacing="0.08em" color={book.availableCopies ? "#16837a" : "#b53d57"} fontWeight="700">
                {book.availableCopies ? `${book.availableCopies} available` : `${book.queueLength} in queue`}
              </Text>
              <Text mt="8px" fontSize="11px" color="#777b82">{book.language} · {book.publicationYear}</Text>
              <Button asChild mt="14px" w="full" h="36px" borderRadius="4px" size="sm" variant="outline" borderColor="#dedfe2" color="#1d1f24" _hover={{ bg: "#f7f8f9" }}>
                <Link href={`/app/discover/${book.id}`}>View title</Link>
              </Button>
            </Box>
          </Box>
        ))}
      </SimpleGrid>
      {results.length === 0 && <Box mt={6} p={8} textAlign="center" borderWidth="1px" borderRadius="xl"><Text fontWeight="bold">No books found</Text><Text color="fg.muted">Try a different title or language.</Text></Box>}
    </>
  );
}
