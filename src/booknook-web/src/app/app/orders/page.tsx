"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { BookTitle, Listing, Order } from "@/types";
import { PageHeader } from "@/components/shared";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [titles, setTitles] = useState<Record<string, BookTitle>>({});
  useEffect(() => {
    graphqlRepository.getMyOrders().then((items) => {
      setOrders(items);
      items.forEach((order) => {
        graphqlRepository.getListing(order.listingId).then((listing: Listing | null) => {
          if (listing) graphqlRepository.getBookTitle(listing.titleId).then((title) => {
            if (title) setTitles((current) => ({ ...current, [order.listingId]: title }));
          });
        });
      });
    });
  }, []);
  return (
    <>
      <PageHeader title="My orders" description="Track purchases, delivery, returns, and disputes." />
      {orders.map((order) => {
        const title = titles[order.listingId];
        return (
          <Link key={order.id} href={`/app/orders/${order.id}`} style={{ textDecoration: "none", color: "inherit" }}>
            <Flex className="book-card" p={5} mb={3} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)" gap={4}>
              {title?.coverImage && <Box className="book-cover" w="72px" h="108px" flexShrink={0} borderRadius="10px" backgroundImage={`url(${title.coverImage})`} backgroundSize="cover" backgroundPosition="center" />}
              <Box flex="1">
                <Flex justify="space-between"><Heading size="sm">{order.listingTitleSnapshot}</Heading><Text px={3} py={1} borderRadius="full" bg="var(--panel-raised)" fontSize="xs">{order.status}</Text></Flex>
                <Text mt={2} color="var(--muted)">Order {order.id} · {(order.totalMinor / 100).toFixed(2)} lei</Text>
                {order.trackingNumber && <Text mt={2} fontSize="sm">{order.carrier}: {order.trackingNumber}</Text>}
              </Box>
            </Flex>
          </Link>
        );
      })}
    </>
  );
}
