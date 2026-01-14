# Change Log

All notable changes to the "Ninja Intellisense" extension will be documented in this file.

## [0.0.1] - 2025-12-13

### Added

- Initial release of Ninja IntelliSense extension
- **Syntax Highlighting**
  - Keywords: `rule`, `build`, `default`, `pool`, `include`, `subninja`
  - Comments with `#`
  - Variables: `$var` and `${var}` syntax
  - Rule properties and variable assignments
  - Compiler flags (MSVC and GCC style)
  - Preprocessor definitions and constants
  - File paths
  - String literals

- **IntelliSense Features**
  - **Auto-completion**
    - Keyword snippets (rule, build, default, pool, include, subninja)
    - Rule variable completions (command, description, depfile, deps, etc.)
    - Built-in Ninja variables ($in, $out, $in_newline, $builddir)
    - User-defined variable references
  
  - **Hover Documentation**
    - Detailed documentation for all Ninja keywords
    - Documentation for rule variables
    - Documentation for built-in variables
    - Documentation for CMake-generated variables (DEFINES, FLAGS, INCLUDES, etc.)
    - Shows user variable definitions on hover
  
  - **Go to Definition**
    - Jump to variable definitions
    - Jump to rule definitions from build statements
  
  - **Document Outline**
    - Navigate through rules, build targets, variables, and pools
    - Quick overview of file structure in the Outline view

- **CMake Integration**
  - Support for CMake-generated Ninja files
  - Hover documentation for common CMake variables
  - Syntax highlighting for compiler flags and preprocessor definitions

### Features in Detail

#### Syntax Highlighting

The extension provides comprehensive syntax highlighting for:

- Ninja build keywords and operators
- Variable references and definitions
- Compiler flags (`-D`, `-I`, `-W`, `-O`, `/EHsc`, etc.)
- Build system constants (`DEBUG`, `RELEASE`, `WIN32`, etc.)
- File paths and string literals
- Comments

#### Smart Completions

- Context-aware completions based on cursor position
- Snippet completions for common patterns
- Automatic detection of user-defined variables
- CMake-specific variable awareness

#### Navigation

- Click through to definitions
- Document outline for large build files
- Quick navigation between rules and build edges
