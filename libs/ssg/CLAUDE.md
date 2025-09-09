# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a static site generator (SSG) library that converts JSX to HTML. The project is in early development stage with specifications defined in `docs/仕様検討.md`.

## Development Commands

Since this project is in early development, package.json scripts are not yet defined. Use these commands for development:

### Linting and Formatting
```bash
npx @biomejs/biome check .
npx @biomejs/biome format --write .
npx @biomejs/biome lint .
```

### TypeScript Compilation
```bash
npx tsc --noEmit  # Type checking
npx tsx <file>    # Run TypeScript files directly
```

## Architecture

### Core Functionality
The SSG library is designed to provide three main modules:

1. **Core SSG (`ssg`)**: JSX to HTML conversion with options for strict HTML validation and sanitization
2. **CSS Module (`ssg/css`)**: CSS-in-JS support with `css` template literal and `styleToString` for style generation
3. **Markdown Module (`ssg/markdown`)**: Markdown parsing with frontmatter support and JSX `<Markdown>` component

### Project Structure
- `docs/仕様検討.md`: Detailed specifications and API design
- `biome.json`: Code formatting and linting configuration
- `tsconfig.json`: TypeScript configuration extending Node.js 24 preset

### Key Design Patterns
- JSX components return standard HTML structure
- CSS classes are generated with configurable prefixes
- Markdown supports frontmatter parsing with typed metadata
- CLI tool generates HTML files from TSX components

## TypeScript Configuration
- Uses `@tsconfig/node24` as base configuration
- Project is configured as ES module (`"type": "module"`)
- JSX should be configured as `"react-jsx"` with `"jsxImportSource": "ssg/jsx"`

## Development Notes
- No source code files exist yet - implementation needs to be created
- Biome includes formatting for TypeScript, TSX, and Markdown files
- Quote style is set to double quotes in Biome configuration
- Import organization is automatically enabled