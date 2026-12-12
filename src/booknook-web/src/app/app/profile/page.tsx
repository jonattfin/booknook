"use client";

import { useEffect, useState } from "react";
import { Box, Button, Heading, Input, SimpleGrid, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { Member } from "@/types";
import { PageHeader } from "@/components/shared";

export default function ProfilePage() {
  const [me, setMe] = useState<Member | null>(null);
  const [saved, setSaved] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [storefrontName, setStorefrontName] = useState("");
  useEffect(() => {
    graphqlRepository.getMe().then((member) => {
      setMe(member);
      setDisplayName(member.name);
      setEmail(member.email);
      setStorefrontName(member.storefrontName);
    });
  }, []);
  if (!me) return null;

  return (
    <>
      <PageHeader title="Profile" description="Buyer and seller preferences and account summary." />
      <SimpleGrid columns={{ base: 2, md: 4 }} gap={3} mb={6}>
        {[["Sales", me.salesCount], ["Purchases", me.purchaseCount], ["Rating", me.rating], ["Status", me.status]].map(([label, value]) => (
          <Box key={String(label)} p={4} borderWidth="1px" borderColor="var(--line)" borderRadius="lg" bg="var(--panel)" color="var(--foreground)"><Text fontSize="sm" color="var(--muted)">{label}</Text><Text fontSize="lg" fontWeight="bold">{value}</Text></Box>
        ))}
      </SimpleGrid>
      <Box maxW="2xl" borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={{ base: 5, md: 7 }} bg="var(--panel)" color="var(--foreground)">
        <Heading size="sm" mb={5}>Member information</Heading>
        <Text mb={2} fontWeight="bold">Display name</Text><Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} mb={4} />
        <Text mb={2} fontWeight="bold">Email</Text><Input value={email} onChange={(event) => setEmail(event.target.value)} mb={4} />
        <Text mb={2} fontWeight="bold">Storefront name</Text><Input value={storefrontName} onChange={(event) => setStorefrontName(event.target.value)} mb={5} />
        {saved && <Text mb={4} color="green.600" fontWeight="bold">Profile saved.</Text>}
        <Button variant="outline" aria-label="Save changes" onClick={() => {
          graphqlRepository.updateProfile({ displayName, email, storefrontName })
            .then((member) => { setMe(member); setSaved(true); })
            .catch(() => undefined);
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 3h12l2 2v16H5V3z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M8 3v6h8V3M8 21v-7h8v7" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
          Save
        </Button>
      </Box>
    </>
  );
}
