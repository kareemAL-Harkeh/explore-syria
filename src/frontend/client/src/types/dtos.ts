// Shared API contracts. Keep in sync with the backend DTOs (see src/docs/API-CONTRACTS.md).
// The API serialises property names in camelCase.

export interface GeoLocationDto {
  latitude: number;
  longitude: number;
}

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface RegionDto {
  id: string;
  name: string;
  nameArabic: string;
  description: string;
  highlights: string[];
  imageUrl?: string | null;
  geoLocation: GeoLocationDto;
  cities?: CityDto[];
}

export interface CityDto {
  id: string;
  regionId: string;
  regionName?: string | null;
  regionNameArabic?: string | null;
  name: string;
  nameArabic: string;
  description: string;
  imageUrl?: string | null;
  geoLocation: GeoLocationDto;
  places?: PlaceDto[];
}

export interface PlaceDto {
  id: string;
  cityId: string;
  regionId?: string | null;
  regionName?: string | null;
  regionNameArabic?: string | null;
  cityName?: string | null;
  cityNameArabic?: string | null;
  name: string;
  nameArabic: string;
  description: string;
  category: string;
  imageUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  /** City centre, used by maps when the place has no coordinates of its own. */
  cityLatitude?: number | null;
  cityLongitude?: number | null;
}

export interface HotelDto {
  id: string;
  cityId: string;
  cityName?: string | null;
  name: string;
  nameArabic: string;
  description: string;
  starRating: number;
  address: string;
  phoneNumber: string;
  pricePerNight: number;
  imageUrl?: string | null;
  geoLocation: GeoLocationDto;
}

export interface CarRentalDto {
  id: string;
  cityId: string;
  cityName?: string | null;
  companyName: string;
  companyNameArabic: string;
  description: string;
  address: string;
  phoneNumber: string;
  dailyRateStartingFrom: number;
  hasDriverOption: boolean;
  geoLocation: GeoLocationDto;
}

export interface CommentDto {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface PostDto {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  authorId: string;
  authorName: string;
  regionId?: string | null;
  regionName?: string | null;
  category?: string | null;
  createdAt: string;
  likesCount: number;
  hasLiked: boolean;
  comments: CommentDto[];
}

export interface UserManagementDto {
  id: string;
  username: string;
  fullName: string;
  email: string;
  address: string;
  role: string;
  createdAt: string;
}

export interface PostReportDto {
  id: string;
  postId: string;
  postTitle: string;
  postAuthor: string;
  reporterName: string;
  reason: string;
  details?: string | null;
  status: "Pending" | "Reviewed" | "Dismissed" | string;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface SiteContentDto {
  id: string;
  title: string;
  description: string;
  tag?: string | null;
  imageUrl?: string | null;
  season: "summer" | "winter";
  regionId?: string | null;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SeasonalRecommendationDto {
  id: string;
  name: string;
  description: string;
  tag?: string | null;
  imageUrl?: string | null;
  regionId?: string | null;
  sortOrder: number;
}

/** Response of GET /users/{id} and GET /auth/me. */
export interface UserProfileDto {
  id: string;
  email: string;
  fullName: string;
  userRole: string;
  createdAt: string;
  /** Only returned for the account owner and admins. */
  address?: string | null;
  username?: string | null;
}

export interface UpdateProfileRequest {
  fullName?: string | null;
  address?: string | null;
  email?: string | null;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  imageUrl: string;
  regionId?: string | null;
  category?: string | null;
}

export type UpdatePostRequest = CreatePostRequest;

export interface AddCommentRequest {
  text: string;
}

// ---- Favorites --------------------------------------------------------------------------

export interface FavoriteIdsDto {
  places: string[];
  hotels: string[];
}

export interface FavoritesDto {
  places: PlaceDto[];
  hotels: HotelDto[];
}

/** The API accepts both "places"/"place" and "hotels"/"hotel". */
export type FavoriteKind = "places" | "hotels";

// ---- Reviews ----------------------------------------------------------------------------

export interface ReviewDto {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment?: string | null;
  imageUrls: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ReviewSummaryDto {
  average: number;
  count: number;
  /** Number of reviews per star, index 0 = 1 star ... index 4 = 5 stars. */
  distribution: number[];
}

export interface ReviewsResponse {
  targetType: string;
  targetId: string;
  summary: ReviewSummaryDto;
  items: ReviewDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  myReview: ReviewDto | null;
}

export interface SaveReviewRequest {
  targetType: FavoriteKind;
  targetId: string;
  rating: number;
  comment?: string | null;
  imageUrls: string[];
}

// ---- Trip planner -----------------------------------------------------------------------

export interface TripSummaryDto {
  id: string;
  title: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  stopCount: number;
  dayCount: number;
}

export interface TripStopDto {
  id: string;
  dayNumber: number;
  sortOrder: number;
  note?: string | null;
  place: PlaceDto;
}

export interface TripDetailDto {
  id: string;
  title: string;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  dayCount: number;
  stops: TripStopDto[];
}

export interface TripStopRequest {
  placeId: string;
  dayNumber: number;
  note?: string | null;
}

// ---- Notifications ----------------------------------------------------------------------

export type NotificationType = "Like" | "Comment" | "Follow";

export interface NotificationDto {
  id: string;
  type: NotificationType;
  actorId: string;
  actorName: string;
  postId?: string | null;
  postTitle?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  items: NotificationDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  unreadCount: number;
}

// ---- Search -----------------------------------------------------------------------------

export type SearchType = "all" | "places" | "cities" | "regions" | "hotels" | "posts";

export interface SearchItemDto {
  type: "place" | "city" | "region" | "hotel" | "post";
  id: string;
  title: string;
  titleArabic: string;
  subtitle?: string | null;
  subtitleArabic?: string | null;
  snippet?: string | null;
  imageUrl?: string | null;
  url: string;
}

export interface SearchResponse {
  query: string;
  type: SearchType;
  counts: { places: number; cities: number; regions: number; hotels: number; posts: number; total: number };
  items: SearchItemDto[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
