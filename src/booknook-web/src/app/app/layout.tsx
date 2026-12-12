"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Button, Container, Flex } from "@chakra-ui/react";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { useCart } from "@/components/cart-context";
import { usePreferences } from "@/components/preferences-context";

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale } = usePreferences();
  const { count } = useCart();
  const isAdmin = pathname.startsWith("/app/admin");
  const isSeller = pathname.startsWith("/app/seller");
  const labels = {
    en: ["Library","Search","Community","About","Orders","Favorites","Profile","Listings","Orders","Payouts","Metrics","Members","Listings","Disputes"],
    es: ["Biblioteca","Buscar","Comunidad","Acerca de","Pedidos","Favoritos","Perfil","Anuncios","Pedidos","Pagos","Métricas","Miembros","Anuncios","Disputas"],
    fr: ["Bibliothèque","Rechercher","Communauté","À propos","Commandes","Favoris","Profil","Annonces","Commandes","Paiements","Métriques","Membres","Annonces","Litiges"],
    ro: ["Biblioteca","Caută","Comunitate","Despre","Comenzi","Favorite","Profil","Anunțuri","Comenzi","Plăți","Statistici","Membri","Anunțuri","Dispute"],
  }[locale];
  const links = isAdmin
    ? [["/app/admin/metrics", labels[10]], ["/app/admin/members", labels[11]], ["/app/admin/listings", labels[12]], ["/app/admin/disputes", labels[13]]]
    : isSeller
      ? [["/app/seller/listings", labels[7]], ["/app/seller/orders", labels[8]], ["/app/seller/payouts", labels[9]]]
      : [["/app/library", labels[0]], ["/search", labels[1]], ["/community", labels[2]], ["/about", labels[3]], ["/app/orders", labels[4]], ["/app/favorites", labels[5]], ["/app/profile", labels[6]]];

  return (
    <Flex direction="column" bg="var(--background)" color="var(--foreground)">
      <Box as="header" h="82px" borderBottom="1px solid var(--line)" bg="var(--panel)">
        <Container maxW="1450px" h="full" px={{ base: 4, md: 6 }}>
          <Flex h="full" align="center" justify="space-between" gap={5}>
            <Logo href="/search" compact />
            <Flex as="nav" align="center" gap="24px" ml="auto">
              {links.map(([href, label]) => (
                <Link key={href} href={href} style={{ fontSize: "14px", fontWeight: pathname === href ? "700" : "500", color: pathname === href ? "var(--foreground)" : "var(--muted)", textDecoration: "none" }}>{label}</Link>
              ))}
            </Flex>
            <ThemeToggle />
            <Button asChild size="sm" bg="#d4a72c" color="#332f28" aria-label={`Cart with ${count} books`}><Link href="/app/cart">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="20" r="1" fill="currentColor" /><circle cx="18" cy="20" r="1" fill="currentColor" /><path d="M3 4h2l2.4 10.2A2 2 0 009.35 16H18a2 2 0 001.92-1.45L21 9H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Cart · {count}
            </Link></Button>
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
