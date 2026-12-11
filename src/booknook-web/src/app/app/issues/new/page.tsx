"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Button, Heading, Input, Text } from "@chakra-ui/react";
import { mockRepository } from "@/providers/mock-repository";
import { PageHeader } from "@/components/shared";

export default function NewIssuePage() {
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);
  return (
    <>
      <PageHeader title="Report an issue" description="Damage, loss, disputes, and overdue exchange problems." />
      <Box maxW="2xl" borderWidth="1px" borderRadius="xl" p={{ base: 5, md: 7 }} bg="bg.panel">
        <Heading size="sm" mb={5}>Issue details</Heading>
        <Text mb={2} fontWeight="bold">Related copy</Text>
        <Box as="select" w="full" h="40px" px={3} borderWidth="1px" borderRadius="md" bg="bg.panel" mb={4}>
          {mockRepository.getOperatorWorkQueue().map((copy) => <option key={copy.id}>{copy.code}</option>)}
        </Box>
        <Text mb={2} fontWeight="bold">Category</Text>
        <Box as="select" w="full" h="40px" px={3} borderWidth="1px" borderRadius="md" bg="bg.panel" mb={4}>
          <option>Damage</option><option>Loss</option><option>Dispute</option><option>Overdue</option><option>Other</option>
        </Box>
        <Text mb={2} fontWeight="bold">Description</Text>
        <Input as="textarea" h="120px" mb={4} placeholder="Describe what happened" />
        <Box h="90px" borderWidth="1px" borderRadius="md" borderStyle="dashed" display="flex" alignItems="center" justifyContent="center" mb={5}>
          <Text fontSize="sm" color="fg.muted">Photo upload placeholder</Text>
        </Box>
        {submitted ? (
          <Box p={4} borderRadius="lg" bg="green.subtle">
            <Text fontWeight="bold">Issue submitted</Text>
            <Button mt={3} size="sm" onClick={() => router.push("/app/issues/issue-1")}>View issue</Button>
          </Box>
        ) : <Button colorPalette="teal" onClick={() => setSubmitted(true)}>Submit issue</Button>}
      </Box>
    </>
  );
}
