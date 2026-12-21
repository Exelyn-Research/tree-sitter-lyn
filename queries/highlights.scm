; Comments
(line_comment) @comment
(block_comment) @comment

; Strings and interpolation
(string) @string
(raw_string) @string
(escape_sequence) @string.escape
(interpolation "{" @punctuation.special "}" @punctuation.special)

; Literals
(integer) @number
(float) @number.float
(boolean) @boolean
(none_literal) @constant.builtin
(null_literal) @constant.builtin

; Declarations
(function_declaration name: (identifier) @function)
(parameter name: (identifier) @variable.parameter)
(struct_declaration name: (type_identifier) @type)
(trait_declaration name: (type_identifier) @type)
(impl_declaration trait: (type_identifier) @type)
(impl_declaration type: (type_identifier) @type)
(dynamic_type trait: (type_identifier) @type)
(type_parameter name: (identifier) @type.parameter)
(cimport_declaration header: (string) @string.special)
(field_declaration name: (identifier) @property)
(field_initializer name: (identifier) @property)
(let_statement name: (identifier) @variable)
(const_declaration name: (identifier) @constant)
(test_declaration name: (string) @string.special)
(import_declaration module: (dotted_name (identifier) @namespace))
(attribute name: (identifier) @keyword.directive)
(attribute value: (string) @string.special)

; Types
(builtin_type) @type.builtin
(type_identifier) @type
(generic_type name: (identifier) @type)
(generic_type name: (type_identifier) @type)
(channel_constructor "chan" @function.builtin)

; Contracts
(requires_clause "requires" @keyword.contract)
(ensures_clause "ensures" @keyword.contract)
(invariant_clause "invariant" @keyword.contract)
((identifier) @function.builtin
  (#any-of? @function.builtin "old" "result"))

; Calls
(postfix_expression
  (primary_expression (identifier) @function.call)
  (arguments))

; Fields
(postfix_expression field: (identifier) @property)

; Result and option constructors
((identifier) @function.builtin
  (#any-of? @function.builtin "ok" "err" "some"))

; Keywords
(break_statement) @keyword
(continue_statement) @keyword
[
  "fn"
  "let"
  "mut"
  "if"
  "else"
  "while"
  "for"
  "in"
  "match"
  "return"
  "struct"
  "trait"
  "impl"
  "dyn"
  "const"
  "import"
  "test"
  "extern"
] @keyword

[
  "true"
  "false"
] @boolean

"none" @constant.builtin

; Operators
[
  "+"
  "-"
  "*"
  "/"
  "%"
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "&&"
  "||"
  "!"
  "="
  "+="
  "-="
  "*="
  "/="
  "|>"
  ".."
  "?"
  "->"
  "=>"
  "|"
] @operator

; Punctuation
[
  "("
  ")"
  "{"
  "}"
  "["
  "]"
  ","
  ";"
  ":"
  "."
] @punctuation.bracket
