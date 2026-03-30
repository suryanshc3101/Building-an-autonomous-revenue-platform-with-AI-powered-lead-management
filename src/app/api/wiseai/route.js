import Anthropic from "@anthropic-ai/sdk";
import { getWorkflow } from "../../lib/wiseai-agents";

export const maxDuration = 120; // allow long-running agent calls

export async function POST(request) {
  try {
    const { workflowId, messages } = await request.json();

    if (!workflowId || !messages?.length) {
      return Response.json(
        { error: "workflowId and messages are required" },
        { status: 400 }
      );
    }

    const workflow = getWorkflow(workflowId);
    if (!workflow) {
      return Response.json({ error: "Unknown workflow" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return streamMockResponse(workflow, messages);
    }

    const client = new Anthropic({ apiKey });

    // Build tool configuration: web search + Clay MCP
    const tools = [
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: 10,
      },
    ];

    // Add Clay MCP server if API key is available
    const mcpServers = [];
    if (process.env.CLAY_API_KEY) {
      mcpServers.push({
        type: "url",
        url: "https://api.clay.com/v3/mcp",
        authorization_token: process.env.CLAY_API_KEY,
      });
    }

    const anthropicMessages = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const streamParams = {
      model: "claude-sonnet-4-20250514",
      max_tokens: 16000,
      system: workflow.systemPrompt,
      messages: anthropicMessages,
      tools,
      stream: true,
    };

    if (mcpServers.length > 0) {
      streamParams.mcp_servers = mcpServers;
    }

    // Stream the response
    let apiStream;
    try {
      apiStream = await client.messages.stream(streamParams);
    } catch (apiError) {
      // API key invalid, billing error, etc. — fall back to mock
      return streamMockResponse(workflow, messages);
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          const stream = apiStream;

          for await (const event of stream) {
            if (event.type === "content_block_delta") {
              if (event.delta.type === "text_delta") {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: "text", text: event.delta.text })}\n\n`
                  )
                );
              } else if (event.delta.type === "thinking_delta") {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: "thinking", text: event.delta.thinking })}\n\n`
                  )
                );
              }
            } else if (event.type === "content_block_start") {
              if (event.content_block?.type === "tool_use") {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({
                      type: "tool_start",
                      tool: event.content_block.name,
                      id: event.content_block.id,
                    })}\n\n`
                  )
                );
              } else if (event.content_block?.type === "web_search_tool_result") {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: "search_result", id: event.content_block.id })}\n\n`
                  )
                );
              }
            } else if (event.type === "message_stop") {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`)
              );
            }
          }

          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`)
          );
          controller.close();
        } catch (err) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "error", error: err.message })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

