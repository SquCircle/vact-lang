// 词法器
class Lexer {

	constructor(input) {
		this.code = input;
		this.length = input.length;
		this.pos = 0;
		this.line = 1;
		this.column = 1;

		this.windowLeft = 1;
		this.windowRight = 2;

		this.tokenType = Object.freeze({
			// 数字
			NUMBER: "NUMBER",
			// 字符串
			DOUBLE_STRING: "DOUBLE_STRING",
			SINGLE_STRING: "SINGLE_STRING",

			STRING: "STRING",

			// 标识符
			IDENTIFIER: "IDENTIFIER",
			// 标签
			LABEL: "LABEL",

			// 单字符
			PLUS: "PLUS", // +
			MINUS: "MINUS", // -
			DIVIS: "DIVIS", // /
			MULTI: "MULTI", // *
			POWER: "POWER", // ^

			COMMA: "COMMA", // ,
			DOT: "DOT", // .
			SEMICOLON: "SEMICOLON", // ;

			LEFT_PAREN: "LEFT_PAREN", // (
			RIGHT_PAREN: "RIGHT_PAREN", // )
			LEFT_BRACE: "LEFT_BRACE", // {
			RIGHT_BRACE: "RIGHT_BRACE", // }
			LEFT_SQUARE: "LEFT_SQUARE", // [
			RIGHT_SQUARE: "RIGHT_SQUARE", // ]

			QUESTION: "QUESTION", // ?
			COLON: "COLON", // :

			AND: "AND", // &
			OR: "OR", // |

			// 前瞻字符
			NOT: "NOT", // !
			NOT_EQUAL: "NOT_EQUAL", // !=
			NOT_TRIPLE_EQUAL: "NOT_TRIPLE_EQUAL", // !==

			EQUAL: "EQUAL", // =
			DOUBLE_EQUAL: "DOUBLE_EQUAL", // ==
			TRIPLE_EQUAL: "TRIPLE_EQUAL", // ===

			LESS: "LESS", // <
			LESS_EQUAL: "LESS_EQUAL", // <=

			GREATER: "GREATER", // >
			GREATER_EQUAL: "GREATER_EQUAL", // >=

			// 关键字
			IF: "IF",
			ELSE: "ELSE",
			LOOP: "LOOP",
			RETURN: "RETURN",

			RIGHT_ARROW: "RIGHT_ARROW", // ->

			// 结束符
			EOF: "EOF",
		});

		this.KEYWORDS = Object.freeze({
			"if": this.tokenType.IF,
			"else": this.tokenType.ELSE,
			"loop": this.tokenType.LOOP,
			"return": this.tokenType.RETURN,
		});

		this.statusType = Object.freeze({
			NULL: "NULL",
			LINE_COMMENT: "LINE_COMMENT",
			MORE_COMMENT: "MORE_COMMENT",
			LABEL: "LABEL",
			NUMBER: "NUMBER",
			STRING: "STRING",
			NAME: "NAME",
		});

	}

	// 工具函数
	peek(n = 0) {
		const char = this.code[this.pos + n];
		if (char) {
			return char
		} else {
			return "\0"
		}
	}
	advance(n = 1) {
		for (let i = 0; i < n; i++) {
			if (this.pos >= this.length) break;
			if (this.code[this.pos] === "\n") {
				this.line++;
				this.column = 1;
			} else {
				this.column++;
			}
			this.pos++;
		}
	}

