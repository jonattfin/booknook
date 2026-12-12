"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Box, Button, Flex, Input, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";

export default function DiscoverPage() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("All");
  const [cityId, setCityId] = useState(() => searchParams.get("cityId") ?? "");
  const [libraryId, setLibraryId] = useState(() => searchParams.get("libraryId") ?? "");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const cities = mockRepository.getCities();
  const libraries = mockRepository.getLibraries(cityId || undefined);
  const results = mockRepository.searchBooks({
    query,
    language,
    cityId: cityId || undefined,
    libraryId: libraryId || undefined,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  return (
    <>
      <Flex justify="space-between" align="start" mb="22px" direction={{ base: "column", md: "row" }} gap={4}>
        <Box>
          <Text mb="7px" fontSize="11px" letterSpacing="0.08em" color="var(--muted)" fontWeight="650" textTransform="uppercase">
            {cities.find((city) => city.id === cityId)?.name ?? "All cities"}
          </Text>
          <Text fontSize={{ base: "30px", md: "42px" }} lineHeight="1.05" letterSpacing="-0.055em" fontWeight="650" color="var(--foreground)">Neighborhood catalog</Text>
          <Text mt="8px" fontSize="14px" color="var(--muted)">Browse shared books available around you.</Text>
        </Box>
        <Button asChild h="38px" px="14px" borderRadius="999px" border="1px solid var(--line)" variant="outline" color="var(--foreground)" fontSize="12px">
          <Link href="/app/my-books/add">+ Add a book</Link>
        </Button>
      </Flex>

      <Box mb="18px" border="1px solid var(--line)" borderRadius="4px" overflow="hidden" bg="var(--panel)">
        <Box px="18px" py="14px" borderBottom="1px solid var(--line)" display="flex" alignItems="center" justifyContent="space-between">
          <Text fontSize="14px" fontWeight="700">Featured neighborhood activity</Text>
          <Text fontSize="11px" color="var(--muted)">Updated today</Text>
        </Box>
        <Box display={{ base: "block", lg: "grid" }} gridTemplateColumns="minmax(0, 1.65fr) 340px" minH="320px">
          <Box p={{ base: 5, md: "28px" }} borderRight={{ base: "none", lg: "1px solid var(--line)" }} position="relative" overflow="hidden">
            <Text fontSize="11px" letterSpacing="0.08em" color="#b53d57" fontWeight="700" textTransform="uppercase">Available near you</Text>
            <Flex mt="54px" align="end" justify="space-between" gap={6}>
              <Box>
                <Text fontSize={{ base: "28px", md: "38px" }} lineHeight="1" letterSpacing="-0.05em" fontWeight="650">The Martian</Text>
                <Text mt="10px" color="var(--muted)" fontSize="14px">Andy Weir · English · 2014</Text>
                <Button asChild mt="22px" h="40px" px="18px" borderRadius="999px" bg="var(--inverse)" color="var(--inverse-foreground)" fontSize="12px">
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
              <Flex key={label} px="22px" py="24px" justify="space-between" align="center" borderBottom="1px solid var(--line)">
                <Text fontSize="12px" color="var(--muted)">{label}</Text>
                <Text fontSize="24px" lineHeight="1" letterSpacing="-0.04em" fontWeight="650">{value}</Text>
              </Flex>
            ))}
          </Box>
        </Box>
      </Box>

      <Box border="1px solid var(--line)" borderRadius="4px" mb="14px" bg="var(--panel)">
        <Flex px="16px" py="12px" align="center" justify="space-between" borderBottom="1px solid var(--line)">
          <Text fontSize="14px" fontWeight="700">Available titles</Text>
          <Text fontSize="11px" color="var(--muted)">{results.totalCount} results</Text>
        </Flex>
        <Flex gap="12px" px="16px" py="14px" direction={{ base: "column", md: "row" }} borderBottom="1px solid #e6e7e9">
          <Input placeholder="Search title, author, or ISBN" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} h="40px" borderRadius="4px" border="1px solid var(--line)" bg="var(--panel)" color="var(--foreground)" />
          <select style={{ minWidth: "180px", height: "40px", padding: "0 10px", border: "1px solid var(--line)", borderRadius: "4px", background: "var(--panel)", color: "var(--foreground)" }} value={language} onChange={(event) => { setLanguage(event.target.value); setPage(1); }}>
          <option>All</option>
          <option>English</option>
          <option>Spanish</option>
          <option>French</option>
          </select>
          <select style={{ minWidth: "180px", height: "40px", padding: "0 10px", border: "1px solid var(--line)", borderRadius: "4px", background: "var(--panel)", color: "var(--foreground)" }} value={cityId} onChange={(event) => { setCityId(event.target.value); setLibraryId(""); setPage(1); }}>
            <option value="">All cities</option>
            {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
          </select>
          <select style={{ minWidth: "180px", height: "40px", padding: "0 10px", border: "1px solid var(--line)", borderRadius: "4px", background: "var(--panel)", color: "var(--foreground)" }} value={libraryId} onChange={(event) => { setLibraryId(event.target.value); setPage(1); }}>
            <option value="">All libraries</option>
            {libraries.map((library) => <option key={library.id} value={library.id}>{library.name}</option>)}
          </select>
        </Flex>
      </Box>
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="12px">
        {results.items.map((book) => (
          <Box key={book.id} border="1px solid var(--line)" borderRadius="4px" overflow="hidden" bg="var(--panel)" transition="all 160ms ease" _hover={{ borderColor: "var(--muted)", boxShadow: "0 8px 24px var(--shadow)" }}>
            <Box h="145px" p="18px" color="white" position="relative" overflow="hidden" bg={`linear-gradient(135deg, ${book.coverColor}, #4d555a)`}>
              <Box position="absolute" right="-28px" bottom="-45px" w="100px" h="100px" borderRadius="50%" border="1px solid rgba(255,255,255,0.20)" />
              <Text fontSize="9px" textTransform="uppercase" letterSpacing="0.10em" opacity={0.75}>{book.authors.join(", ")}</Text>
              <Text mt="10px" fontWeight="650" fontSize="18px" lineHeight="1.1" maxW="220px" lineClamp={2}>{book.title}</Text>
            </Box>
            <Box p="16px">
              <Text fontSize="10px" textTransform="uppercase" letterSpacing="0.08em" color={book.availableCopies ? "#16837a" : "#b53d57"} fontWeight="700">
                {book.availableCopies ? `${book.availableCopies} available` : `${book.queueLength} in queue`}
              </Text>
              <Text mt="8px" fontSize="11px" color="var(--muted)">{book.language} · {book.publicationYear}</Text>
              <Button asChild mt="14px" w="full" h="36px" borderRadius="4px" size="sm" variant="outline" borderColor="var(--line)" color="var(--foreground)" _hover={{ bg: "var(--panel-raised)" }}>
                <Link href={`/app/discover/${book.id}`}>View title</Link>
              </Button>
            </Box>
          </Box>
        ))}
      </SimpleGrid>
      {results.items.length === 0 && <Box mt={6} p={8} textAlign="center" borderWidth="1px" borderColor="var(--line)" borderRadius="xl" bg="var(--panel)" color="var(--foreground)"><Text fontWeight="bold">No books found</Text><Text color="var(--muted)">Try a different title, city, library, or language.</Text></Box>}
      {results.totalCount > pageSize && (
        <Flex mt="16px" justify="space-between" align="center">
          <Button size="sm" variant="outline" borderRadius="4px" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
            Previous
          </Button>
          <Text fontSize="12px" color="var(--muted)">Page {results.page} of {Math.ceil(results.totalCount / results.pageSize)}</Text>
          <Button size="sm" variant="outline" borderRadius="4px" disabled={!results.hasNextPage} onClick={() => setPage((current) => current + 1)}>
            Next
          </Button>
        </Flex>
      )}
    </>
  );
}
