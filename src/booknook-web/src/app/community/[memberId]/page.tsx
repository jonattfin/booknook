"use client";

import Link from "next/link";
import { Suspense, use, useEffect, useState } from "react";
import { Avatar, Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { BookTitle, Library, Member } from "@/types";
import { PageHeader } from "@/components/shared";
import { PublicHeader } from "@/components/public-header";

function MemberBookshelfContent({ params }: { params: Promise<{ memberId: string }> }) {
  const { memberId } = use(params);
  const [offset, setOffset] = useState(0);
  const [following, setFollowing] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [library, setLibrary] = useState<Library | null>(null);
  const [titles, setTitles] = useState<Record<string, BookTitle>>({});
  const limit = 12;
  useEffect(() => {
    graphqlRepository.getMember(memberId).then(setMember);
  }, [memberId]);
  useEffect(() => {
    graphqlRepository.getMemberLibrary(memberId).then((value) => {
      setLibrary(value);
      value.listings.forEach((listing) => {
        graphqlRepository.getBookTitle(listing.titleId).then((title) => {
          if (title) setTitles((current) => ({ ...current, [listing.titleId]: title }));
        }).catch(() => undefined);
      });
    });
  }, [memberId, offset]);
  if (!member) return null;
  const listings = library?.listings ?? [];
  const pageItems = listings.slice(offset, offset + limit);
  const pageCount = Math.ceil(listings.length / limit);

  return (
    <>
      <PublicHeader />
      <Flex py={4}>
        <Button asChild variant="outline" size="sm" aria-label="Back to community"><Link href="/community">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Community
          Previous
        </Link></Button>
      </Flex>
      <Flex mb={7} align="center" gap={5}>
        <Avatar.Root size="2xl"><Avatar.Image src={member.avatarUrl} /><Avatar.Fallback>{member.name.slice(0, 2)}</Avatar.Fallback></Avatar.Root>
        <Box>
          <Heading size="xl">{member.storefrontName}</Heading>
          <Text mt={1} color="var(--muted)">{member.name} · {member.location} · ★ {member.rating}</Text>
          <Text mt={3} maxW="620px" color="var(--muted)">{member.bio}</Text>
        </Box>
        <Button
          variant="outline"
          size="sm"
          h="32px"
          px={3}
          fontSize="xs"
          ml="auto"
          aria-label={following ? `Unfollow ${member.name}` : `Follow ${member.name}`}
          onClick={() => {
            const operation = following
              ? graphqlRepository.unfollowMember(memberId)
              : graphqlRepository.followMember(memberId);
            operation.then(() => setFollowing((current) => !current)).catch(() => undefined);
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {following ? (
              <path d="M5 12l4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
          {following ? "Following" : "Follow"}
        </Button>
      </Flex>
      <PageHeader title="Their library" description={`${listings.length} marketplace copies in this member's library.`} />
      <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} gap={4}>
        {pageItems.map((listing) => (
          <Link key={listing.id} href={`/listings/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
          <Box className="book-card" p={4} borderRadius="18px" bg="var(--panel)" border="1px solid var(--line)" h="100%">
            {titles[listing.titleId] ? (
              <Box className="book-cover" h="220px" borderRadius="12px" backgroundImage={`url(${titles[listing.titleId].coverImage})`} backgroundSize="cover" backgroundPosition="center" />
            ) : (
              <Box h="220px" borderRadius="12px" bg="var(--panel-raised)" />
            )}
            <Heading size="sm" mt={4}>{titles[listing.titleId]?.title ?? "Loading title..."}</Heading>
            <Text mt={3} fontWeight="800">{listing.status === "Active" ? `${(listing.priceMinor / 100).toFixed(2)} lei` : listing.status} <Text as="span" fontWeight="normal" color="var(--muted)">· {listing.condition}</Text></Text>
          </Box>
          </Link>
        ))}
      </SimpleGrid>
      <Flex mt={8} justify="space-between" align="center">
        <Button variant="outline" aria-label="Previous page" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - limit))}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Button>
        <Text color="var(--muted)" fontSize="sm">Page {Math.floor(offset / limit) + 1} of {pageCount || 1}</Text>
        <Button variant="outline" aria-label="Next page" disabled={offset + limit >= listings.length} onClick={() => setOffset(offset + limit)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Next
        </Button>
      </Flex>
    </>
  );
}

export default function MemberBookshelfPage({ params }: { params: Promise<{ memberId: string }> }) {
  return (
    <Suspense fallback={<Box minH="420px" />}>
      <MemberBookshelfContent params={params} />
    </Suspense>
  );
}
