"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, Container, Flex, Heading, Input, NativeSelect, Text } from "@chakra-ui/react";
import type { MemberRole } from "@/types";
import { Logo } from "@/components/logo";

function roleHome(role: MemberRole) {
  if (role === "administrator") return "/app/admin/metrics";
  if (role === "seller") return "/app/seller/listings";
  return "/search";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("jamie@example.com");
  const [role, setRole] = useState<MemberRole>("buyer");

  return (
    <Box minH="100vh" bg="var(--background)" color="var(--foreground)">
      <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <Flex h="82px" align="center">
          <Logo />
        </Flex>
      </Container>
      <Container maxW="sm" py={{ base: 8, md: 14 }}>
        <Box p={{ base: 6, md: 8 }} borderRadius="24px" bg="var(--panel)" border="1px solid var(--line)" boxShadow="0 24px 70px var(--shadow)">
          <Box w="48px" h="48px" borderRadius="50%" bg="var(--panel-raised)" border="1px solid var(--line)" color="#276749" display="flex" alignItems="center" justifyContent="center" fontSize="xl" mb={5}>B</Box>
          <Heading size="xl" letterSpacing="-0.04em">Welcome back</Heading>
          <Text mt={2} mb={6} color="var(--muted)">Choose a prototype role to explore BookNook.</Text>
          <Box as="form" onSubmit={(event) => { event.preventDefault(); router.push(roleHome(role)); }}>
        <Text mb={2} fontWeight="700" fontSize="sm">Email</Text>
        <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" mb={5} h="48px" borderRadius="12px" />
        <Text mb={2} fontWeight="700" fontSize="sm">Preview role</Text>
        <NativeSelect.Root mb={5}>
          <NativeSelect.Field h="48px" borderRadius="12px" value={role} onChange={(event) => setRole(event.target.value as MemberRole)}>
            <option value="buyer">Buyer</option>
            <option value="seller">Seller</option>
            <option value="buyerSeller">Buyer and Seller</option>
            <option value="administrator">Administrator</option>
          </NativeSelect.Field>
        </NativeSelect.Root>
        <Button type="submit" w="full" h="48px" borderRadius="999px" bg="var(--inverse)" color="var(--inverse-foreground)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Continue
        </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
