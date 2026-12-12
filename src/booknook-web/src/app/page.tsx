import Link from "next/link";
import { Box, Button, Container, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { Logo } from "@/components/logo";

export default function Home() {
  const featured = mockRepository.searchBooks({ limit: 3 }).items;
  const cities = mockRepository.getCities();
  const libraries = mockRepository.getLibraries();
  return (
    <Box minH="100vh" bg="var(--background)" color="var(--foreground)" overflow="hidden">
      <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <Flex h="82px" align="center" justify="space-between">
          <Logo />
          <Flex gap={2}>
            <Button asChild variant="ghost" size="sm" color="var(--muted)"><Link href="/app/discover">Explore</Link></Button>
            <Button asChild size="sm" borderRadius="999px" border="1px solid var(--line)" variant="outline" color="var(--foreground)"><Link href="/login">Sign in</Link></Button>
          </Flex>
        </Flex>

        <Flex minH={{ base: "auto", lg: "650px" }} direction={{ base: "column", lg: "row" }} align="center" justify="space-between" gap={{ base: 10, lg: 8 }} py={{ base: 10, lg: 14 }}>
          <Box maxW="660px" flex="1">
            <Flex w="fit-content" align="center" gap={2} px={3} py={2} mb={6} borderRadius="full" bg="var(--panel-raised)" border="1px solid var(--line)" color="var(--muted)" fontSize="xs" fontWeight="650" textTransform="uppercase" letterSpacing="0.08em">
              <Box w="7px" h="7px" borderRadius="full" bg="#b53d57" />
              {cities.length} cities · {libraries.length} libraries
            </Flex>
            <Heading size={{ base: "3xl", md: "5xl" }} lineHeight="0.98" letterSpacing="-0.055em" fontWeight="800">
              Great books deserve more than one bookshelf.
            </Heading>
            <Text mt={7} maxW="550px" color="var(--muted)" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.65">
              Lend, borrow, and return books with your neighborhood. No money, no mailing, just a smarter local library.
            </Text>
            <Flex mt={8} gap={3} wrap="wrap">
              <Button asChild size="lg" borderRadius="999px" bg="var(--inverse)" color="var(--inverse-foreground)" px={7} _hover={{ transform: "translateY(-1px)" }}>
                <Link href="/app/discover">Find a book</Link>
              </Button>
              <Button asChild size="lg" borderRadius="999px" variant="outline" borderColor="var(--line)" px={7} color="var(--foreground)" bg="var(--panel)">
                <Link href="/login">Join the nook</Link>
              </Button>
            </Flex>
            <Flex mt={10} gap={{ base: 6, md: 10 }}>
              {[["24", "active readers"], ["132", "shared books"], ["3", "local lockers"]].map(([value, label]) => (
                <Box key={label}>
                  <Text fontSize="xl" fontWeight="800" letterSpacing="-0.03em">{value}</Text>
                  <Text fontSize="sm" color="var(--muted)">{label}</Text>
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

        <Flex mb={8} direction={{ base: "column", md: "row" }} justify="space-between" align={{ base: "start", md: "end" }} gap={5}>
          <Box>
            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="#b53d57" fontWeight="800">Choose your neighborhood</Text>
            <Heading size="lg" mt={2} letterSpacing="-0.03em">Browse by city and library</Heading>
          </Box>
          <Button asChild size="sm" borderRadius="999px" variant="outline" borderColor="var(--line)" color="var(--foreground)">
            <Link href="/app/discover">View all books</Link>
          </Button>
        </Flex>
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={4} mb={12}>
          {cities.map((city) => {
            const cityLibraries = libraries.filter((library) => library.cityId === city.id);
            return (
                <Box key={city.id} p={6} h="full" borderRadius="20px" border="1px solid var(--line)" bg="var(--panel)" transition="all 180ms ease" _hover={{ transform: "translateY(-3px)", boxShadow: "0 16px 40px var(--shadow)" }}>
                  <Flex justify="space-between" align="start" gap={4}>
                    <Box>
                      <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.10em" color="var(--muted)">{city.region}, {city.country}</Text>
                      <Link href={`/app/discover?cityId=${city.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                        <Heading size="lg" mt={2}>{city.name}</Heading>
                      </Link>
                    </Box>
                    <Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="xs" fontWeight="700">{cityLibraries.length} libraries</Text>
                  </Flex>
                  <Flex mt={5} gap={2} wrap="wrap">
                    {cityLibraries.map((library) => (
                      <Link key={library.id} href={`/app/discover?cityId=${city.id}&libraryId=${library.id}`} style={{ textDecoration: "none" }}>
                        <Text px={3} py={2} borderRadius="999px" border="1px solid var(--line)" fontSize="sm" color="var(--muted)">{library.name}</Text>
                      </Link>
                    ))}
                  </Flex>
                </Box>
            );
          })}
        </SimpleGrid>

        <Heading size="lg" mb={5} letterSpacing="-0.03em">Popular near you</Heading>
        <SimpleGrid columns={{ base: 1, md: 3 }} gap={4} pb={16}>
          {featured.map((book, index) => (
            <Link key={book.id} href={`/app/discover/${book.id}`} style={{ textDecoration: "none" }}>
              <Box h="full" p={5} borderRadius="20px" bg="var(--panel)" border="1px solid var(--line)" transition="all 180ms ease" _hover={{ transform: "translateY(-4px)", boxShadow: "0 16px 40px var(--shadow)" }}>
                <Flex justify="space-between" align="start">
                  <Box w="54px" h="72px" borderRadius="8px" bg={index === 0 ? "#6657d9" : index === 1 ? "#ff8066" : "#d9f99d"} />
                  <Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="xs" fontWeight="700">{book.availableCopies} avail.</Text>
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
