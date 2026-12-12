import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";

export default function AboutPage() {
  return (
    <>
      <PublicHeader />
      <Flex minH="520px" align="center" direction={{ base: "column", lg: "row" }} gap={12} py={{ base: 8, lg: 12 }}>
        <Box flex="1">
          <Text mb={5} fontSize="xs" textTransform="uppercase" letterSpacing="0.16em" color="var(--brand-dark)" fontWeight="900">About BookNook</Text>
          <Heading size={{ base: "3xl", md: "5xl" }} lineHeight="0.95" letterSpacing="-0.055em" maxW="650px">
            Every book deserves another chapter.
          </Heading>
          <Text mt={7} maxW="620px" color="var(--muted)" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.7">
            BookNook is a Romanian community for discovering, sharing, buying, and selling used books. It keeps stories moving while helping readers connect.
          </Text>
          <Button asChild mt={8} size="lg" bg="var(--brand)" color="#332f28"><Link href="/community">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="2" /><circle cx="17" cy="9" r="2" stroke="currentColor" strokeWidth="2" /><path d="M3 20c.7-4 2.7-6 6-6s5.3 2 6 6M15 15c3.2.2 5 1.8 5.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            Meet the community
          </Link></Button>
        </Box>
        <Box
          flex="1"
          h={{ base: "360px", lg: "520px" }}
          borderRadius="6px"
          position="relative"
          overflow="hidden"
          backgroundImage="url(/images/book-tree.png)"
          backgroundSize="cover"
          backgroundPosition="center"
          border="1px solid var(--line)"
        >
          <Box position="absolute" left={5} bottom={5} px={4} py={3} borderRadius="4px" bg="rgba(255,255,255,.92)">
            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="#276749" fontWeight="900">Read · Share · Repeat</Text>
          </Box>
        </Box>
      </Flex>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap={5} mb={12}>
        <Box p={6} border="1px solid var(--line)" bg="var(--panel)" borderRadius="6px">
          <Heading size="lg">Circular by design</Heading>
          <Text mt={3} color="var(--muted)" lineHeight="1.65">Used books stay in use, find new readers, and avoid unnecessary waste.</Text>
        </Box>
        <Box p={6} border="1px solid var(--line)" bg="var(--panel)" borderRadius="6px">
          <Heading size="lg">1% for the Planet</Heading>
          <Text mt={3} color="var(--muted)" lineHeight="1.65">BookNook supports environmental action through the 1% for the Planet initiative.</Text>
        </Box>
        <Box p={6} border="1px solid var(--line)" bg="var(--panel)" borderRadius="6px">
          <Heading size="lg">A tree for ten books</Heading>
          <Text mt={3} color="var(--muted)" lineHeight="1.65">Every ten books sold contribute to planting a tree with a verified partner.</Text>
        </Box>
      </SimpleGrid>

      <Box mb={12}>
        <Text mb={3} fontSize="xs" textTransform="uppercase" letterSpacing="0.16em" color="var(--brand-dark)" fontWeight="900">The people behind BookNook</Text>
        <Heading size={{ base: "2xl", md: "3xl" }} mb={6}>Meet our founders</Heading>
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={5}>
          <Flex p={5} border="1px solid var(--line)" bg="var(--panel)" borderRadius="6px" gap={5} align="center">
            <Box
              w={{ base: "120px", md: "150px" }}
              h={{ base: "150px", md: "180px" }}
              flexShrink={0}
              borderRadius="6px"
              backgroundImage="url(https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=85)"
              backgroundSize="cover"
              backgroundPosition="center"
            />
            <Box>
              <Flex align="center" gap={2} mb={2}>
                <Box w="32px" h="32px" borderRadius="full" bg="#f2cf63" color="#276749" display="flex" alignItems="center" justifyContent="center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 5h4v14H4V5zm6 0h4v14h-4V5zm6 0h4v14h-4V5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                </Box>
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="var(--brand-dark)" fontWeight="900">Co-founder</Text>
              </Flex>
              <Heading size="lg">Ana Popescu</Heading>
              <Text mt={2} color="var(--muted)" lineHeight="1.65">Ana built BookNook around a simple idea: a book should keep travelling. She leads community partnerships, local reading programs, and the circular marketplace vision.</Text>
            </Box>
          </Flex>

          <Flex p={5} border="1px solid var(--line)" bg="var(--panel)" borderRadius="6px" gap={5} align="center">
            <Box
              w={{ base: "120px", md: "150px" }}
              h={{ base: "150px", md: "180px" }}
              flexShrink={0}
              borderRadius="6px"
              backgroundImage="url(https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=85)"
              backgroundSize="cover"
              backgroundPosition="center"
            />
            <Box>
              <Flex align="center" gap={2} mb={2}>
                <Box w="32px" h="32px" borderRadius="full" bg="#276749" color="#fffaf0" display="flex" alignItems="center" justifyContent="center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l2.4 5.2L20 9l-4 4 1 5.8L12 16l-5 2.8L8 13l-4-4 5.6-.8L12 3z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>
                </Box>
                <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="var(--brand-dark)" fontWeight="900">Co-founder</Text>
              </Flex>
              <Heading size="lg">Andrei Ionescu</Heading>
              <Text mt={2} color="var(--muted)" lineHeight="1.65">Andrei focuses on product, responsible growth, and the environmental impact behind every exchange. He works with partners to plant one tree for every ten books sold.</Text>
            </Box>
          </Flex>
        </SimpleGrid>
      </Box>
    </>
  );
}
