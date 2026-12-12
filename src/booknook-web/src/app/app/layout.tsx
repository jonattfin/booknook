"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Button, Container, Flex, Text } from "@chakra-ui/react";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { usePreferences } from "@/components/preferences-context";

const memberLinks = [
  ["/app/discover", "Discover"],
  ["/app/my-requests", "My Requests"],
  ["/app/my-loans", "My Loans"],
  ["/app/my-books", "My Books"],
  ["/app/profile", "Profile"],
];

const operatorLinks = [
  ["/app/operator/check-in", "Check In"],
  ["/app/operator/routes", "Routes"],
  ["/app/operator/locker-loading", "Locker Loading"],
  ["/app/operator/exceptions", "Exceptions"],
];

const adminLinks = [
  ["/app/admin/metrics", "Metrics"],
  ["/app/admin/members", "Members"],
  ["/app/admin/lockers", "Lockers"],
  ["/app/admin/issues", "Issues"],
];

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale } = usePreferences();
  const isOperator = pathname.startsWith("/app/operator");
  const isAdmin = pathname.startsWith("/app/admin");
  const links = isOperator ? operatorLinks : isAdmin ? adminLinks : memberLinks;
  const translatedLinks = locale === "es"
    ? links.map(([href, label]) => [href, ({
        Discover: "Explorar",
        "My Requests": "Mis solicitudes",
        "My Loans": "Mis prestamos",
        "My Books": "Mis libros",
        Profile: "Perfil",
        "Check In": "Recepcion",
        Routes: "Rutas",
        "Locker Loading": "Carga de casilleros",
        Exceptions: "Excepciones",
        Metrics: "Metricas",
        Members: "Miembros",
        Lockers: "Casilleros",
        Issues: "Incidencias",
      } as Record<string, string>)[label] ?? label])
    : locale === "fr"
      ? links.map(([href, label]) => [href, ({
          Discover: "Explorer",
          "My Requests": "Mes demandes",
          "My Loans": "Mes emprunts",
          "My Books": "Mes livres",
          Profile: "Profil",
          "Check In": "Reception",
          Routes: "Itineraires",
          "Locker Loading": "Chargement",
          Exceptions: "Exceptions",
          Metrics: "Metriques",
          Members: "Membres",
          Lockers: "Casiers",
          Issues: "Incidents",
        } as Record<string, string>)[label] ?? label])
      : links;

  return (
    <Flex minH="100vh" direction="column" bg="var(--background)" color="var(--foreground)">
      <Box as="header" h={{ base: "auto", md: "88px" }} borderBottom="1px solid var(--line)" bg="var(--panel)">
        <Container maxW="1450px" h="full" px={{ base: 4, md: 6 }} py={{ base: 3, md: 0 }}>
          <Flex h="full" align="center" justify="space-between" gap={5}>
            <Logo href="/app/discover" compact />
            <Flex as="nav" display={{ base: "none", lg: "flex" }} align="center" gap="34px" ml="auto">
              {translatedLinks.map(([href, label]) => (
                <Link key={href} href={href} style={{ fontSize: "14px", fontWeight: pathname === href ? "700" : "500", color: pathname === href ? "var(--foreground)" : "var(--muted)", textDecoration: "none" }}>
                  {label}
                </Link>
              ))}
            </Flex>
            <Flex gap="12px" align="center" ml={{ base: "auto", lg: "28px" }}>
              <Button asChild size="sm" variant="ghost" color="var(--muted)"><Link href="/app/my-requests">Requests</Link></Button>
              <Button asChild size="sm" variant="outline" borderColor="var(--line)" borderRadius="999px" color="var(--foreground)"><Link href="/">Exit</Link></Button>
            </Flex>
          </Flex>
          <Flex display={{ base: "flex", lg: "none" }} overflowX="auto" gap="18px" mt="10px" pb="2px">
            {translatedLinks.map(([href, label]) => (
              <Link key={href} href={href} style={{ flexShrink: 0, fontSize: "12px", fontWeight: pathname === href ? "700" : "500", color: pathname === href ? "#b53d57" : "#6f737b" }}>{label}</Link>
            ))}
          </Flex>
        </Container>
      </Box>
      <Box flex="1" minW="0">
        <Container maxW="1450px" px={{ base: 4, md: 6 }} py={{ base: 5, md: "28px" }}>
          {children}
        </Container>
      </Box>
    </Flex>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Box minH="100vh" />}>
      <AppLayoutInner>{children}</AppLayoutInner>
    </Suspense>
  );
}
