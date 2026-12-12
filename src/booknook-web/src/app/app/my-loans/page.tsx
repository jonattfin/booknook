"use client";

import Link from "next/link";
import { useState } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { DueDateWarning, EmptyState, PageHeader } from "@/components/shared";

export default function LoansPage() {
  const [tab, setTab] = useState("Active");
  const loans = mockRepository.getMyLoans();

  return (
    <>
      <PageHeader title="My loans" description="Due dates, renewals, and return instructions." />
      <Flex gap={2} mb={5}>
        {["Active", "History"].map((name) => <Button key={name} size="sm" variant={tab === name ? "solid" : "outline"} colorPalette={tab === name ? "teal" : "gray"} onClick={() => setTab(name)}>{name}</Button>)}
      </Flex>
      {tab === "History" ? <EmptyState title="No completed loans" description="Completed loans will appear here." /> : (
        <Box display="grid" gap={4}>
          {loans.map((loan) => {
            const copy = mockRepository.getOperatorWorkQueue().find((item) => item.id === loan.copyId) ?? mockRepository.getMyCopies().find((item) => item.id === loan.copyId);
            const book = copy ? mockRepository.getBookTitle(copy.titleId) : undefined;
            return (
              <Box key={loan.id} borderWidth="1px" borderColor="var(--line)" borderRadius="xl" p={5} bg="var(--panel)" color="var(--foreground)">
                <Flex justify="space-between" gap={4} direction={{ base: "column", sm: "row" }}>
                  <Box>
                    <Text fontWeight="bold" fontSize="lg">{book?.title ?? "Borrowed book"}</Text>
                    <DueDateWarning dueDate={loan.dueDate} />
                    <Text mt={2} fontSize="sm" color="var(--muted)">{loan.renewalCount}/1 renewals used</Text>
                  </Box>
                  <Flex gap={2} align="start" wrap="wrap">
                    <Button size="sm" variant="outline" disabled={loan.renewalCount >= 1}>Request renewal</Button>
                    <Button asChild size="sm" colorPalette="teal"><Link href="/app/my-loans">Return instructions</Link></Button>
                    <Button asChild size="sm" variant="ghost"><Link href="/app/issues/new">Report issue</Link></Button>
                  </Flex>
                </Flex>
              </Box>
            );
          })}
        </Box>
      )}
    </>
  );
}
