// client/src/types/dtos.ts

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]> | string[];
}

// 🔑 Auth Contracts
export interface LoginCommand {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  fullName: string;
  role: string;
}

export interface RegisterCommand {
  email: string;
  password: string;
  fullName: string;
  userRole?: string;
}

export interface RegisterResponse {
  userId: string;
  message: string;
}

// 👤 User Contracts
export interface UserDto {
  id: string;
  email: string;
  fullName: string;
  userRole: string;
  createdAt: string;
}

export interface UserManagementDto {
  id: string;
  username: string;
  fullName: string;
  email: string;
  address: string;
  userRole: string;
  createdAt: string;
}

export interface UpdateProfileRequest {
  fullName?: string;
  address?: string;
  email?: string;
}

// 🗺️ Domain Contracts
export interface RegionDto {
  id: string;
  name: string;
  nameArabic: string;
  description: string;
  highlights: string[];
  imageUrl?: string;
  geoLocation: GeoLocationDto;
  cities?: CityDto[];
}

export interface CityDto {
  id: string;
  regionId: string;
  regionName?: string;
  regionNameArabic?: string;
  name: string;
  nameArabic: string;
  description: string;
  imageUrl?: string;
  geoLocation: GeoLocationDto;
  places?: PlaceDto[];
}

export interface PlaceDto {
  id: string;
  cityId: string;
  regionId?: string;
  regionName?: string;
  regionNameArabic?: string;
  cityName?: string;
  cityNameArabic?: string;
  name: string;
  nameArabic: string;
  description: string;
  category: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
}

export interface GeoLocationDto {
  latitude: number;
  longitude: number;
}

export interface HotelDto {
  id: string;
  cityId: string;
  cityName?: string;
  name: string;
  nameArabic: string;
  description: string;
  starRating: number;
  address: string;
  phoneNumber: string;
  pricePerNight: number;
  geoLocation: GeoLocationDto;
}

export interface CarRentalDto {
  id: string;
  cityId: string;
  cityName?: string;
  companyName: string;
  companyNameArabic: string;
  description: string;
  address: string;
  phoneNumber: string;
  dailyRateStartingFrom: number;
  hasDriverOption: boolean;
  geoLocation: GeoLocationDto;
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

// 📝 Posts Contracts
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
  hasLiked: boolean; // 🌟 تم تصحيح المسمى ليتوافق مع PostDto.cs
  comments: CommentDto[];
}

export interface CreatePostRequest {
  title: string;
  content: string;
  imageUrl: string;
  regionId?: string | null;
  category?: string | null;
}

export interface UpdatePostRequest {
  title: string;
  content: string;
  imageUrl: string;
  regionId?: string | null;
  category?: string | null;
}

export interface AddCommentRequest {
  text: string;
}


export interface HeroStoryDto {
  id: string;
  title: string;
  description: string;
  accent: string;
  imageUrl?: string | null;
  sortOrder: number;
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

export interface SiteContentDto {
  id: string;
  contentType: "HeroStory" | "SeasonalRecommendation";
  title: string;
  description: string;
  tag?: string | null;
  accent?: string | null;
  imageUrl?: string | null;
  season?: "summer" | "winter" | null;
  regionId?: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export interface FollowStatusDto {
  isFollowing: boolean;
  followers: number;
  following?: number;
}

export interface PostReportDto {
  id: string;
  postId: string;
  postTitle: string;
  postAuthor: string;
  reporterName: string;
  reason: string;
  details?: string | null;
  status: "Pending" | "Reviewed" | "Dismissed";
  createdAt: string;
  reviewedAt?: string | null;
}
