# Project instructions: spider_3D

## Purpose and context

This repository supports a research project by the University of Vienna and Phobius, a therapy centre for phobias. Laurens is evaluating whether existing 2D spider photographs can be converted automatically into usable 3D stimuli with an online AI 3D generator.

Use these instructions as persistent context for new chats in this repository. Read the current repository state and any project notes before starting work; do not assume that a previous chat completed a task unless its outputs are present.

## Research background

- An existing web platform exposes patients to 2D spider images. It supports ratings, homework, stimulus sequencing, adjustable zoom, therapist controls, administration and anonymised behavioural logging.
- An existing mixed reality application has three stages: spiders crawl on a table; a spider approaches a patient's hand and retreats; a spider crawls over the hand. These stages use a separately modelled, rigged and animated spider.
- The proposed **Level 0** adds automatically generated 3D spiders derived from the same photographs used by the web platform. Therapists should be able to select several models on the fly and display them stationary on room walls.
- Level 0 needs static models, not rigging or animation. Its inclusion depends on the conversion results.
- The existing applications are intended for real therapy use. Generated models remain research candidates until the project team accepts them; technical quality alone does not establish clinical suitability.
- Even unsuccessful conversions are useful evidence for a report on the state of the art. Preserve failures and limitations in the evaluation record.
- The brief says the research report must be completed within the year of the original assignment, with therapy deployment planned for the following year. The original year and exact deadlines are not supplied: do not interpret these relative dates using the current calendar year.

## Scope and time budget

- More than 300 spider images are expected to be provided.
- The assignment has a maximum time budget of approximately **36 hours**. It is unclear whether this means working hours or elapsed access time; clarify when this affects scheduling.
- There is **no required minimum or maximum model count**. Around 50 usable models would be an excellent result, not a commitment or acceptance criterion.
- A quantity-oriented strategy is likely, but the final quantity-versus-quality decision is still open. Until clarified, favour throughput while rejecting clearly unusable results.
- Expect little or no time for manual post-processing. Prioritise input selection, automated conversion, quick inspection and usable exports. Only perform small repairs when their benefit justifies the time.
- Log actual work time and distinguish hands-on work from unattended generation where possible. Never invent retrospective time entries. Do not assume the entire 36-hour budget is available in each new chat.

## Working approach

1. Inspect available images, existing models and evaluation records. The repository currently provides `data/` and `models/`; preserve supplied originals.
2. Select promising inputs first. Prefer sharp images with a clearly separated spider, visible body and legs, minimal overlap or occlusion, sufficient resolution and limited background clutter. Treat these as selection heuristics, not guaranteed predictors of generation quality.
3. Start with a small, varied pilot to establish which inputs and available generator settings work. Avoid committing the entire budget before inspecting results.
4. Scale the most promising workflow. Track provider/model/settings, generation time, available cost information and failures so that the process is reproducible.
5. Inspect each output quickly for recognisable spider anatomy, body proportions, leg continuity, missing or fused appendages, background geometry, texture artefacts and suitability for a stationary wall display. Record uncertainty rather than silently labelling a flawed model usable.
6. Keep accepted, questionable and failed results distinguishable. Retain source-to-output traceability and identify failures without overstating success rates.
7. Export in the consuming application's required format once confirmed. Do not assume an engine, polygon budget, scale, coordinate convention or material requirements. Retain original generator exports where available.
8. Leave concise handover notes describing what was attempted, usable outputs, limitations, remaining work and recorded time.

## Records and deliverables

Maintain a lightweight manifest as work proceeds, with at least:

- Source image identifier/path and selection rationale.
- Generator/provider, model/version and relevant settings when available.
- Generation status, output paths and source-to-model association.
- Quality decision (`accepted`, `questionable`, `rejected`) and brief reasons.
- Actual time records and known generation costs, without guessing missing values.

Expected deliverables are the generated models, the selection/evaluation manifest and a short factual account useful for the research report. Document the tested workflow and its limits; do not generalise a small trial to all AI 3D generation.

## Open decisions

Resolve these from available project records or with Laurens when they become necessary:

- Exact deadline, interpretation of the 36-hour limit and remaining budget.
- Final quantity-versus-quality priority and the team's definition of usable.
- Approved generator, account access, available credits and spending budget.
- Whether the supplied research images may be uploaded to the chosen external service.
- Target application/engine, file formats, geometry/material limits, scale and wall-placement requirements.

Do not treat this context file as a request to launch a paid batch, upload the image collection or modify the existing therapy applications. Carry out the concrete task requested in the current chat using the established project decisions.

## Communication and continuity

- Laurens communicates in German and English; follow the language of the current request.
- Be practical and direct. Prioritise measurable progress within the remaining time budget.
- Clearly distinguish observed results, assumptions and unresolved decisions.
- Update persistent project notes after meaningful work so subsequent chats can continue from the actual state.
- The project meeting is planned via University of Vienna Zoom, which has a web client. No meeting link or date has been supplied in this brief.
