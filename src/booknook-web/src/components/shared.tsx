"use client";

import Link from "next/link";
import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";
import type { CopyState } from "@/types";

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
      {href && <Button asChild colorPalette="teal"><Link href={href}>{action}</Link></Button>}
    </Box>
  );
}

export function CopyStatusBadge({ state }: { state: CopyState }) {
  const warning = ["Deposit overdue", "Pickup expired", "Loan overdue", "Lost", "Damaged", "Disputed"].includes(state);
  const success = ["Available", "Ready for pickup", "Returned to hub"].includes(state);
  const waiting = ["Awaiting owner deposit", "Awaiting return"].includes(state);
  const palette = warning ? "red" : success ? "green" : waiting ? "yellow" : state === "Unavailable" || state === "Draft" ? "gray" : "blue";
  return <Box as="span" px={3} py={1} borderRadius="full" bg={`${palette}.subtle`} color={`${palette}.fg`} fontSize="xs" fontWeight="bold">{state}</Box>;
}

export function DueDateWarning({ dueDate }: { dueDate: string }) {
  const due = new Date(dueDate);
  const today = new Date("2026-12-11T12:00:00Z");
  const overdue = due < today;
  const soon = !overdue && due.getTime() - today.getTime() < 3 * 24 * 60 * 60 * 1000;
  return (
    <Text fontSize="sm" color={overdue ? "red.600" : soon ? "orange.600" : "fg.muted"} fontWeight={overdue || soon ? "bold" : "normal"}>
      {overdue ? "Overdue" : soon ? "Due soon" : "Due"}: {due.toLocaleDateString()}
    </Text>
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
