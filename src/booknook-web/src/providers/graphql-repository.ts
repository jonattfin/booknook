import type {
  AuthPayload,
  BookTitle,
  Library,
  Listing,
  ListingSearchPage,
  MarketplaceMetric,
  Member,
  Order,
} from "@/types";

const graphqlUrl = process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "/graphql";

async function graphql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const token = typeof window === "undefined" ? null : window.localStorage.getItem("booknook.authToken");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(graphqlUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) throw new Error(`GraphQL request failed: ${response.status}`);
  const result = await response.json() as { data?: T; errors?: Array<{ message: string }> };
  if (result.errors?.length) throw new Error(result.errors.map((error) => error.message).join("; "));
  if (!result.data) throw new Error("GraphQL response contained no data.");
  return result.data;
}

export const graphqlRepository = {
  async register(input: { username: string; password: string; displayName: string; email?: string }): Promise<AuthPayload> {
    const data = await graphql<{ register: AuthPayload }>(
      `mutation($input: RegisterInput!) { register(input: $input) { token member { id name email role status storefrontName salesCount purchaseCount rating avatarUrl location bio } library { id memberId name description createdAt listings { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } } } }`,
      { input },
    );
    window.localStorage.setItem("booknook.authToken", data.register.token);
    return data.register;
  },
  async login(input: { username: string; password: string }): Promise<AuthPayload> {
    const data = await graphql<{ login: AuthPayload }>(
      `mutation($input: LoginInput!) { login(input: $input) { token member { id name email role status storefrontName salesCount purchaseCount rating avatarUrl location bio } library { id memberId name description createdAt listings { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } } } }`,
      { input },
    );
    window.localStorage.setItem("booknook.authToken", data.login.token);
    return data.login;
  },
  async logout(): Promise<void> {
    await graphql<{ logout: boolean }>(`mutation { logout }`).catch(() => undefined);
    window.localStorage.removeItem("booknook.authToken");
  },
  async getMyLibrary(): Promise<Library> {
    const data = await graphql<{ myLibrary: Library }>(
      `query { myLibrary { id memberId name description createdAt listings { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } } }`,
    );
    return data.myLibrary;
  },
  async getMemberLibrary(memberId: string): Promise<Library> {
    const data = await graphql<{ memberLibrary: Library }>(
      `query($id: String!) { memberLibrary(id: $id) { id memberId name description createdAt listings { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } } }`,
      { id: memberId },
    );
    return data.memberLibrary;
  },
  async getMe(): Promise<Member> {
    const data = await graphql<{ me: Member }>(`query { me { id name email role status storefrontName salesCount purchaseCount rating avatarUrl location bio } }`);
    return data.me;
  },
  async getMember(id: string): Promise<Member | null> {
    const data = await graphql<{ member: Member | null }>(`query($id: String!) { member(id: $id) { id name email role status storefrontName salesCount purchaseCount rating avatarUrl location bio } }`, { id });
    return data.member;
  },
  async getMembers(input: { limit?: number; after?: string } = {}) {
    const limit = input.limit ?? 20;
    const data = await graphql<{ members: { nodes: Member[]; totalCount: number; pageInfo: { hasNextPage: boolean; endCursor: string } } }>(
      `query($first: Int!, $after: String) { members(first: $first, after: $after) { nodes { id name email role status storefrontName salesCount purchaseCount rating avatarUrl location bio } totalCount pageInfo { hasNextPage endCursor } } }`,
      { first: limit, after: input.after ?? null },
    );
    return { items: data.members.nodes, totalCount: data.members.totalCount, limit, offset: 0, hasNextPage: data.members.pageInfo.hasNextPage, endCursor: data.members.pageInfo.endCursor };
  },
  async searchListings(input: { query?: string; condition?: string; format?: string; limit?: number; offset?: number; after?: string } = {}): Promise<ListingSearchPage> {
    const limit = input.limit ?? 20;
    const offset = input.offset ?? 0;
    const data = await graphql<{ searchListings: { nodes: Listing[]; totalCount: number; pageInfo: { hasNextPage: boolean; endCursor: string } } }>(
      `query($input: SearchListingsInput, $first: Int!, $after: String) { searchListings(input: $input, first: $first, after: $after) { nodes { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } totalCount pageInfo { hasNextPage endCursor } } }`,
      { input: { query: input.query, condition: input.condition, format: input.format }, first: limit, after: input.after ?? null },
    );
    return { items: data.searchListings.nodes, totalCount: data.searchListings.totalCount, limit, offset, hasNextPage: data.searchListings.pageInfo.hasNextPage, endCursor: data.searchListings.pageInfo.endCursor };
  },
  async getListing(id: string): Promise<Listing | null> {
    const data = await graphql<{ listing: Listing | null }>(`query($id: String!) { listing(id: $id) { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } }`, { id });
    return data.listing;
  },
  async getBookTitle(id: string): Promise<BookTitle | null> {
    const data = await graphql<{ title: BookTitle | null }>(
      `query($id: String!) { title(id: $id) { id isbn title authors publisher language publicationYear coverColor coverImage summary activeListingCount } }`,
      { id },
    );
    return data.title;
  },
  async getMemberListings(memberId: string, input: { limit?: number; offset?: number; after?: string } = {}): Promise<ListingSearchPage> {
    const limit = input.limit ?? 12;
    const offset = input.offset ?? 0;
    const data = await graphql<{ memberListings: { nodes: Listing[]; totalCount: number; pageInfo: { hasNextPage: boolean; endCursor: string } } }>(
      `query($memberId: String!, $first: Int!, $after: String) { memberListings(memberId: $memberId, first: $first, after: $after) { nodes { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } totalCount pageInfo { hasNextPage endCursor } } }`,
      { memberId, first: limit, after: input.after ?? null },
    );
    return { items: data.memberListings.nodes, totalCount: data.memberListings.totalCount, limit, offset, hasNextPage: data.memberListings.pageInfo.hasNextPage, endCursor: data.memberListings.pageInfo.endCursor };
  },
  async getMyListings(): Promise<Listing[]> {
    const data = await graphql<{ myListings: Listing[] }>(`query { myListings { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } }`);
    return data.myListings;
  },
  async getMyFavorites(): Promise<Listing[]> {
    const data = await graphql<{ myFavorites: Listing[] }>(`query { myFavorites { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } }`);
    return data.myFavorites;
  },
  async getMyOrders(): Promise<Order[]> {
    const data = await graphql<{ myOrders: Order[] }>(`query { myOrders { id buyerId sellerId listingId listingTitleSnapshot itemSubtotalMinor shippingMinor totalMinor currency status paymentReference trackingNumber carrier createdAt } }`);
    return data.myOrders;
  },
  async getSellerOrders(): Promise<Order[]> {
    const data = await graphql<{ sellerOrders: Order[] }>(`query { sellerOrders { id buyerId sellerId listingId listingTitleSnapshot itemSubtotalMinor shippingMinor totalMinor currency status paymentReference trackingNumber carrier createdAt } }`);
    return data.sellerOrders;
  },
  async getAdminMetrics(): Promise<MarketplaceMetric[]> {
    const data = await graphql<{ adminMetrics: MarketplaceMetric[] }>(
      `query { adminMetrics { period activeMembers activeListings completedSales checkoutConversion paymentFailurePercent disputePercent } }`,
    );
    return data.adminMetrics;
  },
  async getCart() {
    const data = await graphql<{ cart: { id: string; items: Listing[]; itemCount: number; subtotalMinor: number; currency: string } }>(
      `query { cart { id items { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } itemCount subtotalMinor currency } }`,
    );
    return data.cart;
  },
  async addToCart(listingId: string) {
    const data = await graphql<{ addToCart: { itemCount: number } }>(
      `mutation($input: AddToCartInput!) { addToCart(input: $input) { itemCount } }`,
      { input: { listingId } },
    );
    return data.addToCart;
  },
  async removeFromCart(listingId: string) {
    const data = await graphql<{ removeFromCart: { itemCount: number } }>(
      `mutation($input: RemoveFromCartInput!) { removeFromCart(input: $input) { itemCount } }`,
      { input: { listingId } },
    );
    return data.removeFromCart;
  },
  async clearCart() {
    const data = await graphql<{ clearCart: { itemCount: number } }>(
      `mutation { clearCart { itemCount } }`,
    );
    return data.clearCart;
  },
  async followMember(memberId: string) {
    const data = await graphql<{ followMember: Member }>(
      `mutation($input: FollowMemberInput!) { followMember(input: $input) { id name } }`,
      { input: { memberId } },
    );
    return data.followMember;
  },
  async unfollowMember(memberId: string) {
    const data = await graphql<{ unfollowMember: Member }>(
      `mutation($input: FollowMemberInput!) { unfollowMember(input: $input) { id name } }`,
      { input: { memberId } },
    );
    return data.unfollowMember;
  },
  async updateProfile(input: { displayName: string; email: string; storefrontName: string }) {
    const data = await graphql<{ updateProfile: Member }>(
      `mutation($input: UpdateProfileInput!) { updateProfile(input: $input) { id name email role status storefrontName salesCount purchaseCount rating avatarUrl location bio } }`,
      { input },
    );
    return data.updateProfile;
  },
  async createListing(input: { isbn: string; title: string; format: Listing["format"]; condition: Listing["condition"]; description: string; priceMinor: number; shippingMinor: number; imageUrls?: string[] }): Promise<Listing> {
    const data = await graphql<{ createListing: Listing }>(
      `mutation($input: CreateListingInput!) { createListing(input: $input) { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } }`,
      { input: { ...input, currency: "RON", imageCount: input.imageUrls?.length ?? 1 } },
    );
    return data.createListing;
  },
  async updateListing(input: { listingId: string; format?: Listing["format"]; condition?: Listing["condition"]; description?: string; priceMinor?: number; shippingMinor?: number; imageUrls?: string[] }): Promise<Listing> {
    const data = await graphql<{ updateListing: Listing }>(
      `mutation($input: UpdateListingInput!) { updateListing(input: $input) { id titleId sellerId format condition status description defects priceMinor currency shippingMinor imageCount imageUrls createdAt } }`,
      { input },
    );
    return data.updateListing;
  },
};
