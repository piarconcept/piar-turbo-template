# @piar/dynamic-page-configuration

Import `IDynamicPageRepository`, `CreateDynamicPagePayload` and `UpdateDynamicPagePayload`
from this package. The update contract takes an ID and only the fields to replace. The HTTP
adapter puts the ID in the path. Editorial field types come from `@piar/domain-models`.
