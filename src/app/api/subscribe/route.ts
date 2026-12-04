import { NextResponse } from "next/server";

// Newsletter signup through Mailchimp. Credentials come from the main-website-mailchimp
// Secret at runtime; without them the endpoint answers 503 and the rest of the site works.
const MAILCHIMP_API_KEY = process.env.MAILCHIMP_API_KEY;
const MAILCHIMP_SERVER_PREFIX = process.env.MAILCHIMP_SERVER_PREFIX;
const MAILCHIMP_LIST_ID = process.env.MAILCHIMP_LIST_ID;

const subscribeToMailchimp = async (email: string) => {
  const response = await fetch(
    `https://${MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${MAILCHIMP_LIST_ID}/members/`,
    {
      method: "POST",
      headers: {
        Authorization: `apikey ${MAILCHIMP_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email_address: email,
        status: "pending", // Confirm ownership and consent by email before subscribing.
      }),
    }
  );

  const data = await response.json();
  if (!response.ok && data.title !== "Member Exists") {
    throw new Error("Newsletter provider rejected the request");
  }
  return { message: "If eligible, you will receive a confirmation email. Follow its link to subscribe." };
};

export async function POST(req: Request) {
  if (!MAILCHIMP_API_KEY || !MAILCHIMP_SERVER_PREFIX || !MAILCHIMP_LIST_ID) {
    return NextResponse.json({ message: "Newsletter signup is currently unavailable" }, { status: 503 });
  }
  try {
    const { email } = await req.json();
    if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "A valid email is required" }, { status: 400 });
    }
    const result = await subscribeToMailchimp(email);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    return NextResponse.json({ message: "Failed to subscribe" }, { status: 500 });
  }
}
