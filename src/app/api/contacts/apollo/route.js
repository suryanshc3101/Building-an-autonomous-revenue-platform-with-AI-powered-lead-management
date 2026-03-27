import { NextResponse } from "next/server";

const MOCK_CONTACTS = [
  {
    id: "ap-001",
    firstName: "Emily",
    lastName: "Richardson",
    title: "VP of Engineering",
    email: "emily.richardson@acme.com",
    phone: "+1-415-555-0121",
    linkedinUrl: "https://linkedin.com/in/emilyrichardson",
    company: "Acme Corp",
    department: "Engineering",
    seniority: "VP",
  },
  {
    id: "ap-002",
    firstName: "Marcus",
    lastName: "Thompson",
    title: "CTO",
    email: "marcus.t@acme.com",
    phone: "+1-415-555-0134",
    linkedinUrl: "https://linkedin.com/in/marcusthompson",
    company: "Acme Corp",
    department: "Engineering",
    seniority: "C-Suite",
  },
  {
    id: "ap-003",
    firstName: "Lisa",
    lastName: "Patel",
    title: "Director of Sales",
    email: "lisa.patel@acme.com",
    phone: "+1-415-555-0198",
    linkedinUrl: "https://linkedin.com/in/lisapatel",
    company: "Acme Corp",
    department: "Sales",
    seniority: "Director",
  },
  {
    id: "ap-004",
    firstName: "James",
    lastName: "Wu",
    title: "Head of Product",
    email: "james.wu@acme.com",
    phone: "+1-415-555-0156",
    linkedinUrl: "https://linkedin.com/in/jameswu",
    company: "Acme Corp",
    department: "Product",
    seniority: "VP",
  },
  {
    id: "ap-005",
    firstName: "Rachel",
    lastName: "Kim",
    title: "Engineering Manager",
    email: "rachel.kim@acme.com",
    phone: "+1-415-555-0177",
    linkedinUrl: "https://linkedin.com/in/rachelkim",
    company: "Acme Corp",
    department: "Engineering",
    seniority: "Manager",
  },
];

export async function POST(request) {
  try {
    const body = await request.json();
    const { domain, titles, limit } = body;

    if (!domain || typeof domain !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'domain' field in request body" },
        { status: 400 }
      );
    }

    const searchLimit =
      typeof limit === "number" && limit > 0 ? Math.min(limit, 100) : 10;

    const apiKey = process.env.APOLLO_API_KEY;

    if (!apiKey) {
      let results = MOCK_CONTACTS.map((c) => ({ ...c, company: domain }));

      if (Array.isArray(titles) && titles.length > 0) {
        const lowerTitles = titles.map((t) => t.toLowerCase());
        results = results.filter((c) =>
          lowerTitles.some((t) => c.title.toLowerCase().includes(t))
        );
      }

      results = results.slice(0, searchLimit);

      return NextResponse.json({
        success: true,
        demo: true,
        message: "Using mock data — APOLLO_API_KEY not configured",
        data: {
          contacts: results,
          total: results.length,
        },
      });
    }

    const payload = {
      q_organization_domains: domain,
      per_page: searchLimit,
    };

    if (Array.isArray(titles) && titles.length > 0) {
      payload.person_titles = titles;
    }

    const response = await fetch(
      "https://api.apollo.io/v1/mixed_people/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
          "X-Api-Key": apiKey,
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        {
          error: "Apollo API request failed",
          status: response.status,
          details: errorText,
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    const contacts = (data.people || []).map((person) => ({
      id: person.id,
      firstName: person.first_name,
      lastName: person.last_name,
      title: person.title,
      email: person.email,
      phone: person.phone_number,
      linkedinUrl: person.linkedin_url,
      company: person.organization?.name || domain,
      department: person.departments?.[0],
      seniority: person.seniority,
    }));

    return NextResponse.json({
      success: true,
      demo: false,
      data: {
        contacts,
        total: data.pagination?.total_entries || contacts.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
