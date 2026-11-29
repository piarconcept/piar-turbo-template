# Product concept

When adopting the template, answer the [initial questions](initial-questions/README.md). Record
decisions close to the work they govern. Keep the original PIAR values when maintaining the template.

| Decision             | What to record for a new product                                                               |
| -------------------- | ---------------------------------------------------------------------------------------------- |
| Product and audience | Goal, primary users, first valuable workflow, and what is outside the release                  |
| Apps and surfaces    | Who uses each app, what it owns, and which routes are public, authenticated, or administrative |
| Domain and data      | Entities, identifiers, ownership, access rules, invariants, lifecycle, and sensitive data      |
| Experience           | Journeys, localized copy, loading and error states, brand, and accessibility                   |
| Operations           | Database, deployments, environments, secrets, integrations, observability, and retention       |
| Implementation       | Feature priorities, dependencies, and acceptance criteria for the first useful release         |

Use [app ownership](apps/README.md) to decide responsibilities when a feature spans several apps.
Create separate documents for areas that need more detail. Include unresolved questions in the
relevant product document. When identity, app ownership, data, and the first workflow are clear,
use the [feature architecture](../features/creating-features-guide.md) to implement it.
