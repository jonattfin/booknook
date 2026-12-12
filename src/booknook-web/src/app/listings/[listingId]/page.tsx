"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, use, useEffect, useState } from "react";
import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { BookTitle, Listing, Member } from "@/types";
import { PublicHeader } from "@/components/public-header";
import { useCart } from "@/components/cart-context";

function ListingContent({ params }: { params: Promise<{ listingId: string }> }) {
  const router = useRouter();
  const { add } = useCart();
  const { listingId } = use(params);
  const [listing, setListing] = useState<Listing | null>(null);
  const [title, setTitle] = useState<BookTitle | null>(null);
  const [seller, setSeller] = useState<Member | null>(null);
  const [recommendations, setRecommendations] = useState<Listing[]>([]);
  const [recommendationTitles, setRecommendationTitles] = useState<Record<string, BookTitle>>({});
  const [activeImage, setActiveImage] = useState(0);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    setLoadError("");
    graphqlRepository.getListing(listingId)
      .then((value) => {
        if (!value) {
          setLoadError("Listing not found.");
          return;
        }
        setListing(value);
        graphqlRepository.getBookTitle(value.titleId).then(setTitle).catch(() => setTitle(null));
        graphqlRepository.getMember(value.sellerId).then(setSeller).catch(() => setSeller(null));
      })
      .catch((caught: unknown) => setLoadError(caught instanceof Error ? caught.message : "Unable to load this listing."));
  }, [listingId]);
  useEffect(() => {
    graphqlRepository.searchListings({ limit: 100 }).then((page) => {
      const items = page.items.filter((item) => item.id !== listingId).slice(0, 8);
      setRecommendations(items);
      items.forEach((item) => {
        graphqlRepository.getBookTitle(item.titleId).then((itemTitle) => {
          if (itemTitle) setRecommendationTitles((current) => ({ ...current, [item.titleId]: itemTitle }));
        });
      });
    }).catch(() => setRecommendations([]));
  }, [listingId]);
  if (loadError) {
    return (
      <>
        <PublicHeader />
        <Box py={12} maxW="lg">
          <Heading size="lg">Unable to load this listing</Heading>
          <Text mt={3} color="var(--muted)">{loadError}</Text>
          <Button asChild mt={5} variant="outline"><Link href="/search">Back to search</Link></Button>
        </Box>
      </>
    );
  }
  if (!listing) return null;
  const photos = listing.imageUrls.length > 0
    ? listing.imageUrls
    : title
      ? [title.coverImage]
      : [];
  return (
    <>
      <PublicHeader />
      <Flex py={4}>
        <Button asChild variant="outline" size="sm" aria-label="Back to books"><Link href="/search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Back
        </Link></Button>
      </Flex>
    <SimpleGrid columns={{ base: 1, md: 2 }} gap={8} pb={8}>
      <Flex direction="column" gap={3}>
        <Box h={{ base: "380px", md: "520px" }} borderRadius="24px" bg={title?.coverColor ?? "#31566f"} p={6} color="white" position="relative" overflow="hidden">
          <Box className="book-cover" h="100%" borderRadius="16px" backgroundImage={`url(${photos[activeImage]})`} backgroundSize="cover" backgroundPosition="center" />
          {photos.length > 1 && (
            <>
              <Button
                aria-label="Previous photo"
                onClick={() => setActiveImage((activeImage - 1 + photos.length) % photos.length)}
                variant="outline"
                position="absolute"
                left={9}
                top="50%"
                transform="translateY(-50%)"
                size="sm"
                borderRadius="full"
                bg="rgba(255,253,247,.92)"
                color="#276749"
                minW="44px"
                w="44px"
                p={0}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Button>
              <Button
                aria-label="Next photo"
                onClick={() => setActiveImage((activeImage + 1) % photos.length)}
                variant="outline"
                position="absolute"
                right={9}
                top="50%"
                transform="translateY(-50%)"
                size="sm"
                borderRadius="full"
                bg="rgba(255,253,247,.92)"
                color="#276749"
                minW="44px"
                w="44px"
                p={0}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Button>
            </>
          )}
          <Text position="absolute" right={4} bottom={4} px={3} py={1} borderRadius="full" bg="rgba(24,58,58,.82)" color="white" fontSize="xs" fontWeight="800">
            {activeImage + 1} / {photos.length}
          </Text>
        </Box>
        <Flex gap={3}>
          {photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              aria-label={`View photo ${index + 1}`}
              aria-pressed={activeImage === index}
              onClick={() => setActiveImage(index)}
              style={{
                width: "84px",
                height: "84px",
                borderRadius: "12px",
                border: activeImage === index ? "2px solid #285d5a" : "1px solid var(--line)",
                backgroundImage: `url(${photo})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                cursor: "pointer",
                boxShadow: activeImage === index ? "0 8px 18px rgba(40,93,90,.16)" : "none",
              }}
            />
          ))}
        </Flex>
      </Flex>
      <Box>
        <Heading size="xl">{title?.title}</Heading>
        <Text mt={2} color="var(--muted)">ISBN {title?.isbn}</Text>
        <Text mt={5} color="var(--muted)" lineHeight="1.7">{title?.summary}</Text>
        <Flex mt={5} gap={2}><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="sm">{listing.condition}</Text><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="sm">{listing.format}</Text></Flex>
        <Heading size="lg" mt={6}>{(listing.priceMinor / 100).toFixed(2)} lei</Heading>
        <Text mt={6}>{listing.description}</Text>
        {seller && (
          <Flex mt={5} align="center" justify="space-between" p={4} borderRadius="16px" bg="var(--panel-raised)">
            <Box>
              <Text fontSize="xs" color="var(--muted)" textTransform="uppercase" letterSpacing="0.08em">Offered by</Text>
              <Text mt={1} fontWeight="800">{seller.storefrontName}</Text>
              <Text fontSize="sm" color="var(--muted)">★ {seller.rating} · {seller.location}</Text>
            </Box>
            <Button variant="outline" size="sm" onClick={() => router.push(`/community/${seller.id}`)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5h4v14H4V5zm6 0h4v14h-4V5zm6 0h4v14h-4V5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
              View bookshelf
            </Button>
          </Flex>
        )}
        {listing.defects.length > 0 && <Box mt={5}><Text fontWeight="800">Seller-noted defects</Text>{listing.defects.map((defect) => <Text key={defect} color="var(--muted)">• {defect}</Text>)}</Box>}
        <Flex mt={8} gap={3}>
          {listing.status === "Active" ? (
              <Button variant="outline" size="sm" h="36px" px={3} fontSize="xs" aria-label="Add to cart" onClick={() => add(listing.id)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="20" r="1" fill="currentColor" /><circle cx="18" cy="20" r="1" fill="currentColor" /><path d="M3 4h2l2.4 10.2A2 2 0 009.35 16H18a2 2 0 001.92-1.45L21 9H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Add to cart
              </Button>
          ) : (
            <Button disabled variant="outline">
              {listing.status === "Sold" ? "Sold" : "Reserved"}
            </Button>
          )}
        </Flex>
      </Box>
    </SimpleGrid>
    <Box pb={10}>
      <Heading size="lg" mb={5}>You might also like</Heading>
      <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap={4}>
        {recommendations.map((recommendation) => {
          const recommendationTitle = recommendationTitles[recommendation.titleId];
          return (
            <Link key={recommendation.id} href={`/listings/${recommendation.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <Flex className="book-card" p={4} borderRadius="18px" bg="var(--panel)" border="1px solid var(--line)" gap={4} h="100%">
                <Box className="book-cover" w="88px" h="132px" flexShrink={0} borderRadius="10px" backgroundImage={`url(${recommendationTitle?.coverImage})`} backgroundSize="cover" backgroundPosition="center" />
                <Box minW="0">
                  <Heading size="sm" lineClamp={2}>{recommendationTitle?.title}</Heading>
                  <Text mt={2} fontSize="sm" color="var(--muted)" lineClamp={2}>{recommendationTitle?.summary}</Text>
                  <Text mt={3} fontWeight="800">{(recommendation.priceMinor / 100).toFixed(2)} lei</Text>
                  <Text fontSize="xs" color="var(--muted)">{recommendation.condition}</Text>
                </Box>
              </Flex>
            </Link>
          );
        })}
      </SimpleGrid>
    </Box>
    </>
  );
}

export default function ListingPage({ params }: { params: Promise<{ listingId: string }> }) {
  return (
    <Suspense fallback={<Box minH="520px" />}>
      <ListingContent params={params} />
    </Suspense>
  );
}
