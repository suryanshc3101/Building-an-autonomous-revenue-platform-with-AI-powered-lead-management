import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const SYSTEM_PROMPT = `You are a B2B revenue intelligence analyst specializing in enterprise sales strategy. When given a company name and domain, provide a comprehensive sales intelligence analysis that includes:

1. **Company Overview**: Summarize the company's business model, market position, and competitive landscape.
2. **Key Decision Makers**: Identify typical buying personas and stakeholders involved in purchasing decisions.
3. **Pain Points & Opportunities**: Analyze common challenges the company likely faces and how our solutions could address them.
4. **Competitive Positioning**: Assess how to position against likely incumbent solutions.
5. **Engagement Strategy**: Recommend a multi-channel outreach strategy with specific messaging angles.
6. **Deal Intelligence**: Estimate deal size potential, sales cycle length, and probability of close.
7. **Timing Signals**: Identify any public signals (hiring, funding, product launches) that suggest buying intent.

Be specific, actionable, and data-driven. Format your analysis with clear sections and bullet points where appropriate.`;

const MOCK_ANALYSIS = `## Sales Intelligence Report: Acme Corp (acme.com)

### Company Overview
Acme Corp is a mid-market SaaS company specializing in enterprise workflow automation. Founded in 2018, they have grown to approximately 450 employees with a strong presence in the financial services and healthcare verticals.

- **Market Position**: Challenger in the workflow automation space
- **Revenue Estimate**: $40M-$60M ARR
- **Growth Trajectory**: ~40% YoY based on headcount growth signals

### Key Decision Makers
- **Primary Buyer**: VP of Engineering / CTO (technical evaluation)
- **Economic Buyer**: CFO / VP of Operations (budget authority)
- **Champion**: Engineering Managers / Team Leads (daily users)
- **Influencer**: IT Security team (compliance requirements)

### Pain Points & Opportunities
1. **Scaling Infrastructure**: Rapid growth suggests infrastructure scaling challenges
2. **Data Silos**: Multiple product lines likely create integration challenges
3. **Developer Productivity**: Engineering headcount growth signals investment in tooling
4. **Compliance**: Healthcare vertical requires HIPAA-compliant solutions

### Competitive Positioning
- Currently using a mix of Salesforce and HubSpot for CRM
- Likely evaluating consolidation of revenue tech stack
- Opportunity to displace point solutions with unified platform

### Engagement Strategy
1. **Initial Outreach**: Lead with engineering productivity angle to VP of Engineering
2. **Content Play**: Share relevant case study from similar-sized SaaS company
3. **Multi-thread**: Simultaneously engage Head of Sales on revenue operations pain
4. **Event-based**: Invite to upcoming virtual roundtable on scaling revenue operations

### Deal Intelligence
- **Estimated Deal Size**: $80K-$150K ACV
- **Sales Cycle**: 45-60 days (mid-market decision speed)
- **Win Probability**: 35% (new logo, no existing relationship)
- **Recommended Next Step**: Secure discovery call with VP of Engineering

### Timing Signals
- Recently hired Head of Sales (Oct 2024) — likely reviewing sales tech stack
- Series B funding (Sep 2024) — budget available for new tools
- 8 open sales roles — scaling revenue team signals investment in go-to-market`;

export async function POST(request) {
  try {
    const body = await request.json();
    const { company, domain } = body;

    if (!company || typeof company !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'company' field in request body" },
        { status: 400 }
      );
    }

    if (!domain || typeof domain !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'domain' field in request body" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return streamMockAnalysis(company, domain);
    }

    const anthropic = new Anthropic({ apiKey });

    let messageStream;
    try {
      messageStream = await anthropic.messages.stream({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Analyze the following company for sales intelligence:\n\nCompany: ${company}\nDomain: ${domain}\n\nProvide a comprehensive revenue intelligence analysis.`,
          },
        ],
      });
    } catch (apiError) {
      // API key invalid, no credits, or other auth error — fall back to mock
      return streamMockAnalysis(company, domain);
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of messageStream) {
            if (
              event.type === "content_block_delta" &&
              event.delta?.type === "text_delta"
            ) {
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "content_block_delta", delta: { text: event.delta.text } })}\n\n`
                )
              );
            }
          }

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "message_stop" })}\n\n`
            )
          );
          controller.close();
        } catch (streamError) {
          // Stream failed mid-way — fall back gracefully
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "content_block_delta", delta: { text: "\n\n---\n*Note: Live AI analysis unavailable. Showing demo data.*\n\n" + MOCK_ANALYSIS } })}\n\n`
            )
          );
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "message_stop", demo: true })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    // Top-level catch — fall back to mock
    return streamMockAnalysis(
      body?.company || "Unknown",
      body?.domain || "unknown.com"
    );
  }
}

function streamMockAnalysis(company, domain) {
  const analysis = MOCK_ANALYSIS.replace(/Acme Corp/g, company || "Acme Corp").replace(
    /acme\.com/g,
    domain || "acme.com"
  );
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const chunks = analysis.match(/.{1,80}/gs) || [analysis];
      let index = 0;

      function pushChunk() {
        if (index < chunks.length) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "content_block_delta", delta: { text: chunks[index] } })}\n\n`
            )
          );
          index++;
          setTimeout(pushChunk, 20);
        } else {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "message_stop", demo: true })}\n\n`
            )
          );
          controller.close();
        }
      }

      pushChunk();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
