import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Areas
  const areaNames = [
    "Peelamedu", "Saravanampatti", "Gandhipuram", "RS Puram",
    "Saibaba Colony", "Singanallur", "Ganapathy", "Koundampalayam",
    "Sitra", "Chinniyampalayam", "Ukkadam", "Sundarapuram",
    "Eachanari", "Keeranatham",
  ];
  for (const name of areaNames) {
    await prisma.area.upsert({ where: { name }, create: { name }, update: {} });
  }

  // Colleges
  const colleges = [
    { name: "PSG College of Technology", latitude: 11.0168, longitude: 76.9558, area: "Peelamedu" },
    { name: "Coimbatore Institute of Technology", latitude: 11.0250, longitude: 76.9800, area: "Peelamedu" },
    { name: "Kumaraguru College of Technology", latitude: 11.0139, longitude: 76.9366, area: "Saravanampatti" },
    { name: "Sri Krishna College", latitude: 11.0168, longitude: 76.9558, area: "Saravanampatti" },
    { name: "Amrita Vishwa Vidyapeetham", latitude: 10.9007, longitude: 76.9035, area: "Eachanari" },
    { name: "Karunya University", latitude: 10.9138, longitude: 76.9200, area: "Keeranatham" },
  ];
  for (const c of colleges) {
    await prisma.college.upsert({ where: { name: c.name }, create: c, update: {} });
  }

  // Amenities
  const amenityNames = ["WiFi", "Food Included", "AC", "Laundry", "Parking", "Security", "Attached Bathroom", "TV", "Gym", "CCTV"];
  for (const name of amenityNames) {
    await prisma.amenity.upsert({ where: { name }, create: { name }, update: {} });
  }

  // Admin
  const adminPass = await bcrypt.hash("Admin@123", 12);
  await prisma.user.upsert({
    where: { email: "admin@smartstay.in" },
    create: { email: "admin@smartstay.in", password: adminPass, role: "ADMIN", isEmailVerified: true },
    update: { password: adminPass, isEmailVerified: true },
  });

  // Owner user
  const ownerPass = await bcrypt.hash("Owner@123", 12);
  const ownerUser = await prisma.user.upsert({
    where: { email: "owner@smartstay.in" },
    create: {
      email: "owner@smartstay.in",
      password: ownerPass,
      role: "OWNER",
      isEmailVerified: true,
      ownerProfile: {
        create: { name: "Rajesh Kumar", phone: "9876543210", isVerified: true },
      },
    },
    update: { password: ownerPass, isEmailVerified: true },
    include: { ownerProfile: true },
  });

  // Ensure ownerProfile exists
  let owner = ownerUser.ownerProfile;
  if (!owner) {
    owner = await prisma.ownerProfile.create({
      data: { userId: ownerUser.id, name: "Rajesh Kumar", phone: "9876543210", isVerified: true },
    });
  }

  // Fetch refs
  const areas = Object.fromEntries(
    (await prisma.area.findMany()).map((a) => [a.name, a.id])
  );
  const collegesMap = Object.fromEntries(
    (await prisma.college.findMany()).map((c) => [c.name, c.id])
  );
  const amenitiesMap = Object.fromEntries(
    (await prisma.amenity.findMany()).map((a) => [a.name, a.id])
  );

  const properties = [
    {
      name: "Sri Lakshmi Ladies Hostel",
      description: "A safe and comfortable hostel exclusively for girls near PSG Tech. Features 24/7 security, home-cooked food, and high-speed WiFi. Clean rooms with attached bathrooms available.",
      type: "HOSTEL" as const,
      gender: "GIRLS" as const,
      area: "Peelamedu",
      college: "PSG College of Technology",
      address: "14, Avinashi Road, Peelamedu, Coimbatore - 641004",
      latitude: 11.0175, longitude: 76.9572,
      distanceFromCollege: 0.5,
      images: [
        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80",
        "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80",
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
      ],
      avgRating: 4.5, totalReviews: 38,
      amenities: ["WiFi", "Food Included", "Security", "CCTV", "Laundry"],
      rooms: [
        { roomNumber: "101", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 8500, securityDeposit: 17000, isAC: true, hasAttachedBath: true },
        { roomNumber: "102", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 1, pricePerMonth: 5500, securityDeposit: 11000, isAC: false, hasAttachedBath: false },
        { roomNumber: "103", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 2, pricePerMonth: 4000, securityDeposit: 8000, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Comfort Zone PG for Boys",
      description: "Well-maintained PG accommodation for male students near PSG and CIT. Provides nutritious meals, fast internet, and a peaceful study environment. Walking distance to PSG Tech.",
      type: "PG" as const,
      gender: "BOYS" as const,
      area: "Peelamedu",
      college: "PSG College of Technology",
      address: "7, Nanjundapuram Road, Peelamedu, Coimbatore - 641004",
      latitude: 11.0180, longitude: 76.9560,
      distanceFromCollege: 0.8,
      images: [
        "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&q=80",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
      ],
      avgRating: 4.2, totalReviews: 52,
      amenities: ["WiFi", "Food Included", "Parking", "Laundry", "TV"],
      rooms: [
        { roomNumber: "A1", type: "SINGLE" as const, totalBeds: 1, availableBeds: 0, pricePerMonth: 7500, securityDeposit: 15000, isAC: true, hasAttachedBath: true },
        { roomNumber: "A2", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 5000, securityDeposit: 10000, isAC: false, hasAttachedBath: false },
        { roomNumber: "A3", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 1, pricePerMonth: 3800, securityDeposit: 7600, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "KCT Student Residency",
      description: "Premium co-ed hostel designed for KCT students. Modern infrastructure, air-conditioned rooms, gym facility, and high-speed internet. Best-in-class amenities at affordable prices.",
      type: "HOSTEL" as const,
      gender: "CO_ED" as const,
      area: "Saravanampatti",
      college: "Kumaraguru College of Technology",
      address: "23, Arasur Road, Saravanampatti, Coimbatore - 641035",
      latitude: 11.0145, longitude: 76.9380,
      distanceFromCollege: 0.3,
      images: [
        "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
        "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80",
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
      ],
      avgRating: 4.7, totalReviews: 75,
      amenities: ["WiFi", "Food Included", "AC", "Gym", "Security", "CCTV", "Laundry", "Parking"],
      rooms: [
        { roomNumber: "101", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 9000, securityDeposit: 18000, isAC: true, hasAttachedBath: true },
        { roomNumber: "201", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 1, pricePerMonth: 6500, securityDeposit: 13000, isAC: true, hasAttachedBath: true },
        { roomNumber: "301", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 3, pricePerMonth: 4500, securityDeposit: 9000, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Green Valley Girls PG",
      description: "Homely PG accommodation for girls near KCT and Sri Krishna College. Vegetarian food provided, warden on-site 24/7. Peaceful environment ideal for focused studies.",
      type: "PG" as const,
      gender: "GIRLS" as const,
      area: "Saravanampatti",
      college: "Kumaraguru College of Technology",
      address: "45, Sathy Road, Saravanampatti, Coimbatore - 641035",
      latitude: 11.0155, longitude: 76.9395,
      distanceFromCollege: 0.6,
      images: [
        "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80",
        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80",
        "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&q=80",
      ],
      avgRating: 4.3, totalReviews: 44,
      amenities: ["WiFi", "Food Included", "Security", "Laundry", "CCTV"],
      rooms: [
        { roomNumber: "G1", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 1, pricePerMonth: 5200, securityDeposit: 10400, isAC: false, hasAttachedBath: false },
        { roomNumber: "G2", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 2, pricePerMonth: 3900, securityDeposit: 7800, isAC: false, hasAttachedBath: false },
        { roomNumber: "G3", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 7800, securityDeposit: 15600, isAC: true, hasAttachedBath: true },
      ],
    },
    {
      name: "City Center Co-Living",
      description: "Modern co-living space in the heart of Gandhipuram. Perfect for working professionals and students who want a vibrant community. High-speed WiFi, co-working space, and fully furnished rooms.",
      type: "CO_LIVING" as const,
      gender: "CO_ED" as const,
      area: "Gandhipuram",
      college: null,
      address: "12, Cross Cut Road, Gandhipuram, Coimbatore - 641012",
      latitude: 11.0016, longitude: 76.9610,
      distanceFromCollege: null,
      images: [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
      ],
      avgRating: 4.6, totalReviews: 91,
      amenities: ["WiFi", "AC", "Gym", "Laundry", "Parking", "TV", "Security"],
      rooms: [
        { roomNumber: "S1", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 12000, securityDeposit: 24000, isAC: true, hasAttachedBath: true },
        { roomNumber: "S2", type: "SINGLE" as const, totalBeds: 1, availableBeds: 0, pricePerMonth: 10000, securityDeposit: 20000, isAC: true, hasAttachedBath: false },
        { roomNumber: "D1", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 7500, securityDeposit: 15000, isAC: true, hasAttachedBath: true },
      ],
    },
    {
      name: "RS Puram Boys Hostel",
      description: "Budget-friendly boys hostel in the prime residential area of RS Puram. Well-connected to all major colleges and city center. Clean rooms with common mess and study hall.",
      type: "HOSTEL" as const,
      gender: "BOYS" as const,
      area: "RS Puram",
      college: null,
      address: "8, Oppanakara Street, RS Puram, Coimbatore - 641002",
      latitude: 11.0068, longitude: 76.9518,
      distanceFromCollege: null,
      images: [
        "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
        "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80",
        "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&q=80",
      ],
      avgRating: 3.9, totalReviews: 27,
      amenities: ["WiFi", "Food Included", "Security", "TV"],
      rooms: [
        { roomNumber: "B1", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 4500, securityDeposit: 9000, isAC: false, hasAttachedBath: false },
        { roomNumber: "B2", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 3, pricePerMonth: 3500, securityDeposit: 7000, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Amrita Nivas Girls Hostel",
      description: "Premium girls hostel adjacent to Amrita Vishwa Vidyapeetham campus. AC rooms, hygienic food, CCTV surveillance, and in-house gym. Shuttle service to campus available.",
      type: "HOSTEL" as const,
      gender: "GIRLS" as const,
      area: "Eachanari",
      college: "Amrita Vishwa Vidyapeetham",
      address: "Near Amrita Campus, Eachanari, Coimbatore - 641112",
      latitude: 10.9020, longitude: 76.9045,
      distanceFromCollege: 0.2,
      images: [
        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80",
        "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
      ],
      avgRating: 4.8, totalReviews: 112,
      amenities: ["WiFi", "Food Included", "AC", "Gym", "Security", "CCTV", "Laundry", "Attached Bathroom"],
      rooms: [
        { roomNumber: "A101", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 11000, securityDeposit: 22000, isAC: true, hasAttachedBath: true },
        { roomNumber: "A201", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 7500, securityDeposit: 15000, isAC: true, hasAttachedBath: true },
        { roomNumber: "A301", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 1, pricePerMonth: 5500, securityDeposit: 11000, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Karunya Student Home",
      description: "Cozy PG near Karunya University campus. Homely atmosphere with vegetarian and non-vegetarian food options. Close-knit community of students from various departments.",
      type: "PG" as const,
      gender: "CO_ED" as const,
      area: "Keeranatham",
      college: "Karunya University",
      address: "Siruvani Main Road, Keeranatham, Coimbatore - 641114",
      latitude: 10.9150, longitude: 76.9215,
      distanceFromCollege: 0.4,
      images: [
        "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
        "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&q=80",
      ],
      avgRating: 4.4, totalReviews: 63,
      amenities: ["WiFi", "Food Included", "Parking", "Security", "TV", "Laundry"],
      rooms: [
        { roomNumber: "K1", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 8000, securityDeposit: 16000, isAC: true, hasAttachedBath: true },
        { roomNumber: "K2", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 1, pricePerMonth: 5500, securityDeposit: 11000, isAC: false, hasAttachedBath: false },
        { roomNumber: "K3", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 2, pricePerMonth: 4200, securityDeposit: 8400, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Saibaba Colony Luxury PG",
      description: "Upscale PG in the serene Saibaba Colony neighbourhood. Semi-furnished rooms with ample natural light, modular kitchen access, and 24/7 power backup. Ideal for students wanting premium comfort.",
      type: "PG" as const,
      gender: "CO_ED" as const,
      area: "Saibaba Colony",
      college: null,
      address: "56, 6th Street, Saibaba Colony, Coimbatore - 641011",
      latitude: 11.0098, longitude: 76.9455,
      distanceFromCollege: null,
      images: [
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
        "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800&q=80",
      ],
      avgRating: 4.5, totalReviews: 48,
      amenities: ["WiFi", "AC", "Laundry", "Parking", "Security", "CCTV", "TV"],
      rooms: [
        { roomNumber: "P1", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 13000, securityDeposit: 26000, isAC: true, hasAttachedBath: true },
        { roomNumber: "P2", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 8500, securityDeposit: 17000, isAC: true, hasAttachedBath: true },
      ],
    },
    {
      name: "Singanallur Budget Hostel",
      description: "Affordable hostel for boys in Singanallur with all basic amenities. Tidy rooms, regular housekeeping, and good mess food. Well connected by bus to PSG, CIT, and city centre.",
      type: "HOSTEL" as const,
      gender: "BOYS" as const,
      area: "Singanallur",
      college: null,
      address: "18, Singanallur Main Road, Coimbatore - 641005",
      latitude: 10.9962, longitude: 77.0005,
      distanceFromCollege: null,
      images: [
        "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&q=80",
        "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80",
        "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
      ],
      avgRating: 3.8, totalReviews: 19,
      amenities: ["WiFi", "Food Included", "Security"],
      rooms: [
        { roomNumber: "R1", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 2, pricePerMonth: 3200, securityDeposit: 6400, isAC: false, hasAttachedBath: false },
        { roomNumber: "R2", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 1, pricePerMonth: 4000, securityDeposit: 8000, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Ganapathy Girls Residency",
      description: "Well-structured girls PG in Ganapathy. Spacious rooms, CCTV cameras on all floors, in-house warden, and vegetarian food. Shuttle available to Peelamedu colleges.",
      type: "PG" as const,
      gender: "GIRLS" as const,
      area: "Ganapathy",
      college: null,
      address: "33, Ganapathy Main Road, Coimbatore - 641006",
      latitude: 11.0330, longitude: 76.9680,
      distanceFromCollege: null,
      images: [
        "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80",
        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80",
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
      ],
      avgRating: 4.1, totalReviews: 31,
      amenities: ["WiFi", "Food Included", "Security", "CCTV", "Laundry", "TV"],
      rooms: [
        { roomNumber: "F1", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 1, pricePerMonth: 5000, securityDeposit: 10000, isAC: false, hasAttachedBath: false },
        { roomNumber: "F2", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 3, pricePerMonth: 3700, securityDeposit: 7400, isAC: false, hasAttachedBath: false },
        { roomNumber: "F3", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 7200, securityDeposit: 14400, isAC: true, hasAttachedBath: true },
      ],
    },
    {
      name: "Ukkadam Smart Stay PG",
      description: "Modern PG in Ukkadam offering smart-home features — keycard entry, app-controlled AC, and 24/7 CCTV. Great connectivity to Gandhipuram and all major colleges via bus.",
      type: "PG" as const,
      gender: "CO_ED" as const,
      area: "Ukkadam",
      college: null,
      address: "9, Pollachi Road, Ukkadam, Coimbatore - 641001",
      latitude: 10.9862, longitude: 76.9637,
      distanceFromCollege: null,
      images: [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
        "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
      ],
      avgRating: 4.0, totalReviews: 22,
      amenities: ["WiFi", "AC", "Security", "CCTV", "Parking", "TV"],
      rooms: [
        { roomNumber: "U1", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 9500, securityDeposit: 19000, isAC: true, hasAttachedBath: true },
        { roomNumber: "U2", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 6000, securityDeposit: 12000, isAC: true, hasAttachedBath: false },
      ],
    },
  ];

  for (const prop of properties) {
    const existing = await prisma.property.findFirst({ where: { name: prop.name } });
    if (existing) continue;

    const { amenities: amenityList, rooms, college, area: _area, ...propData } = prop;

    const created = await prisma.property.create({
      data: {
        ...propData,
        ownerId: owner.id,
        areaId: areas[prop.area],
        collegeId: college ? collegesMap[college] : null,
        isApproved: true,
        isActive: true,
        amenities: {
          create: amenityList
            .filter((n) => amenitiesMap[n])
            .map((n) => ({ amenityId: amenitiesMap[n] })),
        },
        rooms: {
          create: rooms,
        },
      },
    });

    console.log(`Created: ${created.name}`);
  }

  // Pending properties for admin approval demo
  const pendingProperties = [
    {
      name: "Sundarapuram Boys PG",
      description: "New PG for boys in Sundarapuram with modern amenities. Spacious rooms, 24/7 security, and homely food.",
      type: "PG" as const,
      gender: "BOYS" as const,
      area: "Sundarapuram",
      college: null,
      address: "15, Sundarapuram Main Road, Coimbatore - 641024",
      latitude: 11.0210, longitude: 76.9340,
      distanceFromCollege: null,
      images: ["https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&q=80"],
      avgRating: 0, totalReviews: 0,
      amenities: ["WiFi", "Food Included", "Security"],
      rooms: [
        { roomNumber: "1", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 4800, securityDeposit: 9600, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Koundampalayam Girls Hostel",
      description: "Girls hostel near Koundampalayam with strict warden supervision, home food, and good connectivity to colleges.",
      type: "HOSTEL" as const,
      gender: "GIRLS" as const,
      area: "Koundampalayam",
      college: null,
      address: "22, Koundampalayam Road, Coimbatore - 641030",
      latitude: 11.0390, longitude: 76.9720,
      distanceFromCollege: null,
      images: ["https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80"],
      avgRating: 0, totalReviews: 0,
      amenities: ["WiFi", "Food Included", "Security", "CCTV"],
      rooms: [
        { roomNumber: "1", type: "TRIPLE" as const, totalBeds: 3, availableBeds: 3, pricePerMonth: 3600, securityDeposit: 7200, isAC: false, hasAttachedBath: false },
      ],
    },
    {
      name: "Sitra Premium PG",
      description: "Premium PG in Sitra with AC rooms, attached bathrooms, and high-speed fiber internet. Near major tech parks and colleges.",
      type: "PG" as const,
      gender: "BOYS" as const,
      area: "Sitra",
      college: null,
      address: "8, SIPCOT Road, Sitra, Coimbatore - 641021",
      latitude: 11.0050, longitude: 77.0100,
      distanceFromCollege: null,
      images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80"],
      avgRating: 0, totalReviews: 0,
      amenities: ["WiFi", "AC", "Parking", "Security", "CCTV"],
      rooms: [
        { roomNumber: "1", type: "SINGLE" as const, totalBeds: 1, availableBeds: 1, pricePerMonth: 8000, securityDeposit: 16000, isAC: true, hasAttachedBath: true },
        { roomNumber: "2", type: "DOUBLE" as const, totalBeds: 2, availableBeds: 2, pricePerMonth: 5500, securityDeposit: 11000, isAC: true, hasAttachedBath: false },
      ],
    },
  ];

  for (const prop of pendingProperties) {
    const existing = await prisma.property.findFirst({ where: { name: prop.name } });
    if (existing) continue;

    const { amenities: amenityList, rooms, college, area: _area, ...propData } = prop;

    const created = await prisma.property.create({
      data: {
        ...propData,
        ownerId: owner.id,
        areaId: areas[prop.area],
        collegeId: college ? collegesMap[college] : null,
        isApproved: false,
        isActive: true,
        amenities: {
          create: amenityList.filter((n) => amenitiesMap[n]).map((n) => ({ amenityId: amenitiesMap[n] })),
        },
        rooms: { create: rooms },
      },
    });
    console.log(`Created (pending): ${created.name}`);
  }

  console.log("✅ Seed complete!");
}

main().finally(() => prisma.$disconnect());
