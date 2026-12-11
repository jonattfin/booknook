import Link from "next/link";
import { Box, Button, Container, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";

export default function Home() {
  const featured = mockRepository.searchBooks().slice(0, 3);
  return (
    <Box minH="100vh" bg="white" color="#1d1f24" overflow="hidden">
      <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <Flex h="82px" align="center" justify="space-between">
          <Flex align="center" gap={3}>
            <Box w="38px" h="38px" borderRadius="full" border="1.5px solid #1d1f24" color="#b53d57" display="flex" alignItems="center" justifyContent="center" fontWeight="bold">B</Box>
            <Text fontWeight="700" fontSize="20px" letterSpacing="-0.04em">Book<Text as="span" color="#b53d57" fontStyle="italic" fontWeight="500">Nook</Text></Text>
          </Flex>
          <Flex gap={2}>
            <Button asChild variant="ghost" size="sm" color="#5f6269"><Link href="/app/discover">Explore</Link></Button>
            <Button asChild size="sm" borderRadius="999px" border="1px solid #dedfe2" variant="outline" color="#1d1f24"><Link href="/login">Sign in</Link></Button>
          </Flex>
        </Flex>

        <Flex minH={{ base: "auto", lg: "650px" }} direction={{ base: "column", lg: "row" }} align="center" justify="space-between" gap={{ base: 10, lg: 8 }} py={{ base: 10, lg: 14 }}>
          <Box maxW="660px" flex="1">
            <Flex w="fit-content" align="center" gap={2} px={3} py={2} mb={6} borderRadius="full" bg="#f7f8f9" border="1px solid #e6e7e9" color="#777b82" fontSize="xs" fontWeight="650" textTransform="uppercase" letterSpacing="0.08em">
              <Box w="7px" h="7px" borderRadius="full" bg="#b53d57" />
              Oakwood community library
            </Flex>
            <Heading size={{ base: "3xl", md: "5xl" }} lineHeight="0.98" letterSpacing="-0.055em" fontWeight="800">
              Great books deserve more than one bookshelf.
            </Heading>
            <Text mt={7} maxW="550px" color="#777b82" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.65">
              Lend, borrow, and return books with your neighborhood. No money, no mailing, just a smarter local library.
            </Text>
            <Flex mt={8} gap={3} wrap="wrap">
              <Button asChild size="lg" borderRadius="999px" bg="#1d1f24" color="white" px={7} _hover={{ bg: "#34363d", transform: "translateY(-1px)" }}>
                <Link href="/app/discover">Find a book</Link>
              </Button>
              <Button asChild size="lg" borderRadius="999px" variant="outline" borderColor="#dedfe2" px={7} color="#1d1f24" bg="white">
                <Link href="/login">Join the nook</Link>
              </Button>
            </Flex>
            <Flex mt={10} gap={{ base: 6, md: 10 }}>
              {[["24", "active readers"], ["132", "shared books"], ["3", "local lockers"]].map(([value, label]) => (
                <Box key={label}>
                  <Text fontSize="xl" fontWeight="800" letterSpacing="-0.03em">{value}</Text>
                  <Text fontSize="sm" color="#777983">{label}</Text>
                </Box>
              ))}
            </Flex>
          </Box>

          <Box position="relative" w={{ base: "full", lg: "430px" }} h={{ base: "430px", md: "520px" }} flexShrink={0}>
            <Box position="absolute" right={{ base: "2%", lg: "0" }} top="4%" w={{ base: "82%", lg: "360px" }} h="88%" borderRadius="32px" bg="#6657d9" transform="rotate(4deg)" />
            <Box position="absolute" left="5%" bottom="3%" w="72%" h="82%" borderRadius="28px" bg="#ff8066" transform="rotate(-8deg)" opacity={0.95} />
            <Box position="absolute" left="13%" bottom="9%" w="74%" h="76%" borderRadius="24px" bg="#17181c" p={7} color="white" boxShadow="0 30px 70px rgba(23,24,28,0.22)">
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="#bcbdd3">New around you</Text>
              <Box mt={5} h="230px" borderRadius="18px" bg="#f3edcb" p={6} color="#17181c" display="flex" flexDirection="column" justifyContent="space-between">
                <Text fontSize="xs" fontWeight="800" textTransform="uppercase" letterSpacing="0.12em">Andy Weir</Text>
                <Heading size="2xl" lineHeight="0.95" letterSpacing="-0.05em" maxW="220px">The Martian</Heading>
                <Flex justify="space-between" align="end">
                  <Text fontSize="xs">2 copies available</Text>
                  <Box w="38px" h="38px" borderRadius="full" bg="#ff8066" />
                </Flex>
              </Box>
            </Box>
          </Box>
        </Flex>

        <Heading size="lg" mb={5} letterSpacing="-0.03em">Popular near you</Heading>
        <SimpleGrid columns={{ base: 1, md: 3 }} gap={4} pb={16}>
          {featured.map((book, index) => (
            <Link key={book.id} href={`/app/discover/${book.id}`} style={{ textDecoration: "none" }}>
              <Box h="full" p={5} borderRadius="20px" bg="white" border="1px solid #e7e7e9" transition="all 180ms ease" _hover={{ transform: "translateY(-4px)", boxShadow: "0 16px 40px rgba(23,24,28,0.08)" }}>
                <Flex justify="space-between" align="start">
                  <Box w="54px" h="72px" borderRadius="8px" bg={index === 0 ? "#6657d9" : index === 1 ? "#ff8066" : "#d9f99d"} />
                  <Text px={3} py={1} borderRadius="full" bg="#f1f1f3" fontSize="xs" fontWeight="700">{book.availableCopies} avail.</Text>
                </Flex>
                <Text mt={5} fontWeight="800" letterSpacing="-0.02em">{book.title}</Text>
                <Text mt={1} fontSize="sm" color="#777983">{book.authors.join(", ")}</Text>
              </Box>
            </Link>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
}
