# Contributing to Enzion

Thank you for your interest in contributing to Enzion!

## Development Setup

1. **Clone and Install:**
   ```bash
   git clone https://github.com/Enzer-byte/enzion.git
   cd enzion
   npm install
   ```

2. **Environment Variables:**
   ```bash
   cp .env.example .env
   ```

3. **Database Initialization:**
   ```bash
   npm run seed
   ```

4. **Start Development Server:**
   ```bash
   npm run dev
   ```

## Pull Request Standard

All pull requests in this repository follow the **Matt Pocock Pull Request Standard**:
- **Summary**: Concise visual view (component tree, call tree, diff-sketch, or file tree). Avoid narrative preambles.
- **Evidence**: Concrete Before and After evidence (test output, build status, or screenshots).
- **Merge Danger**: Explicit classification of **Door** (One-way vs. Two-way) and **Blast Radius**.

See `.github/pull_request_template.md` for the default structure.
