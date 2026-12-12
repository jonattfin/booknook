import Link from "next/link";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function OrdersPage() {
  const orders = mockRepository.getMyOrders();
  return (
    <>
      <PageHeader title="My orders" description="Track purchases, delivery, returns, and disputes." />
      {orders.map((order) => (
        <Link key={order.id} href={`/app/orders/${order.id}`} style={{ textDecoration: "none", color: "inherit" }}>
          <Box p={5} mb={3} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)">
            <Flex justify="space-between"><Heading size="sm">{order.listingTitleSnapshot}</Heading><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="xs">{order.status}</Text></Flex>
            <Text mt={2} color="var(--muted)">Order {order.id} · ${(order.totalMinor / 100).toFixed(2)}</Text>
            {order.trackingNumber && <Text mt={2} fontSize="sm">{order.carrier}: {order.trackingNumber}</Text>}
          </Box>
        </Link>
      ))}
    </>
  );
}
