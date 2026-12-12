"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, Container, Flex, Heading, Input, Text } from "@chakra-ui/react";
import type { MemberRole } from "@/types";
import { roleHome } from "@/providers/mock-repository";
import { Logo } from "@/components/logo";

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
          <Box w="48px" h="48px" borderRadius="50%" bg="var(--panel-raised)" border="1px solid var(--line)" color="#b53d57" display="flex" alignItems="center" justifyContent="center" fontSize="xl" mb={5}>B</Box>
          <Heading size="xl" letterSpacing="-0.04em">Welcome back</Heading>
          <Text mt={2} mb={6} color="var(--muted)">Choose a prototype role to explore BookNook.</Text>
          <Box as="form" onSubmit={(event) => { event.preventDefault(); router.push(roleHome(role)); }}>
        <Text mb={2} fontWeight="700" fontSize="sm">Email</Text>
        <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" mb={5} h="48px" borderRadius="12px" />
        <Text mb={2} fontWeight="700" fontSize="sm">Preview role</Text>
        <select style={{ width: "100%", height: "48px", padding: "0 12px", border: "1px solid var(--line)", borderRadius: "12px", background: "var(--panel)", color: "var(--foreground)", marginBottom: "20px" }} value={role} onChange={(event) => setRole(event.target.value as MemberRole)}>
          <option value="buyer">Buyer</option>
          <option value="seller">Seller</option>
          <option value="buyerSeller">Buyer and Seller</option>
          <option value="administrator">Administrator</option>
        </select>
        <Button type="submit" w="full" h="48px" borderRadius="999px" bg="var(--inverse)" color="var(--inverse-foreground)">Continue</Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