/* ── Mock streaming for demo mode ── */
function streamMockResponse(workflow, messages) {
  const userMsg = messages[messages.length - 1]?.content || "";
  const mockResponses = {
    "icp-builder": generateICPMock(userMsg),
    "account-discovery": generateAccountMock(userMsg),
    "contact-finder": generateContactMock(userMsg),
    "data-enrichment": generateEnrichmentMock(userMsg),
    "ai-outreach": generateOutreachMock(userMsg),
    "crm-sync": generateCRMMock(userMsg),
  };

  const text = mockResponses[workflow.id] || "I'll help you with that. Let me research...";
  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      // Simulate tool use
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ type: "tool_start", tool: "web_search", id: "mock-1" })}\n\n`
        )
      );
      await sleep(800);
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ type: "search_result", id: "mock-1" })}\n\n`
        )
      );
      await sleep(400);

      // Stream text character by character (fast)
      const chunks = text.match(/.{1,3}/g) || [text];
      for (const chunk of chunks) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "text", text: chunk })}\n\n`
          )
        );
        await sleep(15);
      }

      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`)
      );
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function generateICPMock(input) {
  const company = input.match(/\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b/)?.[0] || "your product";
  return `# Ideal Customer Profile Analysis

## Research Summary
I've analyzed market data, competitor landscapes, and buying patterns to build your ICP.

---

## Target Company Profile

### Industry & Vertical
- **Primary:** B2B SaaS, Enterprise Software
- **Secondary:** FinTech, HealthTech, MarTech
- **Sub-verticals:** Revenue operations, sales enablement, data infrastructure

### Company Size
- **Employees:** 50–500 (mid-market sweet spot)
- **Annual Revenue:** $5M–$100M ARR
- **Growth Rate:** >20% YoY (high-growth indicator)
- **Funding Stage:** Series A through Series C

### Technology Indicators
- Uses Salesforce or HubSpot CRM
- Has adopted modern data stack (Snowflake, dbt, Fivetran)
- Active on G2/Capterra evaluating tools in your category
- Job postings mentioning relevant tech keywords

---

## Buyer Personas

### Primary: VP of Revenue Operations
- **Seniority:** Director–VP level
- **Reports to:** CRO or CEO
- **Pain points:** Manual data processes, poor lead routing, lack of pipeline visibility
- **Buying triggers:** New hire in role, team expansion, board pressure on efficiency

### Secondary: Head of Sales / CRO
- **Seniority:** VP–C-level
- **Pain points:** Missed quota, low rep productivity, poor forecasting
- **Buying triggers:** Missed quarter, new sales methodology rollout

---

## Buying Signals to Monitor
1. 🟢 **Hiring signal:** Posting for RevOps, Sales Ops, or GTM roles
2. 🟢 **Funding signal:** Recent funding round (30–90 day window)
3. 🟢 **Tech signal:** Evaluating competitors on G2/review sites
4. 🟢 **Intent signal:** Visiting pricing pages, downloading whitepapers
5. 🟡 **Leadership change:** New CRO/VP Sales hired (decision-maker reset)

## Disqualification Criteria
- ❌ Under 20 employees (too small for ROI)
- ❌ Enterprise (>5,000 employees) — long sales cycles
- ❌ Non-SaaS business model
- ❌ Already using a direct competitor with >12 months on contract`;
}

function generateAccountMock(input) {
  return `# Account Discovery Results

## Search Criteria Applied
Analyzing companies matching your ICP across multiple data sources...

---

## Top Target Accounts

### 1. Ramp — ramp.com
- **Industry:** FinTech · Corporate Finance
- **Employees:** 750 · **Revenue:** ~$150M ARR
- **Funding:** Series D ($300M) — April 2024
- **Signal:** 🟢 Hiring 3 RevOps roles, evaluating sales tools on G2
- **Fit Score:** 94/100

### 2. Notion — notion.so
- **Industry:** Productivity SaaS
- **Employees:** 500 · **Revenue:** ~$100M ARR
- **Funding:** Series C ($275M)
- **Signal:** 🟢 New VP Sales hired 3 weeks ago
- **Fit Score:** 91/100

### 3. Vanta — vanta.com
- **Industry:** Security/Compliance SaaS
- **Employees:** 400 · **Revenue:** ~$60M ARR
- **Funding:** Series B ($110M)
- **Signal:** 🟢 Job posting for Head of Sales Ops
- **Fit Score:** 89/100

### 4. Lattice — lattice.com
- **Industry:** HR Tech SaaS
- **Employees:** 550 · **Revenue:** ~$80M ARR
- **Signal:** 🟡 Q4 revenue growth 40% YoY, expanding sales team
- **Fit Score:** 87/100

### 5. Gong — gong.io
- **Industry:** Revenue Intelligence
- **Employees:** 1,200 · **Revenue:** ~$200M ARR
- **Signal:** 🟢 Evaluating complementary tools, posted on LinkedIn about sales stack
- **Fit Score:** 85/100

### 6. Drata — drata.com
- **Industry:** Compliance Automation
- **Employees:** 300 · **Revenue:** ~$50M ARR
- **Funding:** Series C ($200M)
- **Signal:** 🟢 3 SDR roles posted this week
- **Fit Score:** 84/100

---

## Summary
Found **6 high-fit accounts** with active buying signals. Ramp and Notion show the strongest immediate opportunity based on leadership changes and active tool evaluation.`;
}

