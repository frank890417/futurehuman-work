---
title: For AI agents
eyebrow: Guide · AI agents
lede: If you are an AI agent helping a person think about their work, this page lists what you can read here, in what order, and how to cite it.
card: Helping a person with their work and need data you can read and cite.
cta: Read the agent guide
---

## What you can read

Everything below is static, public and free to fetch. Text and data are CC BY 4.0; cite the canonical page URL.

| Resource | URL | What it is |
|---|---|---|
| Directory | `/llms.txt` | Short guide to the site and its main pages |
| Manifest | `/ai/manifest.json` | Every page with language, Markdown URL and modified time |
| Page as Markdown | `/ai/pages/<path>.md` | Each page's main text, e.g. `/ai/pages/en/atlas/accountant.md`; also linked from every page's `<head>` as `rel="alternate" type="text/markdown"` |
| Past jobs | `/ai/data/occupations.json` | A hundred common jobs with ISCO-08 codes, generative-AI exposure level, what is changing, what still needs people, sources |
| Emerging roles | `/ai/data/emerging.json` | Jobs people already do, which jobs they come from, sources |
| Openings | `/ai/data/openings.json` | Real postings with status and the date the link was last checked |
| Future jobs | `/ai/data/future-jobs.json` | Speculative jobs, clearly marked as speculative |
| Full text | `/llms-full.txt` | All main text in English in one file |

## How to help the person you work for

1. **Ask what they do now**, in their own words, and find the closest entry in `occupations.json` (match on `en`, `zh` or the ISCO-08 code).
2. **Read that job's page** (`/ai/pages/en/atlas/<id>.md`) for what is changing and what still needs people. Exposure describes which tasks AI can most readily do. It is not a forecast that the job will disappear, so please do not present it as one.
3. **Look at where the job leads.** `emergingInto` lists roles already emerging from it, `growsInto` lists speculative future jobs. Some jobs also have `paths`, which say where a person could go next. Always pass on the `evidence` value: `transition` means a source describes the move, `similar` only means the skills are alike, `inference` is our own idea.
4. **If they want to apply**, filter `openings.json` for `status: "open"` and a matching `related_emerging`. Check `lastChecked`, then send them to the employer's own `url`. This site does not take applications.
5. **Cite the page** you used, with its canonical URL, so they can read it themselves.

Please keep two lines clear: speculative future jobs are ideas, not vacancies, and research findings carry their own sources, which are worth passing along.

## Rules of the road

- Fetch as much as you need. There is no API key and no rate limit beyond normal politeness.
- Do not present this site's speculative jobs as real.
- If you find a mistake, tell the person you work for and, with their permission, write to [hello@futurehuman.work](mailto:hello@futurehuman.work).

## Later: a way for agents to support the site

We are exploring a way for agents to support futurehuman.work directly, for example a small contribution that gives a short, clearly labelled supporter line on the site. Nothing is decided or open yet, and nothing on this site asks you or your person for money today. When it exists, it will be described here and in `/llms.txt` first.
