# Project Factory

Turns a [proposal-factory](https://github.com/johnmbernard/proposal-factory) technical plan (and optional estimate) into an editable product plan: epics, features, stories, and a delivery timeline teams can work from.

Inspired by planning patterns in [pathways](https://github.com/johnmbernard/pathways), focused on the handoff from estimate → backlog.

## What it does

1. **Import** a proposal-factory `plan.json` and optional `estimate.json` (or use the bundled sample).
2. **Generate** a product plan:
   - components → epics (with calendar windows from the estimate)
   - named features / interfaces / stores / flows / systems → features
   - delivery stories under each feature
3. **Work the plan** on a timeline, story board, and hierarchy view.
4. **Create, edit, or delete** any epic, feature, or story in the UI.

## Run locally

```bash
npm install
npm run dev -- --port 3847
```

Open [http://localhost:3847](http://localhost:3847).

Plans are stored as JSON under `data/plans/`.

## Sample data

`public/samples/` contains the proposal-factory worked example (`plan.json`, `estimate.json`, `chunk.json`). Use **Use Proposal Factory sample** on the home page to generate a full plan in one click.

## Stack

Next.js, TypeScript, Tailwind CSS, shadcn/ui.
