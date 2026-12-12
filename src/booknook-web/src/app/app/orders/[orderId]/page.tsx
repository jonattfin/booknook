import { notFound } from "next/navigation";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";

export function generateStaticParams() {
  return mockRepository.getMyOrders().map((order) => ({ orderId: order.id }));
}

export default async function OrderDetailPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const order = mockRepository.getMyOrders().find((item) => item.id === orderId);
  if (!order) notFound();
  const listing = mockRepository.getListing(order.listingId);
  const title = listing ? mockRepository.getBookTitle(listing.titleId) : undefined;
  return (
    <Box maxW="3xl">
      <Flex gap={5} align="center">
        {title?.coverImage && <Box className="book-cover" w="108px" h="162px" flexShrink={0} borderRadius="12px" backgroundImage={`url(${title.coverImage})`} backgroundSize="cover" backgroundPosition="center" />}
        <Heading size="xl">{order.listingTitleSnapshot}</Heading>
      </Flex>
      <Text mt={2} color="var(--muted)">Order {order.id}</Text>
      <Flex mt={6} p={5} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)" justify="space-between">
        <Box><Text fontWeight="800">Status</Text><Text>{order.status}</Text></Box>
        <Box><Text fontWeight="800">Total</Text><Text>{(order.totalMinor / 100).toFixed(2)} lei</Text></Box>
      </Flex>
      {order.trackingNumber && <Box mt={4} p={5} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)"><Text fontWeight="800">Tracking</Text><Text mt={1}>{order.carrier} · {order.trackingNumber}</Text></Box>}
    </Box>
  );
}