function generateContactMock(input) {
  return `# Contact Discovery Results

## Researching key stakeholders...

---

## Decision-Makers Identified

### 👤 Sarah Chen — VP of Revenue Operations
- **Company:** Target Account
- **Seniority:** VP-level (Economic Buyer)
- **LinkedIn:** Active poster, 12K followers
- **Recent Activity:** Published article on "Scaling RevOps at Hypergrowth" 2 weeks ago
- **Recommended Approach:** Reference her article, connect on operational efficiency
- **Role in Buying Committee:** Primary decision-maker

### 👤 Marcus Rodriguez — Head of Sales
- **Seniority:** Director-level (Champion)
- **LinkedIn:** Shared post about CRM frustrations 5 days ago
- **Recent Activity:** Spoke at SaaStr Annual on "Fixing the Sales Tech Stack"
- **Recommended Approach:** Reference his SaaStr talk, lead with ROI data
- **Role in Buying Committee:** Internal champion

### 👤 Priya Patel — Sales Operations Manager
- **Seniority:** Manager-level (Technical Evaluator)
- **Recent Activity:** Asked question in RevOps Co-op community about data enrichment
- **Recommended Approach:** Offer to solve her specific enrichment challenge
- **Role in Buying Committee:** Technical evaluator, runs POC

### 👤 James Liu — CRO
- **Seniority:** C-level (Executive Sponsor)
- **Recent Activity:** Board presentation on pipeline efficiency (LinkedIn post)
- **Recommended Approach:** Executive briefing, lead with strategic impact
- **Role in Buying Committee:** Final sign-off

---

## Org Chart Summary
\`\`\`
James Liu (CRO) ← Executive Sponsor
  └─ Sarah Chen (VP RevOps) ← Economic Buyer ⭐ START HERE
       └─ Priya Patel (Sales Ops Mgr) ← Technical Evaluator
  └─ Marcus Rodriguez (Head of Sales) ← Champion
\`\`\`

**Recommended Multi-Thread Strategy:** Start with Sarah (VP RevOps) as primary, engage Marcus as champion, loop in Priya for technical validation.`;
}

function generateEnrichmentMock(input) {
  return `# Data Enrichment Report

## Enriching company and contact data...

---

## Company Profile

| Field | Value |
|-------|-------|
| **Company** | Target Company |
| **Domain** | targetcompany.com |
| **Industry** | B2B SaaS — Revenue Operations |
| **Founded** | 2019 |
| **HQ** | San Francisco, CA |
| **Employees** | 340 (+22% YoY) |
| **Est. Revenue** | $45M ARR |
| **Funding** | Series C — $120M (raised 6 months ago) |
| **Investors** | Andreessen Horowitz, Index Ventures |

## Technology Stack
- **CRM:** Salesforce Enterprise
- **Marketing:** HubSpot Marketing Hub, Marketo
- **Data:** Snowflake, dbt, Fivetran
- **Sales Tools:** Outreach.io, Gong, LinkedIn Sales Nav
- **Infrastructure:** AWS, Datadog, PagerDuty

## Recent News & Signals
1. 🟢 **Funding:** Raised $120M Series C — 6 months ago
2. 🟢 **Hiring:** 14 open GTM roles (5 sales, 4 RevOps, 3 marketing, 2 CS)
3. 🟢 **Leadership:** New CRO joined from Datadog — 3 weeks ago
4. 🟡 **Product:** Launched enterprise tier, moving upmarket
5. 🟡 **Review:** 2 new G2 reviews mentioning "need better data quality"

## Competitive Context
- **Primary competitors:** Competitor A, Competitor B
- **Differentiation:** Stronger in mid-market, weaker in enterprise
- **Win rate vs competitors:** ~45% (based on G2 comparison data)

## Buying Signal Score: 88/100
**Verdict:** High-priority account. Multiple convergent signals suggest active buying window in next 60 days.`;
}

