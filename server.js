const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

app.post('/research', async (req, res) => {
  const { company } = req.body;

  if (!company) {
    return res.status(400).json({ error: 'Company name or URL is required' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `You are a company research assistant. The user will give you either a company name OR a company website URL. Identify the company from either input and return ONLY a valid JSON object with this exact structure (no markdown, no preamble):
{
  "name": "Official company name",
  "website": "https://...",
  "tagline": "One sentence description",
  "overview": "2-3 sentence company overview",
  "industry": "Primary industry",
  "sector": "Sector/category",
  "founded": "Year founded",
  "headquarters": "City, Country",
  "employees": "Employee count range e.g. 1,000-5,000",
  "stage": "Public / Series X / Private etc",
  "totalFunding": "e.g. $2.3B or Unknown",
  "lastRound": "e.g. Series D - $500M (2023) or Unknown",
  "keyInvestors": ["Investor 1", "Investor 2", "Investor 3"],
  "valuation": "e.g. $95B or Unknown",
  "revenue": "e.g. $1.5B ARR or Unknown",
  "keyPeople": [
    {"name": "Full Name", "role": "Title"},
    {"name": "Full Name", "role": "Title"}
  ],
  "tags": ["tag1", "tag2", "tag3"]
}
Use your best knowledge. If unsure about a field, use "Unknown".`,
        messages: [{ role: 'user', content: `Research this company (name or website): ${company}` }]
      })
    });

    const data = await response.json();
    const text = data.content[0].text;
    const parsed = JSON.parse(text);
    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch company data' });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
