"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, Button, Flex, Heading, Input, SimpleGrid, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { ListingSearchPage } from "@/types";
import { PageHeader } from "@/components/shared";
import { PublicHeader } from "@/components/public-header";
import { usePreferences } from "@/components/preferences-context";

export default function SearchPage() {
  const { locale } = usePreferences();
  const copy = {
    en: { title: "Search used books", description: "Compare condition, price, and seller ratings.", placeholder: "Title, author, or ISBN", search: "Search", previous: "Previous", next: "Next" },
    es: { title: "Buscar libros usados", description: "Compara estado, precio y valoraciones.", placeholder: "Título, autor o ISBN", search: "Buscar", previous: "Anterior", next: "Siguiente" },
    fr: { title: "Rechercher des livres", description: "Comparez l'état, le prix et les vendeurs.", placeholder: "Titre, auteur ou ISBN", search: "Rechercher", previous: "Précédent", next: "Suivant" },
    ro: { title: "Caută cărți second-hand", description: "Compară starea, prețul și evaluările vânzătorilor.", placeholder: "Titlu, autor sau ISBN", search: "Caută", previous: "Anterior", next: "Următor" },
  }[locale];
  const [query, setQuery] = useState("");
  const [after, setAfter] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [results, setResults] = useState<ListingSearchPage>({ items: [], totalCount: 0, limit: 8, offset: 0, hasNextPage: false });
  const [titles, setTitles] = useState<Record<string, { coverColor: string; coverImage: string; title: string; summary: string }>>({});
  const limit = 8;
  useEffect(() => {
    graphqlRepository.searchListings({ query, limit, after })
      .then((page) => {
        setResults(page);
        page.items.forEach((listing) => {
          graphqlRepository.getBookTitle(listing.titleId).then((title) => {
            if (title) setTitles((current) => ({ ...current, [listing.titleId]: title }));
          });
        });
      })
      .catch(() => setResults({ items: [], totalCount: 0, limit, offset: 0, hasNextPage: false }));
  }, [query, after]);
  const pageCount = Math.ceil(results.totalCount / limit);

  return (
    <>
      <PublicHeader />
      <PageHeader title={copy.title} description={copy.description} />
      <Flex
        as="form"
        onSubmit={(event) => { event.preventDefault(); setAfter(undefined); setCurrentPage(1); }}
        maxW="760px"
        gap={3}
        mb={8}
      >
        <Input
          value={query}
          onChange={(event) => { setQuery(event.target.value); setAfter(undefined); setCurrentPage(1); }}
          placeholder={copy.placeholder}
          h="48px"
          flex="1"
          minW="0"
          borderRadius="12px"
          bg="var(--panel)"
          borderColor="var(--line)"
        />
        <Button type="submit" variant="outline" aria-label="Search books" h="48px" borderRadius="12px" flexShrink={0}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" /><path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          {copy.search}
        </Button>
      </Flex>
      <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap={4}>
        {results.items.map((listing) => {
          const title = titles[listing.titleId];
          return (
            <Link key={listing.id} href={`/listings/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <Box className="book-card" p={5} borderRadius="20px" bg="var(--panel)" border="1px solid var(--line)" h="100%">
                <Box className="book-cover" h="210px" borderRadius="14px" bg={title?.coverColor ?? "#31566f"} backgroundImage={`url(${title?.coverImage})`} backgroundSize="cover" backgroundPosition="center" />
                <Heading size="sm" mt={4}>{title?.title}</Heading>
                <Text mt={2} fontSize="sm" color="var(--muted)" lineClamp={2}>{title?.summary}</Text>
                <Text fontSize="sm" color="var(--muted)">{listing.condition} · {listing.format}</Text>
                <Text mt={3} fontWeight="800">{(listing.priceMinor / 100).toFixed(2)} lei</Text>
              </Box>
            </Link>
          );
        })}
      </SimpleGrid>
      <Flex mt={8} justify="space-between" align="center">
        <Button variant="outline" aria-label="Previous page" disabled={currentPage === 1} onClick={() => { setAfter(undefined); setCurrentPage(1); }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {copy.previous}
        </Button>
        <Text color="var(--muted)" fontSize="sm">Page {currentPage} of {pageCount || 1}</Text>
        <Button variant="outline" aria-label="Next page" disabled={!results.hasNextPage} onClick={() => { if (results.endCursor) { setAfter(results.endCursor); setCurrentPage((page) => page + 1); } }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {copy.next}
        </Button>
      </Flex>
    </>
  );
}
