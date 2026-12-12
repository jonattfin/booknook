"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, Container, Flex, Heading, Input, Text } from "@chakra-ui/react";
import { Logo } from "@/components/logo";
import { graphqlRepository } from "@/providers/graphql-repository";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  return (
    <Box minH="100vh" bg="var(--background)" color="var(--foreground)">
      <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <Flex h="82px" align="center"><Logo /></Flex>
      </Container>
      <Container maxW="sm" py={{ base: 8, md: 14 }}>
        <Box p={{ base: 6, md: 8 }} borderRadius="24px" bg="var(--panel)" border="1px solid var(--line)" boxShadow="0 24px 70px var(--shadow)">
          <Heading size="xl" letterSpacing="-0.04em">{mode === "login" ? "Welcome back" : "Create your library"}</Heading>
          <Text mt={2} mb={5} color="var(--muted)">
            {mode === "login" ? "Sign in to your personal BookNook library." : "Register and receive one personal library."}
          </Text>
          <Flex mb={5} gap={2}>
            <Button size="sm" variant={mode === "login" ? "solid" : "outline"} onClick={() => setMode("login")}>Login</Button>
            <Button size="sm" variant={mode === "register" ? "solid" : "outline"} onClick={() => setMode("register")}>Register</Button>
          </Flex>
          <Box as="form" onSubmit={(event) => {
            event.preventDefault();
            setError("");
            const action = mode === "register"
              ? graphqlRepository.register({ username, password, displayName, email: email || undefined })
              : graphqlRepository.login({ username, password });
            action.then(() => router.push("/app/library")).catch((caught: unknown) =>
              setError(caught instanceof Error ? caught.message : "Unable to continue."));
          }}>
            {mode === "register" && <>
              <Text mb={2} fontWeight="700" fontSize="sm">Display name</Text>
              <Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} mb={4} h="48px" borderRadius="12px" required />
              <Text mb={2} fontWeight="700" fontSize="sm">Email</Text>
              <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" mb={4} h="48px" borderRadius="12px" />
            </>}
            <Text mb={2} fontWeight="700" fontSize="sm">Username</Text>
            <Input value={username} onChange={(event) => setUsername(event.target.value)} mb={5} h="48px" borderRadius="12px" required />
            <Text mb={2} fontWeight="700" fontSize="sm">Password</Text>
            <Input value={password} onChange={(event) => setPassword(event.target.value)} type="password" mb={5} h="48px" borderRadius="12px" required />
            {error && <Text mb={4} color="red.500" fontSize="sm">{error}</Text>}
            <Button type="submit" w="full" h="48px" borderRadius="999px" bg="var(--inverse)" color="var(--inverse-foreground)">
              {mode === "login" ? "Login" : "Register"}
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
