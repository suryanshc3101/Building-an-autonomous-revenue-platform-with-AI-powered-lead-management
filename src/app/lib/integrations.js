/**
 * Integrations module — wraps Clay, HubSpot, and Apollo APIs with
 * error handling and automatic demo-mode fallback when API keys are
 * not configured.
 */

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

async function safeFetch(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.text();
    const err = new Error(
      `API request failed (${response.status}): ${body.slice(0, 500)}`
    );
    err.status = response.status;
    throw err;
  }
  return response.json();
}

// ---------------------------------------------------------------------------
// Clay — Company Enrichment
// ---------------------------------------------------------------------------

/**
 * Enrich a company by domain using the Clay API.
 * Falls back to the internal `/api/enrich/clay` route format when the key
 * is absent (demo mode).
 *
 * @param {string} domain - Company domain (e.g. "acme.com")
 * @returns {Promise<object>} Enrichment data
 */
export async function enrichCompany(domain) {
  if (!domain || typeof domain !== "string") {
    throw new Error("enrichCompany requires a valid domain string");
  }

  const apiKey = process.env.CLAY_API_KEY;

  if (!apiKey) {
    return {
      success: true,
      demo: true,
      message: "CLAY_API_KEY not configured — returning mock data",
      data: {
        company: domain.split(".")[0],
        domain,
        headcount: 450,
        headcountRange: "201-500",
        funding: {
          totalRaised: "$85M",
          lastRound: "Series B",
          lastRoundDate: "2024-09-15",
          investors: ["Sequoia Capital", "Andreessen Horowitz"],
        },
        techStack: ["React", "Node.js", "AWS", "Snowflake", "Salesforce"],
        hiringSignals: {
          openRoles: 32,
          engineeringRoles: 14,
          salesRoles: 8,
          recentGrowth: "+18% headcount in last 6 months",
        },
        industry: "SaaS / Enterprise Software",
        location: "San Francisco, CA",
      },
    };
  }

  try {
    const data = await safeFetch("https://api.clay.com/v1/enrich/company", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ domain }),
    });

    return { success: true, demo: false, data };
  } catch (error) {
    throw new Error(`Clay enrichment failed for ${domain}: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// HubSpot — CRM Push / Fetch
// ---------------------------------------------------------------------------

function getHubSpotClient() {
  const token = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!token) return null;

  // Dynamic import avoids bundling the client when unused.
  // The package is already installed as a project dependency.
  const { Client } = require("@hubspot/api-client");
  return new Client({ accessToken: token });
}

/**
 * Create or update a contact / deal in HubSpot.
 *
 * @param {"contact"|"deal"} type
 * @param {object} data - Properties to set. Include `id` to update.
 * @returns {Promise<object>}
 */
export async function pushToHubSpot(type, data) {
  if (type !== "contact" && type !== "deal") {
    throw new Error("pushToHubSpot: type must be 'contact' or 'deal'");
  }
  if (!data || typeof data !== "object") {
    throw new Error("pushToHubSpot: data must be a non-null object");
  }

  const client = getHubSpotClient();

  if (!client) {
    return {
      success: true,
      demo: true,
      message: "HUBSPOT_ACCESS_TOKEN not configured — returning mock data",
      data: {
        id: "mock-" + Date.now(),
        properties: data,
        createdAt: new Date().toISOString(),
      },
    };
  }

  try {
    const api =
      type === "contact"
        ? client.crm.contacts.basicApi
        : client.crm.deals.basicApi;

    let result;
    if (data.id) {
      const { id, ...properties } = data;
      result = await api.update(id, { properties });
    } else {
      result = await api.create({ properties: data });
    }

    return { success: true, demo: false, data: result };
  } catch (error) {
    throw new Error(`HubSpot push (${type}) failed: ${error.message}`);
  }
}

/**
 * Fetch pipeline data, recent contacts, and deals from HubSpot.
 *
 * @returns {Promise<object>}
 */
export async function fetchFromHubSpot() {
  const client = getHubSpotClient();

  if (!client) {
    return {
      success: true,
      demo: true,
      message: "HUBSPOT_ACCESS_TOKEN not configured — returning mock data",
      data: {
        stages: [
          { id: "1", label: "Appointment Scheduled", displayOrder: 0 },
          { id: "2", label: "Qualified to Buy", displayOrder: 1 },
          { id: "3", label: "Presentation Scheduled", displayOrder: 2 },
          { id: "4", label: "Decision Maker Bought-In", displayOrder: 3 },
          { id: "5", label: "Contract Sent", displayOrder: 4 },
          { id: "6", label: "Closed Won", displayOrder: 5 },
          { id: "7", label: "Closed Lost", displayOrder: 6 },
        ],
        deals: [],
        contacts: [],
      },
    };
  }

  try {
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

    return {
      success: true,
      demo: false,
      data: {
        stages: pipeline?.stages || [],
        deals: dealsResponse.results || [],
        contacts: contactsResponse.results || [],
      },
    };
  } catch (error) {
    throw new Error(`HubSpot fetch failed: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Apollo — Contact Search
// ---------------------------------------------------------------------------

/**
 * Search for contacts at a company using Apollo.
 *
 * @param {string} domain - Company domain
 * @param {string[]} [titles] - Job titles to filter by
 * @param {number} [limit=10] - Max results (capped at 100)
 * @returns {Promise<object>}
 */
export async function searchContacts(domain, titles, limit = 10) {
  if (!domain || typeof domain !== "string") {
    throw new Error("searchContacts requires a valid domain string");
  }

  const perPage = Math.min(Math.max(limit, 1), 100);
  const apiKey = process.env.APOLLO_API_KEY;

  if (!apiKey) {
    const mockContacts = [
      {
        id: "ap-001",
        firstName: "Emily",
        lastName: "Richardson",
        title: "VP of Engineering",
        email: `emily.richardson@${domain}`,
        company: domain.split(".")[0],
        seniority: "VP",
      },
      {
        id: "ap-002",
        firstName: "Marcus",
        lastName: "Thompson",
        title: "CTO",
        email: `marcus.t@${domain}`,
        company: domain.split(".")[0],
        seniority: "C-Suite",
      },
      {
        id: "ap-003",
        firstName: "Lisa",
        lastName: "Patel",
        title: "Director of Sales",
        email: `lisa.patel@${domain}`,
        company: domain.split(".")[0],
        seniority: "Director",
      },
    ];

    let results = mockContacts;
    if (Array.isArray(titles) && titles.length > 0) {
      const lower = titles.map((t) => t.toLowerCase());
      results = results.filter((c) =>
        lower.some((t) => c.title.toLowerCase().includes(t))
      );
    }

    return {
      success: true,
      demo: true,
      message: "APOLLO_API_KEY not configured — returning mock data",
      data: { contacts: results.slice(0, perPage), total: results.length },
    };
  }

  try {
    const payload = {
      q_organization_domains: domain,
      per_page: perPage,
    };
    if (Array.isArray(titles) && titles.length > 0) {
      payload.person_titles = titles;
    }

    const data = await safeFetch(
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

    const contacts = (data.people || []).map((p) => ({
      id: p.id,
      firstName: p.first_name,
      lastName: p.last_name,
      title: p.title,
      email: p.email,
      phone: p.phone_number,
      linkedinUrl: p.linkedin_url,
      company: p.organization?.name || domain,
      department: p.departments?.[0],
      seniority: p.seniority,
    }));

    return {
      success: true,
      demo: false,
      data: {
        contacts,
        total: data.pagination?.total_entries || contacts.length,
      },
    };
  } catch (error) {
    throw new Error(
      `Apollo contact search failed for ${domain}: ${error.message}`
    );
  }
}
