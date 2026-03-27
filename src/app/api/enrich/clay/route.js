import { NextResponse } from "next/server";

const MOCK_ENRICHMENT = {
  company: "Acme Corp",
  domain: "acme.com",
  headcount: 450,
  headcountRange: "201-500",
  funding: {
    totalRaised: "$85M",
    lastRound: "Series B",
    lastRoundDate: "2024-09-15",
    investors: ["Sequoia Capital", "Andreessen Horowitz"],
  },
  techStack: [
    "React",
    "Node.js",
    "AWS",
    "Snowflake",
    "Salesforce",
    "HubSpot",
  ],
  hiringSignals: {
    openRoles: 32,
    engineeringRoles: 14,
    salesRoles: 8,
    recentGrowth: "+18% headcount in last 6 months",
    keyHires: [
      { title: "VP of Engineering", date: "2024-11-01" },
      { title: "Head of Sales", date: "2024-10-15" },
    ],
  },
  industry: "SaaS / Enterprise Software",
  location: "San Francisco, CA",
  description:
    "Acme Corp builds enterprise workflow automation tools for mid-market companies.",
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { domain } = body;

    if (!domain || typeof domain !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'domain' field in request body" },
        { status: 400 }
      );
    }

    const apiKey = process.env.CLAY_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        success: true,
        demo: true,
        message: "Using mock data — CLAY_API_KEY not configured",
        data: { ...MOCK_ENRICHMENT, domain },
      });
    }

    const response = await fetch("https://api.clay.com/v1/enrich/company", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ domain }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        {
          error: "Clay API request failed",
          status: response.status,
          details: errorText,
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      demo: false,
      data,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
