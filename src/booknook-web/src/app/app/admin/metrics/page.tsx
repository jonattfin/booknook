import { Box, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function AdminMetricsPage() {
  const latest = mockRepository.getAdminMetrics().at(-1)!;
  const metrics: [string, string | number][] = [
    ["Active members", latest.activeMembers],
    ["Cataloged copies", latest.catalogedCopies],
    ["Successful pickups", latest.successfulPickups],
    ["On-time returns", `${latest.onTimeReturns}%`],
    ["Damaged/disputed", `${latest.disputedPercent}%`],
    ["Operator time", `${latest.operatorMinutes} min`],
  ];
  return (
    <>
      <PageHeader title="Pilot overview" description="Oakwood pilot health for the latest reporting week." />
      <SimpleGrid columns={{ base: 2, md: 3 }} gap={4}>
        {metrics.map(([label, value]) => (
          <Box key={label} p={5} borderWidth="1px" borderRadius="xl" bg="bg.panel">
            <Text fontSize="sm" color="fg.muted">{label}</Text>
            <Heading size="xl" mt={2}>{value}</Heading>
          </Box>
        ))}
      </SimpleGrid>
      <Box mt={6} p={5} borderWidth="1px" borderRadius="xl" bg="bg.panel">
        <Heading size="sm" mb={4}>Eight-week direction</Heading>
        {mockRepository.getAdminMetrics().map((metric) => (
          <Box key={metric.period} mb={3}>
            <Text fontSize="sm" mb={1}>{metric.period}</Text>
            <Box h="10px" borderRadius="full" bg="teal.subtle"><Box h="10px" w={`${Math.min(metric.successfulPickups * 2, 100)}%`} borderRadius="full" bg="teal.500" /></Box>
          </Box>
        ))}
      </Box>
    </>
  );
}
