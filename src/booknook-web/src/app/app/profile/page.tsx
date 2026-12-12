"use client";

import { useState } from "react";
import { Box, Button, Heading, Input, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function ProfilePage() {
  const me = mockRepository.getMe();
  const [saved, setSaved] = useState(false);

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
        <Text mb={2} fontWeight="bold">Display name</Text><Input defaultValue={me.name} mb={4} />
        <Text mb={2} fontWeight="bold">Email</Text><Input defaultValue={me.email} mb={4} />
        <Text mb={2} fontWeight="bold">Storefront name</Text><Input defaultValue={me.storefrontName} mb={5} />
        {saved && <Text mb={4} color="green.600" fontWeight="bold">Profile saved.</Text>}
        <Button colorPalette="teal" onClick={() => setSaved(true)}>Save changes</Button>
      </Box>
    </>
  );
}
