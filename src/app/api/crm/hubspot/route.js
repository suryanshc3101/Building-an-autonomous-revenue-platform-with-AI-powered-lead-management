import { NextResponse } from "next/server";
import { Client } from "@hubspot/api-client";

const MOCK_CONTACTS = [
  {
    id: "101",
    properties: {
      firstname: "Jane",
      lastname: "Martinez",
      email: "jane.martinez@acme.com",
      company: "Acme Corp",
      jobtitle: "VP of Engineering",
      lifecyclestage: "lead",
    },
    createdAt: "2025-01-10T14:30:00Z",
  },
  {
    id: "102",
    properties: {
      firstname: "David",
      lastname: "Chen",
      email: "david.chen@globex.io",
      company: "Globex Inc",
      jobtitle: "Head of Sales",
      lifecyclestage: "opportunity",
    },
    createdAt: "2025-02-05T09:15:00Z",
  },
  {
    id: "103",
    properties: {
      firstname: "Sarah",
      lastname: "Johnson",
      email: "sarah.j@initech.com",
      company: "Initech",
      jobtitle: "CTO",
      lifecyclestage: "subscriber",
    },
    createdAt: "2025-03-01T11:00:00Z",
  },
];

const MOCK_DEALS = [
  {
    id: "201",
    properties: {
      dealname: "Acme Corp — Enterprise License",
      amount: "125000",
      dealstage: "qualifiedtobuy",
      pipeline: "default",
      closedate: "2025-06-30T00:00:00Z",
    },
  },
  {
    id: "202",
    properties: {
      dealname: "Globex Inc — Platform Expansion",
      amount: "78000",
      dealstage: "presentationscheduled",
      pipeline: "default",
      closedate: "2025-05-15T00:00:00Z",
    },
  },
];

const MOCK_PIPELINE = {
  stages: [
    { id: "1", label: "Appointment Scheduled", displayOrder: 0 },
    { id: "2", label: "Qualified to Buy", displayOrder: 1 },
    { id: "3", label: "Presentation Scheduled", displayOrder: 2 },
    { id: "4", label: "Decision Maker Bought-In", displayOrder: 3 },
    { id: "5", label: "Contract Sent", displayOrder: 4 },
    { id: "6", label: "Closed Won", displayOrder: 5 },
    { id: "7", label: "Closed Lost", displayOrder: 6 },
  ],
  deals: MOCK_DEALS,
  contacts: MOCK_CONTACTS,
};

function getHubSpotClient() {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!token) return null;
  return new Client({ accessToken: token });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (!type || !data) {
      return NextResponse.json(
        { error: "Missing required fields: 'type' and 'data'" },
        { status: 400 }
      );
    }

    if (type !== "contact" && type !== "deal") {
      return NextResponse.json(
        { error: "'type' must be either 'contact' or 'deal'" },
        { status: 400 }
      );
    }

    const client = getHubSpotClient();

    if (!client) {
      const mockResult =
        type === "contact"
          ? {
              id: "mock-" + Date.now(),
              properties: data,
              createdAt: new Date().toISOString(),
            }
          : {
              id: "mock-" + Date.now(),
              properties: data,
              createdAt: new Date().toISOString(),
            };

      return NextResponse.json({
        success: true,
        demo: true,
        message: "Using mock data — HUBSPOT_ACCESS_TOKEN not configured",
        data: mockResult,
      });
    }

    let result;

    if (type === "contact") {
      if (data.id) {
        result = await client.crm.contacts.basicApi.update(data.id, {
          properties: data,
        });
      } else {
        result = await client.crm.contacts.basicApi.create({
          properties: data,
        });
      }
    } else {
      if (data.id) {
        result = await client.crm.deals.basicApi.update(data.id, {
          properties: data,
        });
      } else {
        result = await client.crm.deals.basicApi.create({
          properties: data,
        });
      }
    }

    return NextResponse.json({
      success: true,
      demo: false,
      data: result,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const client = getHubSpotClient();

    if (!client) {
      return NextResponse.json({
        success: true,
        demo: true,
        message: "Using mock data — HUBSPOT_ACCESS_TOKEN not configured",
        data: MOCK_PIPELINE,
      });
    }

    const [contactsResponse, dealsResponse, pipelinesResponse] =
      await Promise.all([
        client.crm.contacts.basicApi.getPage(20, undefined, [
          "firstname",
          "lastname",
          "email",
          "company",
          "jobtitle",
          "lifecyclestage",
        ]),
        client.crm.deals.basicApi.getPage(20, undefined, [
          "dealname",
          "amount",
          "dealstage",
          "pipeline",
          "closedate",
        ]),
        client.crm.pipelines.pipelinesApi.getAll("deals"),
      ]);

    const pipeline = pipelinesResponse.results?.[0];

    return NextResponse.json({
      success: true,
      demo: false,
      data: {
        stages: pipeline?.stages || [],
        deals: dealsResponse.results || [],
        contacts: contactsResponse.results || [],
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
