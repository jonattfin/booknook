"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { Listing, Member, BookTitle } from "@/types";
import { PageHeader } from "@/components/shared";
import { PublicHeader } from "@/components/public-header";
import { usePreferences } from "@/components/preferences-context";

export default function CommunityPage() {
  const { locale } = usePreferences();
  const copy = {
    en: { title: "The BookNook community", description: "Meet readers and explore the books they have to offer.", follow: "Follow", following: "Following", favorites: "Favorite books", previous: "Previous", next: "Next" },
    es: { title: "La comunidad BookNook", description: "Conoce lectores y explora los libros que ofrecen.", follow: "Seguir", following: "Siguiendo", favorites: "Libros favoritos", previous: "Anterior", next: "Siguiente" },
    fr: { title: "La communauté BookNook", description: "Rencontrez les lecteurs et découvrez leurs livres.", follow: "Suivre", following: "Suivi", favorites: "Livres favoris", previous: "Précédent", next: "Suivant" },
    ro: { title: "Comunitatea BookNook", description: "Cunoaște cititorii și explorează cărțile lor.", follow: "Urmărește", following: "Urmărești", favorites: "Cărți favorite", previous: "Anterior", next: "Următor" },
  }[locale];
  const [after, setAfter] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [followed, setFollowed] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState<{ items: Member[]; totalCount: number; limit: number; offset: number; hasNextPage: boolean; endCursor?: string }>({ items: [], totalCount: 0, limit: 20, offset: 0, hasNextPage: false });
  const [memberLibraryCounts, setMemberLibraryCounts] = useState<Record<string, number>>({});
  const [favoriteListings, setFavoriteListings] = useState<Listing[]>([]);
  const [titles, setTitles] = useState<Record<string, BookTitle>>({});
  const limit = 20;
  useEffect(() => {
    graphqlRepository.getMembers({ limit, after }).then(setPage).catch(() => undefined);
  }, [after]);
  useEffect(() => {
    graphqlRepository.searchListings({ limit: 100 }).then((results) => setFavoriteListings(results.items.slice(0, 3)));
  }, []);
  useEffect(() => {
    page.items.forEach((member) => {
      graphqlRepository.getMemberLibrary(member.id).then((library) => {
        setMemberLibraryCounts((current) => ({ ...current, [member.id]: library.listings.length }));
      });
    });
  }, [page.items]);
  useEffect(() => {
    favoriteListings.forEach((listing) => {
      graphqlRepository.getBookTitle(listing.titleId).then((title) => {
        if (title) setTitles((current) => ({ ...current, [listing.titleId]: title }));
      });
    });
  }, [favoriteListings]);
  const pageCount = Math.ceil(page.totalCount / limit);

  return (
    <>
      <PublicHeader />
      <PageHeader title={copy.title} description={copy.description} />
      <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
        {page.items.map((member) => {
          const libraryCount = memberLibraryCounts[member.id] ?? 0;
          return (
            <Box key={member.id} className="book-card" p={5} borderRadius="20px" bg="var(--panel)" border="1px solid var(--line)">
                <Flex align="center" gap={4}>
                  <Avatar.Root size="xl"><Avatar.Image src={member.avatarUrl} /><Avatar.Fallback>{member.name.slice(0, 2)}</Avatar.Fallback></Avatar.Root>
                  <Link href={`/community/${member.id}`} style={{ flex: 1, textDecoration: "none", color: "inherit" }}>
                    <Heading size="sm">{member.name}</Heading>
                    <Text fontSize="sm" color="var(--muted)">{member.location}</Text>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    h="32px"
                    px={3}
                    fontSize="xs"
                    aria-label={followed[member.id] ? `Unfollow ${member.name}` : `Follow ${member.name}`}
                    onClick={() => {
                      const next = !followed[member.id];
                      const operation = next ? graphqlRepository.followMember(member.id) : graphqlRepository.unfollowMember(member.id);
                      operation
                        .then(() => setFollowed((current) => ({ ...current, [member.id]: next })))
                        .catch(() => undefined);
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      {followed[member.id] ? (
                        <path d="M5 12l4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      ) : (
                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      )}
                    </svg>
                    {followed[member.id] ? copy.following : copy.follow}
                  </Button>
                  <Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="sm" fontWeight="800">{libraryCount} books</Text>
                </Flex>
                <Text mt={4} color="var(--muted)" lineHeight="1.6">{member.bio}</Text>
                <Box mt={4}>
                  <Text mb={2} fontSize="xs" color="var(--muted)" textTransform="uppercase" letterSpacing="0.08em" fontWeight="800">{copy.favorites}</Text>
                  <Flex gap={2}>
                    {favoriteListings.map((listing) => {
                      const title = titles[listing.titleId];
                      return (
                        <Link key={listing.id} href={`/listings/${listing.id}`}>
                          <Box
                            className="book-cover"
                            w="72px"
                            h="108px"
                            borderRadius="10px"
                            backgroundImage={`url(${title?.coverImage})`}
                            backgroundSize="cover"
                            backgroundPosition="center"
                            boxShadow="0 6px 16px var(--shadow)"
                          />
                        </Link>
                      );
                    })}
                  </Flex>
                </Box>
            </Box>
          );
        })}
      </SimpleGrid>
      <Flex mt={8} justify="space-between" align="center">
        <Button variant="outline" aria-label="Previous page" disabled={currentPage === 1} onClick={() => { setAfter(undefined); setCurrentPage(1); }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {copy.previous}
        </Button>
        <Text color="var(--muted)" fontSize="sm">Page {currentPage} of {pageCount || 1}</Text>
        <Button variant="outline" aria-label="Next page" disabled={!page.hasNextPage} onClick={() => { if (page.endCursor) { setAfter(page.endCursor); setCurrentPage((value) => value + 1); } }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {copy.next}
        </Button>
      </Flex>
    </>
  );
}
