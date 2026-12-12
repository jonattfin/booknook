"use client";

import Link from "next/link";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <Flex justify="space-between" align={{ base: "start", md: "center" }} direction={{ base: "column", md: "row" }} gap={4} mb={6}>
      <Box>
        <Heading size="xl" letterSpacing="-0.04em" fontWeight="800">{title}</Heading>
        {description &&         <Text mt={2} color="var(--muted)">{description}</Text>}
      </Box>
      {action}
    </Flex>
  );
}

export function EmptyState({ title, description, href, action = "Browse books" }: { title: string; description: string; href?: string; action?: string }) {
  return (
    <Box borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={{ base: 6, md: 10 }} textAlign="center" bg="var(--panel)" color="var(--foreground)">
      <Heading size="md">{title}</Heading>
      <Text mt={2} mb={5} color="var(--muted)">{description}</Text>
      {href && <Button asChild variant="outline" aria-label={action}><Link href={href}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        {action}
      </Link></Button>}
    </Box>
  );
}


export function StatusTimeline({ events }: { events: { type: string; location: string; timestamp: string; notes?: string }[] }) {
  return (
    <Box>
      {events.map((event, index) => (
        <Flex key={`${event.type}-${event.timestamp}`} gap={4} pb={index === events.length - 1 ? 0 : 5}>
          <Box w="12px" h="12px" mt="5px" borderRadius="full" bg="teal.500" flexShrink={0} />
          <Box>
            <Text fontWeight="bold">{event.type}</Text>
            <Text fontSize="sm" color="var(--muted)">{event.location}</Text>
            <Text fontSize="xs" color="var(--muted)">{new Date(event.timestamp).toLocaleString()}</Text>
            {event.notes && <Text fontSize="sm" mt={1}>{event.notes}</Text>}
          </Box>
        </Flex>
      ))}
    </Box>
  );
}
