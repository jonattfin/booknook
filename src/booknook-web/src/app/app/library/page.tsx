"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, Button, Heading, Input, SimpleGrid, Text, Textarea } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { BookTitle, Listing } from "@/types";
import { PageHeader } from "@/components/shared";

export default function LibraryPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [titles, setTitles] = useState<Record<string, BookTitle>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [isbn, setIsbn] = useState("");
  const [price, setPrice] = useState("12.99");
  const [condition, setCondition] = useState<"LikeNew" | "VeryGood" | "Good" | "Acceptable" | "Poor">("Good");
  const [description, setDescription] = useState("");
  const [imageUrls, setImageUrls] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    graphqlRepository.getMyListings().then((items) => {
      setListings(items);
      items.forEach((listing) => {
        graphqlRepository.getBookTitle(listing.titleId).then((bookTitle) => {
          if (bookTitle) setTitles((current) => ({ ...current, [listing.titleId]: bookTitle }));
        }).catch(() => undefined);
      });
    }).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Unable to load your library."));
  }, []);

  function startEdit(listing: Listing) {
    setEditId(listing.id);
    setPrice((listing.priceMinor / 100).toFixed(2));
    setCondition(listing.condition);
    setDescription(listing.description);
    setImageUrls(listing.imageUrls.join(", "));
  }

  function saveEdit(listingId: string) {
    graphqlRepository.updateListing({
      listingId,
      condition,
      description,
      priceMinor: Math.round(Number(price) * 100),
      imageUrls: imageUrls.split(",").map((url) => url.trim()).filter(Boolean),
    }).then((updated) => {
      setListings((current) => current.map((listing) => listing.id === listingId ? updated : listing));
      setEditId(null);
    }).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Unable to edit the copy."));
  }

  return (
    <>
      <PageHeader title="My library" description="Your marketplace copies, all in one shelf." action={
        <Button variant="outline" onClick={() => setShowAdd((current) => !current)}>{showAdd ? "Close" : "Add copy"}</Button>
      } />
      {saved && <Text mb={4} color="green.600" fontWeight="bold">Book copy saved.</Text>}
      {error && <Text mb={4} color="red.500">{error}</Text>}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={4} mb={7}>
        {listings.map((listing) => {
          const bookTitle = titles[listing.titleId];
          const photo = listing.imageUrls[0] ?? bookTitle?.coverImage;
          return (
            <Box key={listing.id} p={5} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)" h="100%">
              {editId === listing.id ? (
                <>
                  <Heading size="sm" mb={4}>Edit {bookTitle?.title}</Heading>
                  <Text mb={2} fontWeight="700">Condition</Text>
                  <select value={condition} onChange={(event) => setCondition(event.target.value as typeof condition)} style={{ width: "100%", height: "40px", borderRadius: "6px", border: "1px solid var(--line)", background: "var(--panel)", color: "var(--foreground)", padding: "0 10px", marginBottom: "16px" }}>
                    <option>LikeNew</option><option>VeryGood</option><option>Good</option><option>Acceptable</option><option>Poor</option>
                  </select>
                  <Text mb={2} fontWeight="700">Price (RON)</Text><Input value={price} onChange={(event) => setPrice(event.target.value)} type="number" mb={4} />
                  <Text mb={2} fontWeight="700">Description</Text><Textarea value={description} onChange={(event) => setDescription(event.target.value)} mb={4} />
                  <Text mb={2} fontWeight="700">Picture links</Text><Textarea value={imageUrls} onChange={(event) => setImageUrls(event.target.value)} mb={4} />
                  <SimpleGrid columns={2} gap={2}>
                    <Button size="sm" onClick={() => saveEdit(listing.id)}>Save</Button>
                    <Button size="sm" variant="outline" onClick={() => setEditId(null)}>Cancel</Button>
                  </SimpleGrid>
                </>
              ) : (
                <>
                  {photo && <Box mb={4} h="220px" borderRadius="12px" backgroundImage={`url(${photo})`} backgroundSize="cover" backgroundPosition="center" />}
                  <Link href={`/listings/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                    <Heading size="sm">{bookTitle?.title ?? "Loading title..."}</Heading>
                  </Link>
                  <Text mt={3} fontSize="sm">{listing.format} · {listing.condition}</Text>
                  <Text mt={2} fontWeight="800">{(listing.priceMinor / 100).toFixed(2)} lei</Text>
                  {listing.imageUrls.length > 1 && <Text mt={2} fontSize="xs" color="var(--muted)">+{listing.imageUrls.length - 1} more pictures</Text>}
                  <Button mt={4} size="sm" variant="outline" onClick={() => startEdit(listing)}>Edit</Button>
                </>
              )}
            </Box>
          );
        })}
      </SimpleGrid>
      {showAdd && (
        <Box maxW="3xl" p={{ base: 5, md: 7 }} borderRadius="20px" border="1px solid var(--line)" bg="var(--panel)">
          <Heading size="sm" mb={5}>Add a copy</Heading>
          <Text mb={2} fontWeight="700">Title</Text><Input value={title} onChange={(event) => setTitle(event.target.value)} mb={4} />
          <Text mb={2} fontWeight="700">ISBN</Text><Input value={isbn} onChange={(event) => setIsbn(event.target.value)} mb={4} />
          <Text mb={2} fontWeight="700">Condition</Text>
          <select value={condition} onChange={(event) => setCondition(event.target.value as typeof condition)} style={{ width: "100%", height: "40px", borderRadius: "6px", border: "1px solid var(--line)", background: "var(--panel)", color: "var(--foreground)", padding: "0 10px", marginBottom: "16px" }}>
            <option>LikeNew</option><option>VeryGood</option><option>Good</option><option>Acceptable</option><option>Poor</option>
          </select>
          <Text mb={2} fontWeight="700">Price (RON)</Text><Input value={price} onChange={(event) => setPrice(event.target.value)} type="number" mb={4} />
          <Text mb={2} fontWeight="700">Description</Text><Textarea value={description} onChange={(event) => setDescription(event.target.value)} mb={4} />
          <Text mb={2} fontWeight="700">Picture links (comma separated)</Text><Textarea value={imageUrls} onChange={(event) => setImageUrls(event.target.value)} mb={4} />
          <Button variant="outline" onClick={() => {
            setSaved(false); setError("");
            graphqlRepository.createListing({
              isbn: isbn || "9780000000000",
              title: title || "Untitled used book",
              format: "Paperback",
              condition,
              description: description || "Used copy",
              priceMinor: Math.round(Number(price) * 100),
              shippingMinor: 499,
              imageUrls: imageUrls.split(",").map((url) => url.trim()).filter(Boolean),
            }).then((listing) => {
              setListings((current) => [listing, ...current]);
              setTitle(""); setIsbn(""); setDescription(""); setImageUrls(""); setShowAdd(false); setSaved(true);
            }).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Unable to add the copy."));
          }}>Save copy</Button>
        </Box>
      )}
    </>
  );
}
