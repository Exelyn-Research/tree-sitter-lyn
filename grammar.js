module.exports = grammar({
  name: 'lyn',

  extras: $ => [
    /\s/,
    $.line_comment,
    $.block_comment,
  ],

  word: $ => $.identifier,

  rules: {
    source_file: $ => repeat($._top_level),

    _top_level: $ => choice(
      $.import_declaration,
      $.const_declaration,
      $.struct_declaration,
      $.trait_declaration,
      $.impl_declaration,
      $.function_declaration,
      $.test_declaration,
      $.cimport_declaration,
      $.let_statement,
    ),

    import_declaration: $ => seq(
      'import',
      field('module', $.dotted_name),
    ),

    dotted_name: $ => seq(
      $.identifier,
      repeat(seq('.', $.identifier)),
    ),

    const_declaration: $ => seq(
      'const',
      field('name', $.identifier),
      ':',
      field('type', $._type),
      '=',
      field('value', $._expression),
    ),

    struct_declaration: $ => seq(
      'struct',
      field('name', $.type_identifier),
      '{',
      repeat(choice(
        $.field_declaration,
        $.invariant_clause,
      )),
      '}',
    ),

    field_declaration: $ => seq(
      field('name', $.identifier),
      ':',
      field('type', $._type),
      optional(seq('=', field('default', $._expression))),
    ),

    invariant_clause: $ => seq(
      'invariant',
      field('condition', $._expression),
    ),

    test_declaration: $ => seq(
      'test',
      field('name', $.string),
      field('body', $.block),
    ),

    attribute: $ => seq(
      '@',
      field('name', $.identifier),
      '(',
      optional(field('value', $.string)),
      ')',
    ),

    cimport_declaration: $ => seq(
      '@',
      'cimport',
      '(',
      field('header', $.string),
      ')',
      optional(';'),
    ),

    trait_declaration: $ => seq(
      'trait',
      field('name', $.type_identifier),
      '{',
      repeat($.function_declaration),
      '}',
    ),

    impl_declaration: $ => seq(
      'impl',
      field('trait', $.type_identifier),
      'for',
      field('type', $.type_identifier),
      '{',
      repeat($.function_declaration),
      '}',
    ),

    function_declaration: $ => seq(
      repeat($.attribute),
      optional(seq('extern', field('abi', $.string))),
      'fn',
      field('name', $.identifier),
      optional($.type_parameters),
      field('parameters', $.parameter_list),
      optional(seq('->', field('return_type', $._type))),
      repeat($._contract_clause),
      optional(choice($.block, ';')),
    ),

    parameter_list: $ => seq(
      '(',
      optional(seq(
        $.parameter,
        repeat(seq(',', $.parameter)),
        optional(','),
      )),
      ')',
    ),

    parameter: $ => choice(
      'self',
      seq(
        field('name', $.identifier),
        ':',
        field('type', $._type),
      ),
    ),

    type_parameters: $ => seq(
      '<',
      $.type_parameter,
      repeat(seq(',', $.type_parameter)),
      '>',
    ),

    type_parameter: $ => seq(
      field('name', $.identifier),
      ':',
      field('bound', $.type_identifier),
    ),

    _contract_clause: $ => choice(
      $.requires_clause,
      $.ensures_clause,
    ),

    requires_clause: $ => seq(
      'requires',
      field('condition', $._expression),
    ),

    ensures_clause: $ => seq(
      'ensures',
      field('condition', $._expression),
    ),

    block: $ => seq(
      '{',
      repeat($._statement),
      '}',
    ),

    _statement: $ => choice(
      $.let_statement,
      $.assignment_statement,
      $.if_statement,
      $.while_statement,
      $.for_statement,
      $.match_statement,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      $.expression_statement,
      $.empty_statement,
    ),

    let_statement: $ => seq(
      'let',
      optional('mut'),
      field('name', $.identifier),
      optional(seq(':', field('type', $._type))),
      '=',
      field('value', $._expression),
    ),

    assignment_statement: $ => seq(
      field('target', $._expression),
      field('operator', choice('=', '+=', '-=', '*=', '/=')),
      field('value', $._expression),
    ),

    if_statement: $ => prec(1, seq(
      'if',
      field('condition', $._expression),
      field('consequence', $.block),
      optional(seq('else', field('alternative', choice($.if_statement, $.block)))),
    )),

    while_statement: $ => seq(
      'while',
      field('condition', $._expression),
      field('body', $.block),
    ),

    for_statement: $ => seq(
      'for',
      field('variable', $.identifier),
      'in',
      field('iterable', $._expression),
      field('body', $.block),
    ),

    match_statement: $ => seq(
      'match',
      field('value', $._expression),
      '{',
      repeat($.match_arm),
      '}',
    ),

    match_arm: $ => seq(
      field('pattern', $.pattern),
      repeat(seq('|', field('pattern', $.pattern))),
      '=>',
      field('body', choice($.block, $._statement)),
      optional(','),
    ),

    pattern: $ => choice(
      '_',
      $.integer,
      $.float,
      $.string,
      'true',
      'false',
      $.none_pattern,
      $.range_pattern,
      $.constructor_pattern,
      $.identifier,
    ),

    none_pattern: $ => seq('none', optional(seq('(', ')'))),

    range_pattern: $ => seq(
      field('start', $.integer),
      '..',
      field('end', $.integer),
    ),

    constructor_pattern: $ => seq(
      field('constructor', choice('ok', 'err', 'some', $.identifier)),
      '(',
      optional(field('binding', $.identifier)),
      ')',
    ),

    return_statement: $ => prec.right(seq(
      'return',
      optional(field('value', $._expression)),
    )),

    break_statement: $ => 'break',

    continue_statement: $ => 'continue',

    expression_statement: $ => $._expression,

    empty_statement: $ => ';',

    _expression: $ => $.pipeline_expression,

    pipeline_expression: $ => prec.left(seq(
      $.logical_or_expression,
      repeat(seq('|>', $.logical_or_expression)),
    )),

    logical_or_expression: $ => prec.left(seq(
      $.logical_and_expression,
      repeat(seq('||', $.logical_and_expression)),
    )),

    logical_and_expression: $ => prec.left(seq(
      $.equality_expression,
      repeat(seq('&&', $.equality_expression)),
    )),

    equality_expression: $ => prec.left(seq(
      $.comparison_expression,
      repeat(seq(choice('==', '!='), $.comparison_expression)),
    )),

    comparison_expression: $ => prec.left(seq(
      $.range_expression,
      repeat(seq(choice('<', '<=', '>', '>='), $.range_expression)),
    )),

    range_expression: $ => prec.left(seq(
      $.additive_expression,
      optional(seq('..', $.additive_expression)),
    )),

    additive_expression: $ => prec.left(seq(
      $.multiplicative_expression,
      repeat(seq(choice('+', '-'), $.multiplicative_expression)),
    )),

    multiplicative_expression: $ => prec.left(seq(
      $.unary_expression,
      repeat(seq(choice('*', '/', '%'), $.unary_expression)),
    )),

    unary_expression: $ => choice(
      $.postfix_expression,
      seq(choice('-', '!'), $.unary_expression),
    ),

    postfix_expression: $ => prec.right(seq(
      $.primary_expression,
      repeat(choice(
        prec(2, $.arguments),
        seq('.', field('field', $.identifier)),
        seq('[', field('index', $._expression), ']'),
        '?',
      )),
    )),

    primary_expression: $ => choice(
      $.integer,
      $.float,
      $.string,
      $.raw_string,
      $.boolean,
      $.none_literal,
      $.null_literal,
      $.identifier,
      $.type_identifier,
      $.list_literal,
      $.struct_literal,
      $.lambda,
      $.if_expression,
      $.channel_constructor,
      seq('(', $._expression, ')'),
    ),

    arguments: $ => seq(
      '(',
      optional(seq(
        $._expression,
        repeat(seq(',', $._expression)),
        optional(','),
      )),
      ')',
    ),

    list_literal: $ => seq(
      '[',
      optional(seq(
        $._expression,
        repeat(seq(',', $._expression)),
        optional(','),
      )),
      ']',
    ),

    struct_literal: $ => prec(2, seq(
      field('type', $.type_identifier),
      '{',
      optional(seq(
        $.field_initializer,
        repeat(seq(',', $.field_initializer)),
        optional(','),
      )),
      '}',
    )),

    field_initializer: $ => seq(
      field('name', $.identifier),
      ':',
      field('value', $._expression),
    ),

    lambda: $ => choice(
      seq('||', field('body', choice($._expression, $.block))),
      seq(
        '|',
        optional(seq(
          $.parameter,
          repeat(seq(',', $.parameter)),
          optional(','),
        )),
        '|',
        field('body', choice($._expression, $.block)),
      ),
    ),

    if_expression: $ => seq(
      'if',
      field('condition', $._expression),
      field('consequence', $.block),
      'else',
      field('alternative', choice($.if_expression, $.block)),
    ),

    channel_constructor: $ => prec(1, seq(
      'chan',
      '<',
      field('type', $._type),
      '>',
      field('arguments', $.arguments),
    )),

    _type: $ => choice(
      $.builtin_type,
      $.type_identifier,
      $.generic_type,
      $.dynamic_type,
    ),

    dynamic_type: $ => seq('dyn', field('trait', $.type_identifier)),

    builtin_type: $ => choice(
      'int',
      'float',
      'str',
      'bool',
      'void',
      'Json',
      'Db',
      'HttpServer',
      'HttpRequest',
      'HttpResponse',
      'Request',
      'Response',
      'Fn',
      'Task',
      'Mutex',
      'ProcessOutput',
      'Regex',
      'WebSocket',
      'cstr',
      'ptr',
      'null',
    ),

    generic_type: $ => seq(
      field('name', choice($.identifier, $.type_identifier)),
      '<',
      field('type', $._type),
      repeat(seq(',', field('type', $._type))),
      '>',
    ),

    boolean: $ => choice('true', 'false'),

    none_literal: $ => 'none',

    null_literal: $ => 'null',

    integer: $ => token(choice(
      /0[xX][0-9A-Fa-f_]+/,
      /0[bB][01_]+/,
      /[0-9][0-9_]*/,
    )),

    float: $ => token(choice(
      /[0-9][0-9_]*\.[0-9_]+([eE][+-]?[0-9_]+)?/,
      /[0-9][0-9_]*[eE][+-]?[0-9_]+/,
    )),

    string: $ => seq(
      '"',
      repeat(choice(
        $.escape_sequence,
        $.interpolation,
        /[^"\\{\n]+/,
      )),
      '"',
    ),

    escape_sequence: $ => token(seq('\\', choice(
      'n', 't', 'r', '"', '\\', '{', '}', '0',
    ))),

    interpolation: $ => seq(
      '{',
      field('value', $._expression),
      '}',
    ),

    raw_string: $ => choice(
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(hashes => {
        const fence = '"' + '#'.repeat(hashes);
        const content = hashes === 0
          ? /[^"]/
          : choice(/[^"]/, seq('"', new RegExp(`#{0,${hashes - 1}}[^#]`)));
        return seq(
          'r' + '#'.repeat(hashes) + '"',
          repeat(content),
          fence,
        );
      }),
    ),

    line_comment: $ => token(seq('//', /[^\n]*/)),

    block_comment: $ => token(seq(
      '/*',
      /[^*]*\*+([^/*][^*]*\*+)*/,
      '/',
    )),

    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,

    type_identifier: $ => token(prec(1, /[A-Z][a-zA-Z0-9_]*/)),
  },
});
