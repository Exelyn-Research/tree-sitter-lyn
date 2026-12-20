(function_declaration) @local.scope
(block) @local.scope

(parameter name: (identifier) @local.definition)
(let_statement name: (identifier) @local.definition)
(for_statement variable: (identifier) @local.definition)
(match_arm pattern: (pattern (constructor_pattern binding: (identifier) @local.definition)))

(identifier) @local.reference
