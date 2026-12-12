"use client";

import Link from "next/link";
import { Box, Button, Container, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { graphqlRepository } from "@/providers/graphql-repository";
import type { BookTitle, Listing } from "@/types";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { usePreferences } from "@/components/preferences-context";
import { useCart } from "@/components/cart-context";
import { useEffect, useState } from "react";

export default function Home() {
  const { locale } = usePreferences();
  const { count } = useCart();
  const [activePurchase, setActivePurchase] = useState(0);
  const [listings, setListings] = useState<Listing[]>([]);
  const [titles, setTitles] = useState<Record<string, BookTitle>>({});
  const copy = {
    en: { community:"Community", search:"Search", about:"About", signIn:"Sign in", eyebrow:"Community · Reuse · Give back", headlineStart:"Give good books", headlineEnd:"their next chapter.", description:"Buy, sell, and exchange used books with readers across Romania.", explore:"Explore books", meet:"Meet the community", recent:"Recently listed", viewAll:"View all books", available:"Available" },
    es: { community:"Comunidad", search:"Buscar", about:"Acerca de", signIn:"Iniciar sesión", eyebrow:"Comunidad · Reutilizar · Dar", headlineStart:"Dale a los buenos libros", headlineEnd:"su próximo capítulo.", description:"Compra, vende e intercambia libros usados con lectores de Rumanía.", explore:"Explorar libros", meet:"Conocer la comunidad", recent:"Añadidos recientemente", viewAll:"Ver todos", available:"Disponible" },
    fr: { community:"Communauté", search:"Rechercher", about:"À propos", signIn:"Se connecter", eyebrow:"Communauté · Réutiliser · Donner", headlineStart:"Donnez aux bons livres", headlineEnd:"leur prochain chapitre.", description:"Achetez, vendez et échangez des livres d'occasion avec des lecteurs roumains.", explore:"Explorer les livres", meet:"Découvrir la communauté", recent:"Ajouts récents", viewAll:"Voir tous les livres", available:"Disponible" },
    ro: { community:"Comunitate", search:"Caută", about:"Despre", signIn:"Conectare", eyebrow:"Comunitate · Refolosire · Dăruire", headlineStart:"Dă cărților bune", headlineEnd:"următorul lor capitol.", description:"Cumpără, vinde și schimbă cărți second-hand cu cititori din toată România.", explore:"Explorează cărțile", meet:"Cunoaște comunitatea", recent:"Adăugate recent", viewAll:"Vezi toate cărțile", available:"Disponibil" },
  }[locale];
  const purchases = [
    { city: "Cluj-Napoca", member: "Mihai", book: "The Martian", x: 37.1, y: 33.7 },
    { city: "București", member: "Ana", book: "The Alchemist", x: 60.3, y: 77.7 },
    { city: "Iași", member: "Teodora", book: "The Midnight Library", x: 74.4, y: 26.4 },
    { city: "Brașov", member: "Matei", book: "Atomic Habits", x: 55.6, y: 54.5 },
    { city: "Timișoara", member: "Mara", book: "Lessons in Chemistry", x: 14.4, y: 52.8 },
    { city: "Constanța", member: "Alexandru", book: "Dune", x: 84.0, y: 82.6 },
    { city: "Craiova", member: "Ruxandra", book: "Pachinko", x: 38.8, y: 79.3 },
    { city: "Galați", member: "Victor", book: "Kindred", x: 78.1, y: 58.5 },
    { city: "Ploiești", member: "Larisa", book: "Circe", x: 59.4, y: 67.8 },
    { city: "Oradea", member: "Cezar", book: "Project Hail Mary", x: 21.3, y: 28.4 },
    { city: "Brăila", member: "Cristina", book: "The Silent Patient", x: 77.7, y: 62.1 },
    { city: "Arad", member: "Stefan", book: "The Housemaid", x: 15.4, y: 45.0 },
    { city: "Pitești", member: "Irina", book: "Dune", x: 48.8, y: 69.8 },
    { city: "Bacău", member: "Diana", book: "The Alchemist", x: 67.9, y: 37.6 },
    { city: "Sibiu", member: "Bogdan", book: "The Martian", x: 42.1, y: 51.9 },
    { city: "Târgu Mureș", member: "Elena", book: "Circe", x: 45.9, y: 38.2 },
    { city: "Baia Mare", member: "Cosmin", book: "Atomic Habits", x: 36.7, y: 17.2 },
    { city: "Buzău", member: "Ioana", book: "Kindred", x: 67.2, y: 64.1 },
    { city: "Satu Mare", member: "Andrei", book: "Pachinko", x: 30.3, y: 14.6 },
    { city: "Botoșani", member: "Florin", book: "The Midnight Library", x: 65.6, y: 15.3 },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePurchase((current) => (current + 1) % purchases.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [purchases.length]);
  useEffect(() => {
    graphqlRepository.searchListings({ limit: 8 }).then((page) => {
      setListings(page.items);
      page.items.forEach((listing) => {
        graphqlRepository.getBookTitle(listing.titleId).then((title) => {
          if (title) setTitles((current) => ({ ...current, [listing.titleId]: title }));
        });
      });
    });
  }, []);

  return (
    <Box minH="100vh">
      <Box borderBottom="1px solid var(--line)" bg="var(--panel)">
        <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <Flex h="82px" align="center" justify="space-between">
          <Logo />
          <Flex as="nav" gap={6} align="center" ml="auto">
            <Link href="/community"><Text fontSize="sm" fontWeight="700">{copy.community}</Text></Link>
            <Link href="/search"><Text fontSize="sm" fontWeight="700">{copy.search}</Text></Link>
            <Link href="/about"><Text fontSize="sm" fontWeight="700">{copy.about}</Text></Link>
            <ThemeToggle />
            <Button asChild size="sm" bg="#d4a72c" color="#332f28" aria-label={`Cart with ${count} books`}><Link href="/app/cart">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="20" r="1" fill="currentColor" /><circle cx="18" cy="20" r="1" fill="currentColor" /><path d="M3 4h2l2.4 10.2A2 2 0 009.35 16H18a2 2 0 001.92-1.45L21 9H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Cart · {count}
            </Link></Button>
            <Button asChild size="sm" variant="outline" aria-label="Sign in"><Link href="/login">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" /><path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              {copy.signIn}
            </Link></Button>
          </Flex>
        </Flex>
        </Container>
      </Box>

      <Container maxW="1450px" px={{ base: 5, md: 6 }}>
        <SimpleGrid columns={{ base: 1, lg: 2 }} minH={{ base: "auto", lg: "560px" }} alignItems="stretch" gap={0} py={{ base: 8, lg: 12 }} position="relative">
          <Box
            position="absolute"
            left="-32px"
            top="32px"
            bottom="32px"
            w={{ base: "calc(100% + 64px)", lg: "58%" }}
            zIndex="-1"
            borderRadius="8px"
            bg="#f2ecd8"
            backgroundImage="linear-gradient(rgba(39, 103, 73, .13) 1px, transparent 1px), linear-gradient(90deg, rgba(39, 103, 73, .13) 1px, transparent 1px), radial-gradient(circle at 72% 48%, rgba(212, 167, 44, .18), transparent 30%)"
            backgroundSize="32px 32px, 32px 32px, 100% 100%"
          />
          <Flex direction="column" justify="center" pr={{ base: 0, lg: 12 }} py={{ base: 8, lg: 0 }} pl={{ base: 2, lg: 8 }} color="#2f352f">
            <Text mb={5} fontSize="xs" fontWeight="900" textTransform="uppercase" letterSpacing="0.16em" color="#276749">{copy.eyebrow}</Text>
            <Heading size={{ base: "4xl", md: "6xl" }} lineHeight="0.9" letterSpacing="-0.065em" maxW="680px" color="#2f352f">
              {copy.headlineStart}{" "}
              <Text as="span" color="#d4a72c">{copy.headlineEnd}</Text>
            </Heading>
            <Text mt={7} maxW="560px" color="#74786f" fontSize={{ base: "lg", md: "xl" }} lineHeight="1.65">
              {copy.description}
            </Text>
            <Flex mt={8} gap={3} wrap="wrap">
              <Button asChild size="lg" bg="var(--brand)" color="#332f28"><Link href="/search">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" /><path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                {copy.explore}
              </Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/community">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="2" /><circle cx="17" cy="9" r="2" stroke="currentColor" strokeWidth="2" /><path d="M3 20c.7-4 2.7-6 6-6s5.3 2 6 6M15 15c3.2.2 5 1.8 5.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                {copy.meet}
              </Link></Button>
            </Flex>
          </Flex>
          <Flex direction="column" minH={{ base: "420px", lg: "560px" }} borderRadius="6px" overflow="hidden" bg="var(--background)" border="1px solid var(--line)">
            <Box position="relative" flex="1" minH={{ base: "300px", lg: "410px" }}>
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 140 100"
              preserveAspectRatio="xMidYMid meet"
              aria-label="Stylized map of Romania"
              style={{ position: "absolute", inset: 0 }}
            >
              <rect width="140" height="100" fill="var(--background)" />
              <g transform="translate(0 0) scale(1.39 1)">
              <path d="M30.10 11.62 L30.68 10.52 L31.84 10.49 L33.42 9.13 L34.76 10.80 L34.96 10.75 L35.93 10.88 L37.31 10.69 L39.27 11.86 L41.51 11.79 L43.42 12.13 L45.71 11.68 L46.77 12.89 L48.20 14.45 L49.46 15.96 L52.05 12.90 L58.61 11.22 L61.09 10.56 L62.07 8.29 L62.63 6.65 L65.17 5.77 L66.35 5.83 L67.79 6.71 L68.29 6.92 L68.44 7.82 L69.15 8.24 L69.14 9.18 L69.59 10.33 L70.10 10.87 L70.36 11.63 L70.57 12.42 L70.95 13.62 L71.15 14.80 L71.48 15.45 L71.60 16.88 L72.84 18.88 L73.03 19.36 L73.41 20.33 L74.03 20.59 L74.02 21.56 L74.60 23.35 L75.29 23.98 L76.14 25.54 L76.20 26.45 L76.79 27.33 L77.78 28.56 L78.77 29.59 L79.19 31.35 L79.26 32.48 L80.42 36.29 L80.32 37.75 L80.36 39.21 L80.38 40.24 L80.12 40.84 L79.93 42.29 L79.39 43.08 L79.17 43.89 L79.32 45.59 L78.97 46.85 L79.16 49.05 L79.24 49.94 L79.20 50.75 L79.66 54.47 L78.98 55.33 L79.64 56.89 L80.12 58.43 L81.04 60.35 L83.53 62.22 L85.38 62.12 L85.52 61.12 L86.50 61.25 L87.19 60.88 L88.53 59.96 L89.22 59.39 L90.14 58.96 L90.62 58.58 L93.39 60.11 L93.75 62.55 L93.49 63.21 L93.65 66.33 L93.35 68.20 L93.07 69.79 L92.38 70.20 L87.75 72.22 L87.47 71.53 L88.86 70.13 L88.47 69.87 L87.89 68.27 L87.92 66.78 L87.13 67.11 L86.22 68.33 L86.24 68.85 L87.05 70.13 L86.93 70.65 L86.79 71.42 L85.50 72.63 L85.48 73.45 L86.54 72.19 L86.93 73.73 L87.12 72.84 L86.65 72.97 L85.38 74.36 L85.19 74.12 L85.14 74.79 L85.26 75.12 L85.24 76.90 L85.98 75.24 L86.80 73.99 L84.65 78.91 L84.08 79.69 L84.39 82.17 L84.04 82.73 L84.31 86.00 L83.69 89.01 L83.58 90.09 L77.95 88.45 L75.52 86.59 L72.35 85.34 L71.27 83.52 L69.01 82.31 L65.91 83.64 L62.49 84.60 L59.95 86.57 L57.87 89.59 L56.29 90.92 L55.22 91.81 L53.78 92.19 L51.98 91.03 L45.31 89.38 L42.12 90.26 L37.07 88.74 L32.77 88.30 L29.85 87.98 L30.93 85.33 L31.14 83.62 L28.34 80.16 L26.78 78.59 L26.38 77.08 L26.57 76.13 L27.32 75.02 L28.62 75.42 L27.70 73.67 L25.87 71.87 L24.68 73.22 L22.69 75.84 L22.21 74.57 L20.67 72.58 L18.65 72.73 L17.74 70.97 L15.87 70.13 L16.75 69.32 L17.34 68.11 L16.13 67.22 L15.91 66.57 L16.49 66.06 L16.67 65.28 L17.01 64.78 L16.57 63.33 L14.28 62.01 L13.36 61.47 L12.18 60.47 L10.45 58.01 L10.51 56.49 L10.44 54.28 L10.30 52.50 L9.69 53.09 L9.15 51.91 L8.49 50.23 L6.97 48.96 L5.40 46.10 L8.54 45.55 L9.68 45.19 L9.94 44.61 L10.06 43.67 L11.08 43.10 L11.79 43.26 L12.63 43.57 L13.85 42.80 L14.52 40.57 L14.95 38.50 L15.67 36.49 L16.59 35.49 L16.96 34.29 L17.01 33.78 L18.05 31.99 L18.07 31.06 L18.70 29.26 L18.80 28.35 L19.81 26.74 L20.22 25.56 L20.58 23.80 L21.88 21.37 L23.27 18.51 L23.47 17.96 L23.89 16.63 L24.78 15.59 L25.85 14.70 L28.13 14.59 L29.00 13.65 L29.56 12.64 Z" fill="#dfeeda" stroke="#276749" strokeWidth="1.1" strokeLinejoin="round" />
              {purchases.map((purchase, index) => (
                <g key={purchase.city} opacity={index === activePurchase ? 1 : .55} transform={`translate(${purchase.x} ${purchase.y})`}>
                  {index === activePurchase && <circle r="5.5" fill="#ef806b" opacity=".22" />}
                  <circle r={index === activePurchase ? "2.4" : "1.4"} fill={index === activePurchase ? "#ef806b" : "#276749"} stroke="#fffdf7" strokeWidth=".8" />
                </g>
              ))}
              <g stroke="#fffdf7" strokeWidth=".6">
                <circle cx="60.3" cy="77.7" r="1.9" fill="#d4a72c" />
                <circle cx="37.1" cy="33.7" r="1.7" fill="#276749" />
                <circle cx="74.4" cy="26.4" r="1.5" fill="#d4a72c" />
                <circle cx="84.0" cy="82.6" r="1.3" fill="#ef806b" />
                <circle cx="14.4" cy="52.8" r="1.3" fill="#8b6843" />
                <circle cx="55.6" cy="54.5" r="1.2" fill="#276749" />
                <circle cx="38.8" cy="79.3" r="1.0" fill="#d4a72c" />
                <circle cx="78.1" cy="58.5" r="1.0" fill="#ef806b" />
                <circle cx="59.4" cy="67.8" r=".9" fill="#276749" />
                <circle cx="21.3" cy="28.4" r=".9" fill="#8b6843" />
                <circle cx="77.7" cy="62.1" r=".9" fill="#d4a72c" />
                <circle cx="15.4" cy="45.0" r=".8" fill="#276749" />
                <circle cx="48.8" cy="69.8" r=".8" fill="#ef806b" />
                <circle cx="67.9" cy="37.6" r=".8" fill="#8b6843" />
                <circle cx="42.1" cy="51.9" r=".75" fill="#d4a72c" />
                <circle cx="45.9" cy="38.2" r=".75" fill="#276749" />
                <circle cx="36.7" cy="17.2" r=".7" fill="#ef806b" />
                <circle cx="67.2" cy="64.1" r=".7" fill="#8b6843" />
                <circle cx="30.3" cy="14.6" r=".7" fill="#d4a72c" />
                <circle cx="65.6" cy="15.3" r=".7" fill="#276749" />
              </g>
              </g>
            </svg>
            </Box>
            <Box p={4} borderTop="1px solid var(--line)" bg="var(--panel)">
              <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" color="#276749" fontWeight="900">Live across Romania</Text>
              <Flex mt={2} align="center" justify="space-between" gap={4}>
                <Box>
                  <Heading size="sm">{purchases[activePurchase].member} in {purchases[activePurchase].city}</Heading>
                  <Text mt={1} fontSize="sm" color="var(--muted)">just bought <Text as="span" fontWeight="800" color="var(--foreground)">{purchases[activePurchase].book}</Text></Text>
                </Box>
                <Text fontSize="sm" fontWeight="900" color="#276749" whiteSpace="nowrap">
                  {String(activePurchase + 1).padStart(2, "0")} / {purchases.length}
                </Text>
              </Flex>
            </Box>
          </Flex>
        </SimpleGrid>

        <Box mb={12} py={{ base: 8, md: 12 }} px={{ base: 6, md: 10 }} bg="var(--background)" color="var(--foreground)" borderRadius="6px" border="1px solid var(--line)">
          <SimpleGrid columns={{ base: 1, md: 3 }} gap={{ base: 8, md: 10 }}>
            <Box>
              <Heading size={{ base: "3xl", md: "4xl" }} color="#b18c24">1,000</Heading>
              <Text mt={3} fontWeight="800">books in community</Text>
              <Text mt={2} color="#c7c0ae" lineHeight="1.6">More stories stay in circulation instead of gathering dust.</Text>
            </Box>
            <Box>
              <Heading size={{ base: "3xl", md: "4xl" }} color="#b18c24">20</Heading>
              <Text mt={3} fontWeight="800">Romanian members</Text>
              <Text mt={2} color="#c7c0ae" lineHeight="1.6">Readers sharing shelves across Bucharest, Cluj, Iasi, Brasov, and beyond.</Text>
            </Box>
            <Box>
              <Heading size={{ base: "3xl", md: "4xl" }} color="#b18c24">1 tree</Heading>
              <Text mt={3} fontWeight="800">for every 10 books sold</Text>
              <Text mt={2} color="#c7c0ae" lineHeight="1.6">BookNook supports 1% for the Planet and verified reforestation partners.</Text>
            </Box>
          </SimpleGrid>
        </Box>

        <Flex mb={5} justify="space-between" align="end" gap={4}>
          <Box>
            <Text fontSize="xs" textTransform="uppercase" letterSpacing="0.14em" color="var(--brand-dark)" fontWeight="900">Fresh from the shelves</Text>
            <Heading size="xl" mt={2}>Recently listed</Heading>
          </Box>
          <Button asChild variant="outline" size="sm"><Link href="/search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" /><path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            View all books
          </Link></Button>
        </Flex>
        <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} gap={4} pb={16}>
          {listings.map((listing) => {
            const title = titles[listing.titleId];
            return (
              <Link key={listing.id} href={`/listings/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <Box className="book-card" p={4} borderRadius="6px" bg="var(--panel)" border="1px solid var(--line)">
                  <Box className="book-cover" h="260px" borderRadius="3px" backgroundImage={`url(${title?.coverImage})`} backgroundSize="cover" backgroundPosition="center" />
                  <Text mt={4} fontWeight="800">{title?.title}</Text>
                  <Text fontSize="sm" color="var(--muted)">{listing.condition} · {listing.format}</Text>
                  <Text mt={3} fontWeight="800">{(listing.priceMinor / 100).toFixed(2)} lei</Text>
                </Box>
              </Link>
            );
          })}
        </SimpleGrid>
      </Container>
    </Box>
  );
}
