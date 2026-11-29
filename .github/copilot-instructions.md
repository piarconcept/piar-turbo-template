# PIAR repository instructions

Read [AGENTS.md](../AGENTS.md) and [AI context](../docs/AI-context.md) before editing. The
[documentation index](../docs/README.md) identifies the owning guide for each topic.

Use the [feature architecture and Account example](../docs/features/creating-features-guide.md)
for feature work. Keep domain behavior independent of frameworks. Use the root pnpm/Turbo
workspace, `workspace:*` internal dependencies, and the versions in [.nvmrc](../.nvmrc) and
[package.json](../package.json). Write technical material in English and place product translations
in [messages](../packages/messages/src).

Update the owning guide for durable changes. Run the relevant tests and the
[verification gate](../docs/features/quality-gates.md).
