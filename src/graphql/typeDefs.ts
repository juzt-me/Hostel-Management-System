export const typeDefs = `#graphql
  type Area {
    id: String!
    name: String!
    city: String!
  }

  type College {
    id: String!
    name: String!
    area: String!
  }

  type Amenity {
    id: String!
    name: String!
    icon: String
  }

  type Room {
    id: String!
    roomNumber: String!
    type: String!
    totalBeds: Int!
    availableBeds: Int!
    pricePerMonth: Float!
    securityDeposit: Float!
    isAC: Boolean!
    hasAttachedBath: Boolean!
    isAvailable: Boolean!
  }

  type Property {
    id: String!
    name: String!
    description: String!
    type: String!
    gender: String!
    address: String!
    latitude: Float!
    longitude: Float!
    distanceFromCollege: Float
    images: [String!]!
    videos: [String!]!
    isApproved: Boolean!
    avgRating: Float!
    totalReviews: Int!
    area: Area!
    college: College
    rooms: [Room!]!
    amenities: [Amenity!]!
    createdAt: String!
  }

  type PropertyPage {
    properties: [Property!]!
    total: Int!
    page: Int!
    totalPages: Int!
  }

  type ReviewUser {
    name: String
    profilePicture: String
  }

  type Review {
    id: String!
    overallRating: Int!
    foodRating: Int
    cleanlinessRating: Int
    securityRating: Int
    wifiRating: Int
    staffRating: Int
    roomRating: Int
    comment: String
    user: ReviewUser!
    createdAt: String!
  }

  type Booking {
    id: String!
    propertyId: String!
    roomId: String!
    checkInDate: String!
    durationMonths: Int!
    grandTotal: Float!
    status: String!
    property: Property
    room: Room
  }

  type WishlistItem {
    id: String!
    property: Property!
  }

  type Wishlist {
    id: String!
    items: [WishlistItem!]!
  }

  input PropertyFiltersInput {
    type: String
    gender: String
    areaId: String
    collegeId: String
    minPrice: Float
    maxPrice: Float
    amenities: [String]
    sortBy: String
    search: String
    page: Int
    limit: Int
  }

  type Query {
    getProperties(filters: PropertyFiltersInput): PropertyPage!
    getPropertyById(id: String!): Property
    getBookings: [Booking!]!
    getWishlist: Wishlist
    getReviews(propertyId: String!): [Review!]!
    getAreas: [Area!]!
    getColleges: [College!]!
    getAmenities: [Amenity!]!
  }

  type MutationResult {
    success: Boolean!
    message: String
  }

  type Mutation {
    createBooking(propertyId: String!, roomId: String!, checkInDate: String!, durationMonths: Int!): MutationResult!
    cancelBooking(bookingId: String!): MutationResult!
    createReview(propertyId: String!, overallRating: Int!, comment: String): MutationResult!
    addToWishlist(propertyId: String!): MutationResult!
    removeFromWishlist(propertyId: String!): MutationResult!
  }
`;