	// 状态机
	tokenize() {
		let status = this.statusType.NULL;
		this.pos = 0;
		this.line = 1;
		this.column = 1;
		let buffer = [];
		const tokens = [];

		while (this.pos < this.length) {
			const startLine = this.line;
			const startColumn = this.column;
			//console.log(`${startLine}, ${startColumn}`)
			if (status == this.statusType.NULL) { // 状态入口
				// 注释
				if (this.peek() == "/") {
					if (this.peek(1) == "/") {
						status = this.statusType.LINE_COMMENT;
						this.advance(2);
						continue;
					}
					if (this.peek(1) == ":") {
						status = this.statusType.MORE_COMMENT;
						this.advance(2);
						continue;
					}
				}

				// 数字
				if (/[0-9]/.test(this.peek())) {
					status = this.statusType.NUMBER;
					buffer.push(this.peek());
					this.advance();
					continue;
				}

				// 双引号字符串
				if (this.peek() == "\"") {
					status = this.statusType.DOUBLE_STRING;
					this.advance();
					continue;
				}
				// 单引号字符串
				if (this.peek() == "'") {
					status = this.statusType.SINGLE_STRING;
					this.advance();
					continue;
				}

				// 标签
				if (this.peek() == "@") {
					status = this.statusType.LABEL;
					buffer.push(this.peek());
					this.advance();
					continue;
				}

				// 名字
				if (/[a-zA-Z_]/.test(this.peek())) {
					status = this.statusType.NAME;
					buffer.push(this.peek());
					this.advance();
					continue;
				}

				// 运算符
				switch (this.peek()) {
					// 多字符
					case "!": // 感叹号
						if (this.peek(1) == "=") {
							if (this.peek(2) == "=") {
								// 严格不等号
								tokens.push({
									type: this.tokenType.NOT_TRIPLE_EQUAL,
									value: "!==",
									line: startLine,
									column: startColumn,
								});
								this.advance(3);
							} else {
								// 不等号
								tokens.push({
									type: this.tokenType.NOT_EQUAL,
									value: "!=",
									line: startLine,
									column: startColumn,
								});
								this.advance(2);
							}
						} else {
							// 逻辑非
							tokens.push({
								type: this.tokenType.NOT,
								value: "!",
								line: startLine,
								column: startColumn,
							});
							this.advance();
						}
						continue;

					case "=": // 等号
						if (this.peek(1) == "=") {
							if (this.peek(2) == "=") {
								// 严格等号
								tokens.push({
									type: this.tokenType.TRIPLE_EQUAL,
									value: "===",
									line: startLine,
									column: startColumn,
								});
								this.advance(3);
							} else {
								// 双等号
								tokens.push({
									type: this.tokenType.DOUBLE_EQUAL,
									value: "==",
									line: startLine,
									column: startColumn,
								});
								this.advance(2);
							}
						} else {
							// 赋值等号
							tokens.push({
								type: this.tokenType.EQUAL,
								value: "=",
								line: startLine,
								column: startColumn,
							});
							this.advance();
						}
						continue;

					case "<": // 小于号
						if (this.peek(1) == "=") {
							// 小于等于
							tokens.push({
								type: this.tokenType.LESS_EQUAL,
								value: "<=",
								line: startLine,
								column: startColumn,
							});
							this.advance(2);
						} else {
							// 小于
							tokens.push({
								type: this.tokenType.LESS,
								value: "<",
								line: startLine,
								column: startColumn,
							});
							this.advance();
						}
						continue;

					case ">": // 大于号
						if (this.peek(1) == "=") {
							// 大于等于
							tokens.push({
								type: this.tokenType.GREATER_EQUAL,
								value: ">=",
								line: startLine,
								column: startColumn,
							});
							this.advance(2)
						} else {
							// 大于
							tokens.push({
								type: this.tokenType.GREATER,
								value: ">",
								line: startLine,
								column: startColumn,
							});
							this.advance();
						}
						continue;

					case "-": // 减号
						if (this.peek(1) == ">") {
							// 右箭头
							tokens.push({
								type: this.tokenType.RIGHT_ARROW,
								value: "->",
								line: startLine,
								column: startColumn,
							});
							this.advance(2);
						} else {
							// 减号
							tokens.push({
								type: this.tokenType.MINUS,
								value: "-",
								line: startLine,
								column: startColumn,
							});
							this.advance();
						}
						continue;

						// 单字符
					case "+":
						tokens.push({
							type: this.tokenType.PLUS,
							value: "+",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "/":
						tokens.push({
							type: this.tokenType.DIVIS,
							value: "/",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "*":
						tokens.push({
							type: this.tokenType.MULTI,
							value: "*",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "^":
						tokens.push({
							type: this.tokenType.POWER,
							value: "^",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case ",":
						tokens.push({
							type: this.tokenType.COMMA,
							value: ",",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case ".":
						tokens.push({
							type: this.tokenType.DOT,
							value: ".",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case ";":
						tokens.push({
							type: this.tokenType.SEMICOLON,
							value: ";",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "(":
						tokens.push({
							type: this.tokenType.LEFT_PAREN,
							value: "(",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case ")":
						tokens.push({
							type: this.tokenType.RIGHT_PAREN,
							value: ")",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "{":
						tokens.push({
							type: this.tokenType.LEFT_BRACE,
							value: "{",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "}":
						tokens.push({
							type: this.tokenType.RIGHT_BRACE,
							value: "}",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "[":
						tokens.push({
							type: this.tokenType.LEFT_SQUARE,
							value: "[",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "]":
						tokens.push({
							type: this.tokenType.RIGHT_SQUARE,
							value: "]",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

						/*
						case "?":
							tokens.push({
								type: this.tokenType.QUESTION,
								value: "?",
								line: startLine,
								column: startColumn,
							});
							this.advance();
							continue;
						*/

					case ":":
						tokens.push({
							type: this.tokenType.COLON,
							value: ":",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "&":
						tokens.push({
							type: this.tokenType.AND,
							value: "&",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

					case "|":
						tokens.push({
							type: this.tokenType.OR,
							value: "|",
							line: startLine,
							column: startColumn,
						});
						this.advance();
						continue;

				}

				// 空白字符
				if (/\s/.test(this.peek())) {
					this.advance();
					continue;
				}

				throw new SyntaxError(`未知的符号"${this.peek()}" 位于行${this.line} 列${this.column}`);

			} else {
				switch (status) {
					// 注释
					case this.statusType.LINE_COMMENT:
						if (this.peek() == "\n") {
							status = this.statusType.NULL;
						}
						this.advance();
						continue;
					case this.statusType.MORE_COMMENT:
						if (this.peek() == ":" && this.peek(1) == "/") {
							status = this.statusType.NULL;
							this.advance(2);
						} else this.advance();
						continue;

						// 双引号字符串
					case this.statusType.DOUBLE_STRING:
						if (this.peek() == "\n") {
							throw new SyntaxError(`未闭合的双引号字符串 位于行${this.line} 列${this.column}`);
						} else if (this.peek() == "\\") {
							const escape = this.peek(1);
							if (escape == "\0") throw new SyntaxError(`未闭合的字符串 位于行${this.line} 列${this.column}`);
							switch (escape) {
								case "'":
									buffer.push("'");
									break;
								case "\"":
									buffer.push("\"");
									break;
								case "\\":
									buffer.push("\\");
									break;
								case "n":
									buffer.push("\n");
									break;
								case "r":
									buffer.push("\r");
									break;
								case "t":
									buffer.push("\t");
									break;
								default:
									throw new SyntaxError(`未知的转义字符"\\${escape} 位于行${this.line} 列${this.column}"`);
							}
							this.advance(2);
							continue;
						} else if (this.peek() != "\"") {
							buffer.push(this.peek());
							this.advance();
							continue;
						} else {
							tokens.push({
								type: this.tokenType.STRING,
								value: buffer.join(""),
								line: startLine,
								column: startColumn,
							});
							buffer = [];
							this.advance();
							status = this.statusType.NULL;
							continue;
						}

						// 单引号字符串
					case this.statusType.SINGLE_STRING:
						if (this.peek() == "\n") {
							throw new SyntaxError(`未闭合的单引号字符串 位于行${this.line} 列${this.column}`);
						} else if (this.peek() == "\\") {
							const escape = this.peek(1);
							if (escape == "\0") throw new SyntaxError(`未闭合的字符串 位于行${this.line} 列${this.column}`);
							switch (escape) {
								case "'":
									buffer.push("'");
									break;
								case "\"":
									buffer.push("\"");
									break;
								case "\\":
									buffer.push("\\");
									break;
								case "n":
									buffer.push("\n");
									break;
								case "r":
									buffer.push("\r");
									break;
								case "t":
									buffer.push("\t");
									break;
								default:
									throw new SyntaxError(`未知的转义字符"\\${escape} 位于行${this.line} 列${this.column}"`);
							}
							this.advance(2);
							continue;
						} else if (this.peek() != "'") {
							buffer.push(this.peek());
							this.advance();
							continue;
						} else {
							tokens.push({
								type: this.tokenType.STRING,
								value: buffer.join(""),
								line: startLine,
								column: startColumn,
							});
							buffer = [];
							this.advance();
							status = this.statusType.NULL;
							continue;
						}

						// 数字
					case this.statusType.NUMBER:
						if (/[0-9]/.test(this.peek())) {
							buffer.push(this.peek());
							this.advance();
							continue;
						} else if (this.peek() == ".") {
							if (buffer.includes(".")) {
								tokens.push({
									type: this.tokenType.NUMBER,
									value: parseFloat(buffer.join("")),
									line: startLine,
									column: startColumn,
								});
								buffer = [];
								status = this.statusType.NULL;
								continue;
							}
							if (!/[0-9]/.test(this.peek(1))) {
								tokens.push({
									type: this.tokenType.NUMBER,
									value: parseFloat(buffer.join("")),
									line: startLine,
									column: startColumn,
								});
								buffer = [];
								status = this.statusType.NULL;
								continue;
							} else {
								buffer.push(this.peek());
								this.advance();
								continue;
							}
						} else {
							tokens.push({
								type: this.tokenType.NUMBER,
								value: parseFloat(buffer.join("")),
								line: startLine,
								column: startColumn,
							});
							buffer = [];
							status = this.statusType.NULL;
							continue;
						}
						break;

						// 标签
					case this.statusType.LABEL:
						if (/[a-zA-Z0-9_]/.test(this.peek())) {
							buffer.push(this.peek());
							this.advance();
							continue;
						} else {
							tokens.push({
								type: this.tokenType.LABEL,
								value: buffer.join(""),
								line: startLine,
								column: startColumn,
							});
							buffer = [];
							status = this.statusType.NULL;
							continue;
						}

						// 标识符
					case this.statusType.NAME:
						if (/[a-zA-Z0-9_]/.test(this.peek())) {
							buffer.push(this.peek());
							this.advance();
							continue;
						} else {
							const name = buffer.join("");
							const type = this.KEYWORDS[name] ? this.KEYWORDS[name] : this.tokenType.IDENTIFIER;
							tokens.push({
								type: type,
								value: name,
								line: startLine,
								column: startColumn,
							});
							buffer = [];
							status = this.statusType.NULL;
							continue;
						}
				}
			}
		}
		if (status != this.statusType.NULL) {
			switch (status) {
				case this.statusType.SINGLE_STRING:
					throw new SyntaxError(`未闭合的单引号字符串 位于行${this.line} 列${this.column}`);
					break;
				case this.statusType.DOUBLE_STRING:
					throw new SyntaxError(`未闭合的双引号字符串 位于行${this.line} 列${this.column}`);
					break;
				case this.statusType.NUMBER:
					tokens.push({
						type: this.tokenType.NUMBER,
						value: parseFloat(buffer.join("")),
						line: startLine,
						column: startColumn,
					});
					break;
				case this.statusType.LABEL:
					tokens.push({
						type: this.tokenType.LABEL,
						value: buffer.join(""),
						line: startLine,
						column: startColumn,
					});
					break;
				case this.statusType.NAME:
					const name = buffer.join("");
					const type = this.KEYWORDS[name] ? this.KEYWORDS[name] : this.tokenType.IDENTIFIER;
					tokens.push({
						type: type,
						value: name,
						line: startLine,
						column: startColumn,
					});
					break;
			}
		}
		tokens.push({
			type: this.tokenType.EOF,
			value: "\0",
			line: this.line,
			column: this.column,
		});

		return tokens;
	}

}

// 语法分析器（修复版）
class Parser {
	constructor(input) {
		this.tokens = input;
		this.pos = 0;

		this.tokenType = Object.freeze({
			NUMBER: "NUMBER",
			STRING: "STRING",
			IDENTIFIER: "IDENTIFIER",
			LABEL: "LABEL",
			PLUS: "PLUS",
			MINUS: "MINUS",
			DIVIS: "DIVIS",
			MULTI: "MULTI",
			POWER: "POWER",
			COMMA: "COMMA",
			DOT: "DOT",
			SEMICOLON: "SEMICOLON",
			LEFT_PAREN: "LEFT_PAREN",
			RIGHT_PAREN: "RIGHT_PAREN",
			LEFT_BRACE: "LEFT_BRACE",
			RIGHT_BRACE: "RIGHT_BRACE",
			LEFT_SQUARE: "LEFT_SQUARE",
			RIGHT_SQUARE: "RIGHT_SQUARE",
			QUESTION: "QUESTION",
			COLON: "COLON",
			AND: "AND",
			OR: "OR",
			NOT: "NOT",
			NOT_EQUAL: "NOT_EQUAL",
			NOT_TRIPLE_EQUAL: "NOT_TRIPLE_EQUAL",
			EQUAL: "EQUAL",
			DOUBLE_EQUAL: "DOUBLE_EQUAL",
			TRIPLE_EQUAL: "TRIPLE_EQUAL",
			LESS: "LESS",
			LESS_EQUAL: "LESS_EQUAL",
			GREATER: "GREATER",
			GREATER_EQUAL: "GREATER_EQUAL",
			IF: "IF",
			ELSE: "ELSE",
			LOOP: "LOOP",
			RETURN: "RETURN",
			RIGHT_ARROW: "RIGHT_ARROW",
			EOF: "EOF",
		});

		this.KEYWORDS = Object.freeze([
			this.tokenType.IF,
			this.tokenType.ELSE,
			this.tokenType.LOOP,
			this.tokenType.RETURN,
		]);

		this.nodeType = Object.freeze({
			PROGRAM: "PROGRAM",
			ASSIGN: "ASSIGN",
			IDENT: "IDENT",
			LABEL: "LABEL",
			BLOCK: "BLOCK",
			IF: "IF",
			IF_ELSE: "IF_ELSE",
			RETURN: "RETURN",
			LOOP: "LOOP",
			LITERAL: "LITERAL",
			OPERA: "OPERA",
			CALL: "CALL",
			MEMBER: "MEMBER",
			INDEX: "INDEX",

			ARRAY: "ARRAY",
			OBJECT: "OBJECT",
			NULL: null, // 保留作为空标记
		});

		this.literalType = Object.freeze({
			NUMBER: "NUMBER",
			STRING: "STRING",
			BOOLEAN: "BOOLEAN",
		});

		this.operaType = Object.freeze({
			ADD: "ADD",
			SUB: "SUB",
			MUL: "MUL",
			DIV: "DIV",
			POW: "POW",
			AND: "AND",
			OR: "OR",
			EQUAL: "EQUAL", // ==
			NOT_EQUAL: "NOT_EQUAL", // !=
			NOT: "NOT", // !
			STRICT_EQUAL: "STRICT_EQUAL", // ===
			STRICT_NOT_EQUAL: "STRICT_NOT_EQUAL", // !==
			LESS: "LESS",
			LESS_EQUAL: "LESS_EQUAL",
			GREATER: "GREATER",
			GREATER_EQUAL: "GREATER_EQUAL",
		});
	}

	// ---------- 工具方法 ----------
	error(msg) {
		const token = this.peek();
		throw new Error(`${msg}，位于行 ${token.line} 列${token.column}`);
	}

	peek(n = 0) {
		return this.tokens[this.pos + n] || {
			type: this.tokenType.EOF,
			value: '\0'
		};
	}

	advance() {
		const token = this.peek();
		this.pos++;
		return token;
	}

	match(expType) {
		const token = this.peek();
		if (token.type === expType) {
			this.pos++;
			return token;
		}
		this.error(`期望 ${expType}，实际得到 ${token.type} : ${token.value}`);
	}

	// ---------- 解析入口 ----------
	parse() {
		this.pos = 0;
		return this.parseProgram();
	}

	parseProgram() {
		const body = [];
		while (this.peek().type !== this.tokenType.EOF) {
			body.push(this.parseStatement());
		}
		return {
			type: this.nodeType.PROGRAM,
			attr: {
				body
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	// ---------- 语句解析 ----------
	parseStatement() {
		const tok = this.peek();

		// 块语句（以 { 开头）
		/*
		if (tok.type === this.tokenType.LEFT_BRACE) {
			const stmt = this.parseBlock();
			this.consumeSemicolon();
			return stmt;
		}
		*/

		// 关键字语句
		if (this.KEYWORDS.includes(tok.type)) {
			return this.parseKeyword(); // 后续实现 if/else/loop/return
		}

		// 标识符开头的语句：赋值、调用、数组/点操作
		/*
		if (tok.type === this.tokenType.IDENTIFIER) {
			const next = this.peek(1);
			if (next.type === this.tokenType.EQUAL) {
				const stmt = this.parseAssignOrExpr();
				this.consumeSemicolon();
				return stmt;
			} else if (next.type === this.tokenType.LEFT_PAREN) {
				const stmt = this.parseCallment();
				this.consumeSemicolon();
				return stmt;
			} else {
				// 单纯表达式（如 a + b）或标识符单独一行
				const stmt = this.parseExpression();
				this.consumeSemicolon();
				return stmt;
			}
		}
		*/

		// 其他表达式（数字、字符串、括号等）
		const stmt = this.parseAssignOrExpr();
		this.consumeSemicolon();
		return stmt;
	}

	// 消费可选的分号
	consumeSemicolon() {
		if (this.peek().type === this.tokenType.SEMICOLON) {
			this.advance();
		}
	}

	// ---------- 赋值 ----------
	parseLeftHandSide() {
		let expr = null;
		const tok = this.peek();
		if (tok.type === this.tokenType.IDENTIFIER) {
			expr = this.parseIdentifier();
		} else if (tok.type === this.tokenType.LEFT_PAREN) {
			this.advance();
			expr = this.parseExpression();
			this.match(this.tokenType.RIGHT_PAREN);
		} else {
			this.error(`赋值左值期望标识符，实际得到 ${tok.type}`);
		}

		while (true) {
			const next = this.peek();
			if (next.type === this.tokenType.DOT) {
				this.advance();
				const propToken = this.peek();
				if (propToken.type !== this.tokenType.IDENTIFIER) {
					this.error(`属性访问期望得到标识符，实际得到${propToken.type} ${propToken.value}`);
				}
				expr = this.parseMember(expr);
				this.advance();
			} else if (next.type === this.tokenType.LEFT_SQUARE) {
				this.advance();
				const innerExpr = this.parseExpression();
				expr = this.parseIndex(expr, innerExpr);
				this.match(this.tokenType.RIGHT_SQUARE);
			} else {
				break;
			}
		}
		return expr;
	}

	parseAssignOrExpr() {
		const savePos = this.pos;
		try {
			const left = this.parseLeftHandSide();
			if (this.peek().type === this.tokenType.EQUAL) {
				this.advance(); // 消耗 '='
				let right = this.parseExpression();;

				return {
					type: this.nodeType.ASSIGN,
					attr: {
						left,
						right
					},
					line: this.peek().line,
					column: this.peek().column,
				};
			} else {
				// 不是赋值，回退并解析为普通表达式
				this.pos = savePos;
				return this.parseExpression();
			}
		} catch (e) {
			// 解析左值失败（例如以数字开头），回退到表达式
			this.pos = savePos;
			return this.parseExpression();
		}
	}

	// ---------- 标识符 ----------
	parseIdentifier() {
		const token = this.advance();
		if (token.type !== this.tokenType.IDENTIFIER) {
			this.error(`期望标识符，实际得到 ${token.type}`);
		}
		return {
			type: this.nodeType.IDENT,
			attr: {
				value: token.value
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	// ---------- 函数调用 ----------
	parseCallment(func) {
		// const func = this.parseIdentifier();
		this.match(this.tokenType.LEFT_PAREN);
		const params = [];
		if (this.peek().type !== this.tokenType.RIGHT_PAREN) {
			do {
				params.push(this.parseExpression());
			} while (this.peek().type === this.tokenType.COMMA && this.advance());
		}
		this.match(this.tokenType.RIGHT_PAREN);
		return {
			type: this.nodeType.CALL,
			attr: {
				func,
				params
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	// ---------- 块 { label? (params?) -> body } ----------
	parseBlock() {
		this.match(this.tokenType.LEFT_BRACE);

		let label = null;
		if (this.peek().type === this.tokenType.LABEL) {
			label = this.parseLabel();
		}

		let params = null;
		if (this.peek().type === this.tokenType.LEFT_PAREN) {
			this.advance(); // 左括号
			params = [];
			if (this.peek().type !== this.tokenType.RIGHT_PAREN) {
				do {
					params.push(this.parseIdentifier());
				} while (this.peek().type === this.tokenType.COMMA && this.advance());
			}
			this.match(this.tokenType.RIGHT_PAREN);
			this.match(this.tokenType.RIGHT_ARROW);
		}

		let body = [];
		while (this.peek().type !== this.tokenType.RIGHT_BRACE) {
			body.push(this.parseStatement());
		}
		this.match(this.tokenType.RIGHT_BRACE);

		return {
			type: this.nodeType.BLOCK,
			attr: {
				label,
				params,
				body
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	parseLabel() {
		const token = this.advance();
		if (token.type !== this.tokenType.LABEL) {
			this.error(`期望标签，实际得到 ${token.type}`);
		}
		return {
			type: this.nodeType.LABEL,
			attr: {
				value: token.value
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	// ---------- 表达式解析（优先级分层） ----------
	parseExpression() {
		return this.parseLogicalOr();
	}

	parseLogicalOr() {
		let left = this.parseLogicalAnd();
		while (this.peek().type === this.tokenType.OR) {
			this.advance();
			const right = this.parseLogicalAnd();
			left = this.makeOpera(left, right, this.operaType.OR);
		}
		return left;
	}

	parseLogicalAnd() {
		let left = this.parseComparison();
		while (this.peek().type === this.tokenType.AND) {
			this.advance();
			const right = this.parseComparison();
			left = this.makeOpera(left, right, this.operaType.AND);
		}
		return left;
	}

	parseComparison() {
		let left = this.parseAdditive();
		const tok = this.peek();
		const type = tok.type;
		if (type === this.tokenType.LESS || type === this.tokenType.LESS_EQUAL ||
			type === this.tokenType.GREATER || type === this.tokenType.GREATER_EQUAL ||
			type === this.tokenType.DOUBLE_EQUAL || type === this.tokenType.TRIPLE_EQUAL ||
			type === this.tokenType.NOT_EQUAL || type === this.tokenType.NOT_TRIPLE_EQUAL) {
			this.advance();
			const right = this.parseAdditive();
			let op;
			switch (type) {
				case this.tokenType.LESS:
					op = this.operaType.LESS;
					break;
				case this.tokenType.LESS_EQUAL:
					op = this.operaType.LESS_EQUAL;
					break;
				case this.tokenType.GREATER:
					op = this.operaType.GREATER;
					break;
				case this.tokenType.GREATER_EQUAL:
					op = this.operaType.GREATER_EQUAL;
					break;
				case this.tokenType.DOUBLE_EQUAL:
					op = this.operaType.EQUAL;
					break;
				case this.tokenType.TRIPLE_EQUAL:
					op = this.operaType.STRICT_EQUAL;
					break;
				case this.tokenType.NOT_EQUAL:
					op = this.operaType.NOT_EQUAL;
					break;
				case this.tokenType.NOT_TRIPLE_EQUAL:
					op = this.operaType.STRICT_NOT_EQUAL;
					break;
			}
			return this.makeOpera(left, right, op);
		}
		return left;
	}

	parseAdditive() {
		let left = this.parseMultiplicative();
		while (this.peek().type === this.tokenType.PLUS || this.peek().type === this.tokenType.MINUS) {
			const op = this.advance().type === this.tokenType.PLUS ? this.operaType.ADD : this.operaType.SUB;
			const right = this.parseMultiplicative();
			left = this.makeOpera(left, right, op);
		}
		return left;
	}

	parseMultiplicative() {
		let left = this.parsePower();
		while (this.peek().type === this.tokenType.MULTI || this.peek().type === this.tokenType.DIVIS) {
			const op = this.advance().type === this.tokenType.MULTI ? this.operaType.MUL : this.operaType.DIV;
			const right = this.parsePower();
			left = this.makeOpera(left, right, op);
		}
		return left;
	}

	parsePower() {
		let left = this.parseUnary();
		if (this.peek().type === this.tokenType.POWER) {
			this.advance();
			const right = this.parsePower(); // 右结合
			left = this.makeOpera(left, right, this.operaType.POW);
		}
		return left;
	}

	parseUnary() {
		const tok = this.peek();
		if (tok.type === this.tokenType.NOT || tok.type === this.tokenType.MINUS) {
			this.advance();
			const operand = this.parseUnary();
			const op = tok.type === this.tokenType.NOT ? this.operaType.NOT : this.operaType.SUB;
			return this.makeOpera(null, operand, op); // 一元运算 left 为 null
		}
		return this.parsePrimary();
	}

	parsePrimary() {
		const tok = this.peek();
		let expr = null;
		if (tok.type === this.tokenType.NUMBER) {
			this.advance();
			expr = {
				type: this.nodeType.LITERAL,
				attr: {
					value: Number(tok.value),
					literalType: this.literalType.NUMBER
				},
			};
		} else if (tok.type === this.tokenType.STRING) {
			this.advance();
			expr = {
				type: this.nodeType.LITERAL,
				attr: {
					value: tok.value,
					literalType: this.literalType.STRING
				},
			};
		} else if (tok.type === this.tokenType.IDENTIFIER) {
			expr = this.parseIdentifier();
		} else if (tok.type === this.tokenType.IF) {
			expr = this.parseKeyword();
		} else if (tok.type === this.tokenType.LOOP) {
			expr = this.parseKeyword();
		} else if (tok.type === this.tokenType.LEFT_BRACE) {
			if ((this.peek(1).type === this.tokenType.STRING || this.peek(1).type === this.tokenType.IDENTIFIER) && this.peek(2).type === this.tokenType.COLON) {
				expr = this.parseObject();
			} else {
				expr = this.parseBlock();
			}
		} else if (tok.type === this.tokenType.LEFT_PAREN) {
			this.advance();
			expr = this.parseExpression();
			this.match(this.tokenType.RIGHT_PAREN);
		} else if (tok.type === this.tokenType.LEFT_SQUARE) {
			expr = this.parseArray();
		} else {
			this.error(`无法解析的 primary: ${tok.type} (${tok.value})`);
		}

		while (true) {
			const next = this.peek();
			if (next.type === this.tokenType.LEFT_PAREN) {
				expr = this.parseCallment(expr);
			} else if (next.type === this.tokenType.DOT) {
				this.advance();
				const propToken = this.peek();
				if (propToken.type !== this.tokenType.IDENTIFIER) {
					this.error(`属性访问期望得到标识符，实际得到${propToken.type} ${propToken.value}`);
				}
				expr = this.parseMember(expr);
				this.advance();
			} else if (next.type === this.tokenType.LEFT_SQUARE) {
				this.advance();
				const innerExpr = this.parseExpression();
				expr = this.parseIndex(expr, innerExpr);
				this.match(this.tokenType.RIGHT_SQUARE);
			} else {
				break;
			}
		}
		return expr
	}

	parseArray() {
		const node = {
			type: this.nodeType.ARRAY,
			attr: {
				member: []
			},
		};
		this.match(this.tokenType.LEFT_SQUARE);
		if (this.peek().type !== this.tokenType.RIGHT_SQUARE) {
			do {
				node.attr.member.push(this.parseExpression());
			} while (this.peek().type === this.tokenType.COMMA && this.advance());
		}
		this.match(this.tokenType.RIGHT_SQUARE);
		return node;
	}

	parseObject() {
		const node = {
			type: this.nodeType.OBJECT,
			attr: {
				object: {}
			},
		};
		this.match(this.tokenType.LEFT_BRACE);
		if (this.peek().type !== this.tokenType.RIGHT_BRACE) {
			do {
				let key;
				if (this.peek().type === this.tokenType.STRING) {
					key = this.match(this.tokenType.STRING).value;
				} else if (this.peek().type === this.tokenType.IDENTIFIER) {
					key = this.match(this.tokenType.IDENTIFIER).value;
				} else {
					this.error(`对象键必须是字符串或标识符`);
				}
				this.match(this.tokenType.COLON);
				const value = this.parseExpression();
				node.attr.object[key] = value;
			} while (this.peek().type === this.tokenType.COMMA && this.advance());
		}
		this.match(this.tokenType.RIGHT_BRACE);
		return node;
	}

	parseMember(obj) {
		return {
			type: this.nodeType.MEMBER,
			attr: {
				object: obj,
				property: this.peek().value,
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	parseIndex(obj, inner) {
		return {
			type: this.nodeType.INDEX,
			attr: {
				object: obj,
				index: inner,
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	// 辅助生成运算节点
	makeOpera(left, right, operator) {
		return {
			type: this.nodeType.OPERA,
			attr: {
				operator,
				left,
				right
			},
			line: this.peek().line,
			column: this.peek().column,
		};
	}

	// ---------- 关键字语句（骨架，可扩展） ----------
	parseKeyword() {
		const tok = this.advance();
		switch (tok.type) {
			case this.tokenType.IF:
				// 简单实现：if (cond) stmt else stmt
				const cond = this.parseExpression();
				const thenStmt = this.parseBlock();
				let elseStmt = null;
				if (this.peek().type === this.tokenType.ELSE) {
					this.advance();
					if (this.peek().type === this.tokenType.IF) {
						elseStmt = this.parseKeyword();
					} else {
						elseStmt = this.parseBlock();
					}
				}
				this.consumeSemicolon();
				return {
					type: this.nodeType.IF,
						attr: {
							cond,
							thenBlock: thenStmt,
							elseBlock: elseStmt
						},
						line: this.peek().line,
						column: this.peek().column,
				};
			case this.tokenType.LOOP:
				// loop stmt
				const loopBody = this.parseStatement();
				this.consumeSemicolon();
				return {
					type: this.nodeType.LOOP,
						attr: {
							body: loopBody
						},
						line: this.peek().line,
						column: this.peek().column,
				};
			case this.tokenType.RETURN:
				let label = null;
				if (this.peek().type === this.tokenType.LABEL) {
					label = this.parseLabel();
				}
				let retVal = null;
				if (this.peek().type !== this.tokenType.SEMICOLON && this.peek().type !== this.tokenType.RIGHT_BRACE) {
					retVal = this.parseExpression();
				}
				this.consumeSemicolon();
				return {
					type: this.nodeType.RETURN,
						attr: {
							label,
							value: retVal
						},
						line: this.peek().line,
						column: this.peek().column,
				};
			default:
				this.error(`未知关键字: ${tok.type}`);
		}
	}
}

// 递归下降解释器
// 环境
class Enviroment {
	constructor(parent = null) {
		this.parent = parent;
		this.vars = {};
		this.logs = [];
	}

	assign(name, value) {
		if (name in this.vars) {
			this.vars[name] = value;
			return;
		}
		if (this.parent) {
			// 尝试在父环境链中查找并赋值
			this.parent.assign(name, value);
			return;
		}
		// 若没有父环境，则直接在当前环境定义（隐式创建）
		this.vars[name] = value;
	}

	get(name) {
		if (name === "true") return true;
		if (name === "false") return false;
		if (name === "null") return null;
		if (name in this.vars) return this.vars[name];
		if (this.parent) return this.parent.get(name);
		throw new Error(`未定义的变量${name}`);
	}

	def(name, value) {
		this.vars[name] = value;
	}
}

class Return extends Error {
	constructor(label = null, value) {
		super("Return");
		this.label = label;
		this.value = value;
	}
}

class Interpreter {
	constructor() {
		this.globalEnv = new Enviroment();

		this.logs = [];

		this.globalEnv.def("print", console.log);
		this.globalEnv.def("getLog", () => {
			return this.logs
		});

		this.nodeType = Object.freeze({
			PROGRAM: "PROGRAM",
			ASSIGN: "ASSIGN",
			IDENT: "IDENT",
			LABEL: "LABEL",
			BLOCK: "BLOCK",
			IF: "IF",
			IF_ELSE: "IF_ELSE",
			RETURN: "RETURN",
			LOOP: "LOOP",
			LITERAL: "LITERAL",
			OPERA: "OPERA",
			CALL: "CALL",
			MEMBER: "MEMBER",
			INDEX: "INDEX",
			ARRAY: "ARRAY",
			OBJECT: "OBJECT",
			NULL: null, // 保留作为空标记
		});
		this.operaType = Object.freeze({
			ADD: "ADD",
			SUB: "SUB",
			MUL: "MUL",
			DIV: "DIV",
			POW: "POW",
			AND: "AND",
			OR: "OR",
			EQUAL: "EQUAL", // ==
			NOT_EQUAL: "NOT_EQUAL", // !=
			NOT: "NOT", // !
			STRICT_EQUAL: "STRICT_EQUAL", // ===
			STRICT_NOT_EQUAL: "STRICT_NOT_EQUAL", // !==
			LESS: "LESS",
			LESS_EQUAL: "LESS_EQUAL",
			GREATER: "GREATER",
			GREATER_EQUAL: "GREATER_EQUAL",
		});
		this.logType = Object.freeze({
			LOG: "LOG",
			WARN: "WARN",
			ERROR: "ERROR",
		});

	}

	loc(node) {
		const line = node.line ? node.line : "?";
		const column = node.column ? node.column : "?";
		return `位于行${line} 列${column}`;
	}
	error(msg, loc) {
		this.logs.push({
			type: this.logType.ERROR,
			msg: msg,
			line: loc.line,
			column: loc.column,
		});
	}

	evaluate(node, env = this.globalEnv) {
		if (!node) return undefined;
		const loc = this.loc(node);
		switch (node.type) {
			case this.nodeType.PROGRAM: {
				let result;
				for (const stmt of node.attr.body) {
					result = this.evaluate(stmt, env);
				}
				return result;
			}
			case this.nodeType.BLOCK: {
				node.attr.env = env;
				return node;
			}
			case this.nodeType.ASSIGN: {
				const left = node.attr.left;
				const right = this.evaluate(node.attr.right, env);
				this.setValue(left, right, env);
				return right;
			}
			case this.nodeType.IDENT: {
				return env.get(node.attr.value);
			}
			case this.nodeType.LITERAL: {
				return node.attr.value;
			}
			case this.nodeType.OPERA: {
				const op = node.attr.operator;
				const left = node.attr.left;
				const right = node.attr.right;

				if (left === null) {
					const operand = this.evaluate(right, env);
					switch (op) {
						case this.operaType.NOT:
							return !operand;
						case this.operaType.SUB:
							return -operand;
						default:
							throw new Error(`未知一元运算符${op} ${loc}`);
					}
				}
				const lval = this.evaluate(left, env);
				const rval = this.evaluate(right, env);
				switch (op) {
					case this.operaType.ADD:
						if (lval && typeof lval === "object" && lval.type === this.nodeType.BLOCK) {
							if (!(rval && typeof rval === "object" && rval.type === this.nodeType.BLOCK)) {
								throw new Error(`非法的加法操作值${rval} ${loc}`);
							}
							const combineBody = [...lval.attr.body, ...rval.attr.body];
							return {
								type: this.nodeType.BLOCK,
								env: lval.env,
								attr: {
									label: lval.attr.label,
									params: lval.attr.params,
									body: combineBody,
								},
								line: rval.line,
								column: rval.column,
							};
						}
						return lval + rval;
					case this.operaType.SUB:
						return lval - rval;
					case this.operaType.MUL:
						if ((lval && typeof lval === "object" && lval.type === this.nodeType.BLOCK) || (rval && typeof rval === "object" && rval.type === this.nodeType.BLOCK)) {
							let b;
							let n;
							if (lval.type === this.nodeType.BLOCK) {
								if (!Number.isFinite(rval)) {
									throw new Error(`非法的乘法操作值${rval} ${loc}`);
								} else {
									b = lval;
									n = rval;
								}
							} else if (rval.type === this.nodeType.BLOCK) {
								if (!Number.isFinite(lval)) {
									throw new Error(`非法的乘法操作值${lval} ${loc}`);
								} else {
									b = rval;
									n = lval;
								}
							}

							const split = [];
							for (let i = 0; i < n; i++) {
								split.push(...b.attr.body);
							}
							return {
								type: this.nodeType.BLOCK,
								env: b.env,
								attr: {
									label: b.attr.label,
									params: b.attr.params,
									body: split,
								},
								line: b.line,
								column: b.column,
							};
						}
						return lval * rval;
					case this.operaType.DIV:
						return lval / rval;
					case this.operaType.POW:
						return lval ** rval;
					case this.operaType.AND:
						return lval && rval;
					case this.operaType.OR:
						return lval || rval;
					case this.operaType.EQUAL:
						return lval == rval;
					case this.operaType.NOT_EQUAL:
						return lval != rval;
					case this.operaType.STRICT_EQUAL:
						return lval === rval;
					case this.operaType.STRICT_NOT_EQUAL:
						return lval !== rval;
					case this.operaType.LESS:
						return lval < rval;
					case this.operaType.LESS_EQUAL:
						return lval <= rval;
					case this.operaType.GREATER:
						return lval > rval;
					case this.operaType.GREATER_EQUAL:
						return lval >= rval;
					default:
						throw new Error(`未知二元运算符${op} ${loc}`);
				}
			}
			case this.nodeType.ARRAY: {
				const arr = [];
				for (const item of node.attr.member) {
					arr.push(this.evaluate(item, env));
				}
				return arr;
			}
			case this.nodeType.OBJECT: {
				const obj = {};
				for (const [key, valueNode] of Object.entries(node.attr.object)) {
					obj[key] = this.evaluate(valueNode, env);
				}
				return obj;
			}
			case this.nodeType.MEMBER:
			case this.nodeType.INDEX:
				return this.getValue(node, env);
			case this.nodeType.CALL: {
				const func = this.evaluate(node.attr.func, env);
				const args = node.attr.params.map(p => this.evaluate(p, env));

				// console.log(func);
				if (typeof func == "function") {
					return func(...args);
				}

				// 然后才是块函数调用
				if (!func.attr.body) {
					throw new Error(`非函数调用${node.attr.func.attr.value} ${loc}`);
				}
				const params = func.attr.params || [];
				if (args.length > params.length) {
					const l = params.length;
					params.length = args.length;
					params.fill(l, null);
				}
				const callEnv = new Enviroment(env);
				for (let i = 0; i < params.length; i++) {
					const name = params[i].attr.value;
					callEnv.assign(name, args[i]);
				}
				const blockLabel = func.attr.label ? func.attr.label.attr.value : null;
				try {
					for (const stmt of func.attr.body) {
						this.evaluate(stmt, callEnv);
					}
					return true;
				} catch (e) {
					//console.log(`blockLabel: ${blockLabel}`);
					//console.log(`e.label: ${e.label}`);
					//console.log(`e.value: ${e.value}`);

					if (e instanceof Return) {
						// 如果当前块无标签（匿名函数）或异常标签为 null（无标签返回）或标签匹配，则视为匹配
						if (blockLabel === null || e.label === null || e.label === blockLabel) {
							return e.value;
						} else {
							throw e; // 不匹配则继续向上传播
						}
					}
					this.error(e, loc);
					return false;
				}
			}
			case this.nodeType.IF: {
				const cond = this.evaluate(node.attr.cond, env);
				if (cond) {
					const thenBlock = node.attr.thenBlock;
					if (thenBlock && thenBlock.type === this.nodeType.BLOCK) {
						// 创建独立环境执行 then 块
						const blockEnv = new Enviroment(env);
						for (const stmt of thenBlock.attr.body) {
							this.evaluate(stmt, blockEnv);
						}
					}
					return undefined;
				} else {
					const elseBlock = node.attr.elseBlock;
					if (elseBlock) {
						if (elseBlock.type === this.nodeType.IF) {
							// else if：递归执行，条件判断在外层环境，分支内部会再建环境
							return this.evaluate(elseBlock, env);
						} else if (elseBlock.type === this.nodeType.BLOCK) {
							const blockEnv = new Enviroment(env);
							for (const stmt of elseBlock.attr.body) {
								this.evaluate(stmt, blockEnv);
							}
						}
					}
					return undefined;
				}
			}
			case this.nodeType.LOOP: {
				const bodyBlock = node.attr.body;
				if (!bodyBlock || bodyBlock.type !== this.nodeType.BLOCK) {
					throw new Error(`loop 体应为块，实际得到 ${bodyBlock ? bodyBlock.type : 'null'}`);
				}
				// 获取循环标签（用于匹配 return）
				const blockLabel = bodyBlock.attr.label ? bodyBlock.attr.label.attr.value : null;
				// 获取形参列表（可为 null）
				const params = bodyBlock.attr.params || [];
				// 初始状态：第一次迭代时参数值为 undefined
				let state = undefined;

				while (true) {
					// 为本次迭代创建新的环境（继承外部环境）
					const loopEnv = new Enviroment(env);
					// 绑定参数：只支持第一个参数传递状态，其余参数默认为 undefined
					// 在 loop 分支中，将参数绑定部分改为：
					if (params.length > 0) {
						const initState = (state === undefined) ? null : state; // 默认初始值为 0
						loopEnv.def(params[0].attr.value, initState);
						for (let i = 1; i < params.length; i++) {
							loopEnv.def(params[i].attr.value, undefined);
						}
					}

					try {
						// 执行循环体中的所有语句
						for (const stmt of bodyBlock.attr.body) {
							this.evaluate(stmt, loopEnv);
						}
						// 若循环体正常结束（无 return），保持 state 不变，继续循环
						// （这可能导致无限循环，用户需确保有 return 来改变状态）
						continue;
					} catch (e) {
						if (e instanceof Return) {
							// 检查标签是否匹配当前循环
							if (e.label === null || blockLabel !== null && e.label === blockLabel) {
								// 匹配：循环的 return
								if (e.value === false) {
									return true; // 退出循环
								} else {
									state = e.value; // 更新状态，继续下一次迭代
									continue;
								}
							} else {
								// 标签不匹配，向上传播（可能是函数的 return）
								throw e;
							}
						}
						// 其他错误记录并终止
						this.error(e, loc);
						return false;
					}
				}
			}
			case this.nodeType.RETURN: {
				const val = node.attr.value !== null ? this.evaluate(node.attr.value, env) : undefined;
				const label = node.attr.label ? node.attr.label.attr.value : null;
				//console.log(`label: ${label}`);
				//console.log(`val: ${val}`);
				throw new Return(label, val);
			}
			default:
				throw new Error(`未知节点类型${node.type} ${loc}`);
		}
	}

	getValue(node, env) {
		const loc = this.loc(node);
		switch (node.type) {
			case 'IDENT':
				return env.get(node.attr.value);
			case 'MEMBER': {
				const obj = this.getValue(node.attr.object, env);
				if (obj === null || typeof obj !== 'object') {
					throw new Error(`无法访问属性 "${node.attr.property}" 于非对象 ${loc}`);
				}
				return obj[node.attr.property];
			}
			case 'INDEX': {
				const obj = this.getValue(node.attr.object, env);
				const index = this.evaluate(node.attr.index, env);
				if (obj === null || typeof obj !== 'object') {
					throw new Error(`无法索引非对象 ${loc}`);
				}
				return obj[index];
			}
			default:
				throw new Error(`不是有效的左值 ${loc}`);
		}
	}

	setValue(node, value, env) {
		const loc = this.loc(node);
		switch (node.type) {
			case 'IDENT': {
				env.assign(node.attr.value, value);
				break;
			}
			case 'MEMBER': {
				const obj = this.getValue(node.attr.object, env);
				if (obj === null || typeof obj !== 'object') {
					throw new Error(`无法设置属性 "${node.attr.property}" 于非对象 ${loc}`);
				}
				obj[node.attr.property] = value;
				break;
			}
			case 'INDEX': {
				const obj = this.getValue(node.attr.object, env);
				const index = this.evaluate(node.attr.index, env);
				if (obj === null || typeof obj !== 'object') {
					throw new Error(`无法设置索引于非对象 ${loc}`);
				}
				obj[index] = value;
				break;
			}
			default:
				throw new Error(`不是有效的赋值目标 ${loc}`);
		}
	}
}


const code = `
{
	
	a = {print(1)}*5;
	a();
}();
`;

const lexer = new Lexer(code);
const tokens = lexer.tokenize();
const parser = new Parser(tokens);
const ast = parser.parse();

console.log("源代码:\n", code);
//console.log(tokens);
//console.log(JSON.stringify(ast, null, "  "));

const interpreter = new Interpreter();
const result = interpreter.evaluate(ast);

console.log("日志:");
console.log(interpreter.logs);
console.log(result);
console.log("程序运行结束");