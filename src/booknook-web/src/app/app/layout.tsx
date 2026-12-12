"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Container, Flex, Text } from "@chakra-ui/react";
import { Suspense } from "react";
import { Logo } from "@/components/logo";

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/app/admin");
  const isSeller = pathname.startsWith("/app/seller");
  const links = isAdmin
    ? [["/app/admin/metrics", "Metrics"], ["/app/admin/members", "Members"], ["/app/admin/listings", "Listings"], ["/app/admin/disputes", "Disputes"]]
    : isSeller
      ? [["/app/seller/listings", "Listings"], ["/app/seller/orders", "Orders"], ["/app/seller/payouts", "Payouts"]]
      : [["/search", "Search"], ["/app/orders", "Orders"], ["/app/favorites", "Favorites"], ["/app/profile", "Profile"]];

  return (
    <Flex minH="100vh" direction="column" bg="var(--background)" color="var(--foreground)">
      <Box as="header" h="88px" borderBottom="1px solid var(--line)" bg="var(--panel)">
        <Container maxW="1450px" h="full" px={{ base: 4, md: 6 }}>
          <Flex h="full" align="center" justify="space-between" gap={5}>
            <Logo href="/search" compact />
            <Flex as="nav" align="center" gap="34px" ml="auto">
              {links.map(([href, label]) => (
                <Link key={href} href={href} style={{ fontSize: "14px", fontWeight: pathname === href ? "700" : "500", color: pathname === href ? "var(--foreground)" : "var(--muted)", textDecoration: "none" }}>{label}</Link>
              ))}
            </Flex>
            <Text ml="20px" px={3} py={2} borderRadius="full" bg="var(--panel-raised)" fontSize="sm" fontWeight="700">Cart · 0</Text>
          </Flex>
        </Container>
      </Box>
      <Container maxW="1450px" flex="1" px={{ base: 4, md: 6 }} py={{ base: 5, md: "28px" }}>{children}</Container>
    </Flex>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Box minH="100vh" />}><AppLayoutInner>{children}</AppLayoutInner></Suspense>;
}
