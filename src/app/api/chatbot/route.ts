import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Rule-based smart replies when OpenAI key is not set
function getRuleBasedReply(message: string, context: { areas: string[]; colleges: string[] }): string {
  const msg = message.toLowerCase();

  if (msg.includes("girls") && msg.includes("hostel")) {
    return "🏠 We have several Girls Hostels in Coimbatore! Popular options are in Peelamedu and Saravanampatti near PSG and CIT. Prices range from ₹4,000–₹10,000/month. Use the filter 'Girls' on the Browse page to see all listings.";
  }
  if (msg.includes("boys") && msg.includes("hostel")) {
    return "🏠 Boys Hostels are available across all major areas. Singanallur, Ganapathy, and Peelamedu are popular zones. Prices start from ₹3,500/month. Check Browse → Boys filter!";
  }
  if (msg.includes("psg") || msg.includes("psg tech")) {
    return "🎓 For PSG College of Technology, Peelamedu area has the most options — just 0.5–2 km away. Both Boys and Girls PGs are available from ₹4,000/month with food included.";
  }
  if (msg.includes("cit") || msg.includes("coimbatore institute")) {
    return "🎓 Near CIT (Coimbatore Institute of Technology), Peelamedu and Saravanampatti have many hostels. Single/Double sharing rooms from ₹4,500/month.";
  }
  if (msg.includes("kct") || msg.includes("kumaraguru")) {
    return "🎓 Near KCT (Kumaraguru College), Saravanampatti area has excellent PG options. Budget-friendly rooms from ₹3,500–₹7,000/month with WiFi and food.";
  }
  if (msg.includes("amrita")) {
    return "🎓 Near Amrita Vishwa Vidyapeetham, Eachanari area has PGs and Hostels. Distance is 0.5–3 km. Prices from ₹4,000/month.";
  }
  if (msg.includes("karunya")) {
    return "🎓 Near Karunya University, Keeranatham area has several options. Rooms from ₹3,500/month with food and laundry facilities.";
  }
  if ((msg.includes("under") || msg.includes("below") || msg.includes("budget")) && (msg.includes("5000") || msg.includes("₹5000"))) {
    return "💰 Under ₹5,000/month options are available in areas like Ganapathy, Singanallur, and Ukkadam. These are mostly Triple sharing Non-AC rooms. Use the Price filter on Browse page!";
  }
  if ((msg.includes("under") || msg.includes("below")) && (msg.includes("7000") || msg.includes("₹7000"))) {
    return "💰 Under ₹7,000/month you can get Double sharing AC rooms with food in Peelamedu, Saravanampatti, or Gandhipuram. Great value options available!";
  }
  if ((msg.includes("under") || msg.includes("below")) && (msg.includes("8000") || msg.includes("₹8000"))) {
    return "💰 Under ₹8,000/month you can find Single sharing rooms with AC, WiFi, and Food in most areas near colleges. Browse with the price filter set to max ₹8,000!";
  }
  if (msg.includes("wifi")) {
    return "📶 Most PGs and Hostels offer WiFi. Use the 'WiFi' amenity filter on the Browse page to see WiFi-enabled properties. Speeds typically 20–100 Mbps.";
  }
  if (msg.includes("food") || msg.includes("mess")) {
    return "🍽️ Many hostels include food (mess) in the rent. Use the 'Food Included' filter on Browse to find properties with meals. Vegetarian and Non-vegetarian options available.";
  }
  if (msg.includes("ac") || msg.includes("air condition")) {
    return "❄️ AC rooms are available in most premium PGs, typically ₹6,000–₹15,000/month. Use the 'AC' filter on Browse page to find them.";
  }
  if (msg.includes("single") || msg.includes("single sharing")) {
    return "🛏️ Single sharing rooms are available from ₹6,000–₹15,000/month depending on area and amenities. Search on Browse page and select 'Single' room type.";
  }
  if (msg.includes("double") || msg.includes("double sharing")) {
    return "🛏️ Double sharing rooms are very popular and cost ₹4,000–₹8,000/month. Great balance of privacy and affordability!";
  }
  if (msg.includes("peelamedu")) {
    return "📍 Peelamedu is the most popular area — close to PSG Tech, CIT, and major IT companies. Lots of options for Boys and Girls from ₹4,000–₹12,000/month.";
  }
  if (msg.includes("saravanampatti")) {
    return "📍 Saravanampatti has many student-friendly PGs near KCT and Sri Krishna College. Peaceful area with good connectivity. Prices from ₹3,500/month.";
  }
  if (msg.includes("gandhipuram")) {
    return "📍 Gandhipuram is central Coimbatore with excellent transport links. PGs from ₹4,500/month. Great for students who commute.";
  }
  if (msg.includes("security deposit") || msg.includes("deposit")) {
    return "💳 Security deposits are typically 1–2 months' rent. This is fully refundable when you leave. It's shown clearly in the price breakdown before booking.";
  }
  if (msg.includes("cancel") || msg.includes("cancellation")) {
    return "❌ You can cancel bookings from your Dashboard → Bookings. Cancellation policies vary by property. Refunds are processed within 5–7 business days.";
  }
  if (msg.includes("book") || msg.includes("booking")) {
    return "📋 Booking is easy: Browse → View Property → Select Room → Choose Check-in Date → Pay via Razorpay. Your booking is confirmed instantly after payment!";
  }
  if (msg.includes("payment") || msg.includes("pay") || msg.includes("razorpay")) {
    return "💳 We accept UPI, Credit/Debit Cards, Net Banking, and Wallets via Razorpay. All payments are 100% secure. You'll get an instant booking confirmation after payment.";
  }
  if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    return "👋 Hi there! I'm Smart Stay AI. I can help you find Hostels and PGs in Coimbatore. Ask me about areas near your college, budget options, or amenities like WiFi and Food!";
  }
  if (msg.includes("thank")) {
    return "😊 Happy to help! If you need anything else about hostels or PGs in Coimbatore, just ask. Good luck finding your perfect stay!";
  }

  // Default fallback
  const areaList = context.areas.slice(0, 5).join(", ");
  return `🏠 I can help you find Hostels and PGs in Coimbatore! We have properties in ${areaList} and more.\n\nTry asking:\n• "Girls hostel near PSG under ₹7000"\n• "Boys hostel in Saravanampatti"\n• "PG with WiFi and food"\n• "Single sharing AC room"`;
}

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();
    if (!message) return NextResponse.json({ error: "Message required" }, { status: 400 });

    const [areas, colleges] = await Promise.all([
      prisma.area.findMany({ select: { name: true } }),
      prisma.college.findMany({ select: { name: true, area: true } }),
    ]);

    const context = {
      areas: areas.map((a) => a.name),
      colleges: colleges.map((c) => c.name),
    };

    // Use OpenAI if key is configured, otherwise use smart rule-based replies
    const hasOpenAI = process.env.OPENAI_API_KEY &&
      process.env.OPENAI_API_KEY !== "sk-xxxxxxxxxxxx" &&
      process.env.OPENAI_API_KEY.startsWith("sk-");

    if (hasOpenAI) {
      const { default: OpenAI } = await import("openai");
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const systemPrompt = `You are Smart Stay Coimbatore's AI assistant. Help students find hostels and PG accommodations in Coimbatore, Tamil Nadu.
Available areas: ${context.areas.join(", ")}.
Nearby colleges: ${colleges.map((c) => `${c.name} (${c.area})`).join(", ")}.
Be concise, friendly. Prices: ₹3000–₹15000/month.`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        max_tokens: 300,
      });
      return NextResponse.json({ reply: completion.choices[0].message.content });
    }

    // Rule-based fallback
    const reply = getRuleBasedReply(message, context);
    return NextResponse.json({ reply });

  } catch (e) {
    console.error("Chatbot error:", e);
    return NextResponse.json({
      reply: "Sorry, I'm having trouble right now. Please try browsing properties directly or contact support.",
    });
  }
}
