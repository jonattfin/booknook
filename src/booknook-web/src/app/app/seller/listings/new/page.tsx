"use client";

import { useState } from "react";
import { Box, Button, Heading, Input, NativeSelect, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function NewListingPage() {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("12.99");
  const [saved, setSaved] = useState(false);

  return (
    <>
      <PageHeader title="Create a listing" description="Add one physical copy with accurate condition and shipping details." />
      <Box maxW="2xl" p={{ base: 5, md: 7 }} borderRadius="20px" border="1px solid var(--line)" bg="var(--panel)">
        <Heading size="sm" mb={5}>Book details</Heading>
        <Text mb={2} fontWeight="700">ISBN or title</Text><Input value={title} onChange={(event) => setTitle(event.target.value)} mb={4} placeholder="9780307887436" />
        <Text mb={2} fontWeight="700">Condition</Text>
        <NativeSelect.Root mb={4}>
          <NativeSelect.Field h="40px" borderRadius="md">
            <option>Good</option>
            <option>Very Good</option>
            <option>Like New</option>
            <option>Acceptable</option>
            <option>Poor</option>
          </NativeSelect.Field>
        </NativeSelect.Root>
        <Text mb={2} fontWeight="700">Price (RON)</Text><Input value={price} onChange={(event) => setPrice(event.target.value)} mb={4} />
        {saved && <Text mb={4} color="green.600" fontWeight="bold">Listing saved as draft.</Text>}
        <Button variant="outline" aria-label="Save listing draft" onClick={() => { mockRepository.createListing({ isbn: "9780307887436", title: title || "Untitled used book", format: "Paperback", condition: "Good", description: "Used copy", priceMinor: Math.round(Number(price) * 100), shippingMinor: 499 }); setSaved(true); }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 3h12l2 2v16H5V3z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M8 3v6h8V3M8 21v-7h8v7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
          Save draft
        </Button>
      </Box>
    </>
  );
}
