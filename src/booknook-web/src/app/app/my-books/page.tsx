import Link from "next/link";
import { Box, Button, Flex, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { CopyStatusBadge, PageHeader } from "@/components/shared";

export default function MyBooksPage() {
  const copies = mockRepository.getMyCopies();
  return (
    <>
      <PageHeader title="My books" description="Manage owned copies and lending availability." action={<Button asChild colorPalette="teal"><Link href="/app/my-books/add">Add a book</Link></Button>} />
      <SimpleGrid columns={{ base: 2, md: 4 }} gap={3} mb={6}>
        {[["Copies", copies.length], ["Available", copies.filter((copy) => copy.state === "Available").length], ["In exchange", copies.filter((copy) => copy.state !== "Available").length], ["Lending on", copies.filter((copy) => copy.lendingAvailable).length]].map(([label, value]) => (
          <Box key={String(label)} p={4} borderWidth="1px" borderColor="var(--line)" borderRadius="lg" bg="var(--panel)" color="var(--foreground)"><Text fontSize="sm" color="var(--muted)">{label}</Text><Text fontSize="2xl" fontWeight="bold">{value}</Text></Box>
        ))}
      </SimpleGrid>
      <Box display="grid" gap={4}>
        {copies.map((copy) => {
          const book = mockRepository.getBookTitle(copy.titleId);
          return (
            <Box key={copy.id} borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={5} bg="var(--panel)" color="var(--foreground)">
              <Flex justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
                <Box>
                  <Text fontWeight="bold" fontSize="lg">{book?.title}</Text>
                  <Text fontSize="sm" color="var(--muted)">{copy.code} · {copy.condition}</Text>
                  <Box mt={3}><CopyStatusBadge state={copy.state} /></Box>
                </Box>
                <Button asChild size="sm" variant="outline"><Link href={`/app/my-books/${copy.id}`}>Manage copy</Link></Button>
              </Flex>
            </Box>
          );
        })}
      </Box>
    </>
  );
}
