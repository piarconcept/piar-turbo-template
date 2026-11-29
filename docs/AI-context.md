# AI context

Use the [documentation index](README.md) to find the owning guide. The
[repository README](../README.md) supplies local setup and commands. Write code and technical
documentation in English. Keep product translations in [the messages package](../packages/messages/src).

Preserve the template identity and `@piar/*` scope when maintaining this repository. For a new product,
follow the [initial questions](concept/initial-questions/README.md) before deciding its name, apps,
database, or integrations. PostgreSQL and TypeORM are the default. Backends for frontend own
app-specific composition and configuration.

Follow the [feature architecture](features/creating-features-guide.md) and its executable Account
example. Read the guide that owns the area, update it when the behavior changes, and add reusable
recovery steps to [troubleshooting](guides/troubleshooting.md). Use PRs, Git, and CI for execution
history and verification evidence. Follow [development and verification](features/quality-gates.md)
before handing off a change.