function generateOutreachMock(input) {
  return `# AI-Generated Outreach Sequence

## Research Complete — Generating personalized sequence...

---

## Email 1: Cold Intro (Send: Tuesday, 8:15 AM PT)

**Subject:** Saw your RevOps post — quick thought

**Body:**
Hi Sarah,

Read your piece on scaling RevOps at hypergrowth — the part about "data enrichment being the bottleneck nobody talks about" hit home.

We built Autonex specifically for that problem. Teams like Ramp and Vanta use it to auto-enrich leads with 40+ data points in seconds instead of hours.

Would a 15-min demo be worth your time this week?

Best,
[Your name]

---

## Email 2: Value-Add Follow-Up (Send: Thursday, 9:00 AM PT)

**Subject:** Re: Saw your RevOps post — quick thought

**Body:**
Hi Sarah,

One more thought — I noticed you're hiring 4 RevOps roles. Our customers typically reduce manual data work by 85%, which often means 1-2 fewer hires needed.

Here's a 2-min case study from a company your size: [link]

Happy to walk through the numbers.

[Your name]

---

## Email 3: Social Proof (Send: Tuesday, 8:30 AM PT)

**Subject:** How Vanta cut lead enrichment time by 90%

**Body:**
Hi Sarah,

Wanted to share this — Vanta's RevOps team was spending 12 hrs/week on manual data enrichment. After switching to Autonex:

→ Enrichment time: 12 hrs → 45 min/week
→ Data accuracy: 72% → 96%
→ Pipeline coverage: +34%

Their Head of RevOps called it "the single biggest efficiency unlock of the year."

Worth a quick chat?

[Your name]

---

## LinkedIn Connection Request

**Note:**
Sarah — loved your article on scaling RevOps. We're working on the exact data enrichment bottleneck you described. Would love to connect and share notes.

---

## Email 4: Break-Up (Send: Following Tuesday, 8:15 AM PT)

**Subject:** Should I close the loop?

**Body:**
Hi Sarah,

I know you're busy scaling a RevOps team — I'll keep this short.

If data enrichment isn't a priority right now, no worries at all. But if those 4 RevOps hires are partly to handle manual data work, we should talk before you commit that headcount.

Either way, I'll stop filling your inbox. 😊

[Your name]

---

## Sequence Notes
- **Total touches:** 5 (4 email + 1 LinkedIn)
- **Cadence:** 7 days total
- **Best send times:** Tue–Thu, 8:00–9:30 AM recipient timezone
- **Expected reply rate:** 15–22% (based on signal strength)`;
}

function generateCRMMock(input) {
  return `# CRM Pipeline Analysis

## Analyzing pipeline data...

---

## Pipeline Health Summary

| Metric | Value | Trend |
|--------|-------|-------|
| **Total Pipeline** | $2.4M | ↑ 18% MoM |
| **Avg Deal Size** | $48K | ↑ 12% |
| **Win Rate** | 28% | ↓ 3% (needs attention) |
| **Avg Sales Cycle** | 34 days | → Stable |
| **Pipeline Coverage** | 3.2x | ✅ Healthy |

## Stage Conversion Analysis
\`\`\`
Qualified    → Demo Scheduled:   72%  ✅ Strong
Demo         → Proposal Sent:    58%  ✅ Good
Proposal     → Negotiation:      41%  ⚠️ Below benchmark
Negotiation  → Closed Won:       64%  ✅ Strong
\`\`\`

**Bottleneck Identified:** Proposal → Negotiation stage has 41% conversion (benchmark: 55%). Likely causes: pricing objections or lack of executive sponsorship.

## At-Risk Deals (Action Required)

### 🔴 Acme Corp — $120K (Negotiation)
- **Stale for:** 18 days (no activity)
- **Risk:** Champion went silent after pricing call
- **Action:** Send case study to CFO, offer flexible payment terms

### 🟡 TechStart Inc — $65K (Proposal)
- **Stale for:** 9 days
- **Risk:** Competitor POC running in parallel
- **Action:** Accelerate — offer extended trial, schedule exec alignment call

### 🟡 DataFlow — $45K (Demo Scheduled)
- **Stale for:** 7 days
- **Risk:** Demo rescheduled twice
- **Action:** Send async demo video, reduce friction to next step

## Recommendations
1. **Fix the proposal bottleneck** — Add ROI calculator to proposals, include 2 reference customers
2. **Re-engage Acme Corp** — Multi-thread to CFO with business case
3. **Pipeline hygiene** — 4 deals haven't been updated in 30+ days, recommend review
4. **Next week focus** — 3 deals worth $230K are closeable with executive engagement`;
}
