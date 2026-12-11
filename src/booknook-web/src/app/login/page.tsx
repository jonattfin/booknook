"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, Container, Flex, Heading, Input, Text } from "@chakra-ui/react";
import type { MemberRole } from "@/types";
import { roleHome } from "@/providers/mock-repository";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("jamie@example.com");
  const [role, setRole] = useState<MemberRole>("member");

  return (
    <Box minH="100vh" bg="white">
      <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <Flex h="82px" align="center">
          <Flex align="center" gap={3}>
            <Box w="38px" h="38px" borderRadius="full" border="1.5px solid #1d1f24" color="#b53d57" display="flex" alignItems="center" justifyContent="center" fontWeight="800">B</Box>
            <Text fontWeight="700" fontSize="20px" letterSpacing="-0.04em">Book<Text as="span" color="#b53d57" fontStyle="italic" fontWeight="500">Nook</Text></Text>
          </Flex>
        </Flex>
      </Container>
      <Container maxW="sm" py={{ base: 8, md: 14 }}>
        <Box p={{ base: 6, md: 8 }} borderRadius="24px" bg="white" border="1px solid #e7e8ec" boxShadow="0 24px 70px rgba(23,24,28,0.08)">
          <Box w="48px" h="48px" borderRadius="50%" bg="#f7f8f9" border="1px solid #e6e7e9" color="#b53d57" display="flex" alignItems="center" justifyContent="center" fontSize="xl" mb={5}>B</Box>
          <Heading size="xl" letterSpacing="-0.04em">Welcome back</Heading>
          <Text mt={2} mb={6} color="#777983">Choose a prototype role to explore BookNook.</Text>
          <Box as="form" onSubmit={(event) => { event.preventDefault(); router.push(roleHome(role)); }}>
        <Text mb={2} fontWeight="700" fontSize="sm">Email</Text>
        <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" mb={5} h="48px" borderRadius="12px" />
        <Text mb={2} fontWeight="700" fontSize="sm">Preview role</Text>
        <select style={{ width: "100%", height: "48px", padding: "0 12px", border: "1px solid #e5e6ea", borderRadius: "12px", background: "white", marginBottom: "20px" }} value={role} onChange={(event) => setRole(event.target.value as MemberRole)}>
          <option value="member">Member</option>
          <option value="operator">Hub Operator</option>
          <option value="administrator">Administrator</option>
        </select>
        <Button type="submit" w="full" h="48px" borderRadius="999px" bg="#1d1f24" color="white" _hover={{ bg: "#34363d" }}>Continue</Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
