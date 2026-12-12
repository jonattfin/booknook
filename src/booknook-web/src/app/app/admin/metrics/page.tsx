 "use client";

import { useEffect, useState } from "react";
import { SimpleGrid, Box, Heading, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { MarketplaceMetric } from "@/types";
import { PageHeader } from "@/components/shared";

export default function AdminMetricsPage() {
  const [metrics, setMetrics] = useState<MarketplaceMetric[]>([]);
  useEffect(() => {
    graphqlRepository.getAdminMetrics().then(setMetrics);
  }, []);
  const latest = metrics.at(-1);
  if (!latest) return null;
  return (
    <>
      <PageHeader title="Marketplace metrics" description="Pilot health and transaction performance." />
      <SimpleGrid columns={{ base: 2, md: 3 }} gap={3}>
        {[
          ["Active members", latest.activeMembers],
          ["Active listings", latest.activeListings],
          ["Completed sales", latest.completedSales],
          ["Checkout conversion", `${latest.checkoutConversion}%`],
          ["Payment failures", `${latest.paymentFailurePercent}%`],
          ["Dispute rate", `${latest.disputePercent}%`],
        ].map(([label, value]) => <Box key={String(label)} p={5} borderRadius="16px" border="1px solid var(--line)" bg="var(--panel)"><Text color="var(--muted)" fontSize="sm">{label}</Text><Heading size="lg">{value}</Heading></Box>)}
      </SimpleGrid>
    </>
  );
}
