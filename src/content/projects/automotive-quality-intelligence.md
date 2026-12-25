---
title: Automotive Quality Intelligence
summary: Exploring public complaint, recall, and investigation data by make, model, and model year.
status: in development
---
## Analytical question
Where do reported concerns and documented campaigns overlap, and which comparisons do the public records actually support?

## Sources and methodology
Profile [NHTSA downloads](https://www.nhtsa.gov/nhtsa-datasets-and-apis) for field definitions, missing values, duplicates, coverage, and candidate join keys before designing a model. Record source versions and validate relationship cardinality.

## Planned implementation
Explore a vehicle filter and recall tracker after source validation. Keep the pipeline and application in a separate repository.

## Interpretation limits
Complaints are reports, not confirmed defects. Without exposure data such as vehicles in service or miles driven, counts do not establish defect rates or comparative safety. No validated joins, findings, or working demo are claimed.
