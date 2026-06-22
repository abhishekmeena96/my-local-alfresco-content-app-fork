---
name: run-alfresco-content-app
description: An interactive course that teaches the Alfresco Content App codebase from first principles, covering frontend components, ADF integration, backend API consumption, and custom feature development.
---

# Alfresco Content App Codebase Course

This skill provides an interactive, self-paced course to understand the Alfresco Content Application codebase. Rather than just running the app, this skill walks you through:

1. **Project Structure & Setup** - Understanding the Nx monorepo, dependencies, and build system
2. **Frontend Fundamentals** - How ADF components are built and composed
3. **API Integration** - How the frontend consumes Alfresco REST APIs through the JS API layer
4. **Custom Development** - How to extend, modify, and build your own components
5. **Practical Exercises** - Hands-on code modifications with immediate feedback

## How to Use This Course

Run the course driver to begin your interactive learning journey:

```bash
npx @alfresco/adf-cli run-course
```

Or execute the driver directly:

```bash
node .claude/skills/run-alfresco-content-app/driver.mjs
```

The course will guide you through lessons with explanations, code examples, and practical exercises you can perform in the actual codebase.

## Course Outline

1. **Introduction & Setup** - Project overview and environment preparation
2. **Angular & ADF Foundations** - Understanding the frontend architecture
3. **Component Deep Dive** - How ADF components like `<adf-document-list>` work internally
4. **API Consumption Layer** - How the Alfresco JS API translates to REST calls
5. **Extension Points** - Where and how to customize the application
6. **Building Custom Features** - Step-by-step guide to creating your own components
7. **Backend Integration** - Understanding the API contracts and data flows
8. **Debugging & Testing** - Techniques for troubleshooting and validating changes

Each lesson includes:
- Conceptual explanations with diagrams
- Actual code snippets from the codebase
- Guided exercises to modify and observe changes
- Knowledge check questions
- References to relevant documentation files

**Prerequisites**: Basic knowledge of Angular, TypeScript, and REST APIs is helpful but not required—the course explains concepts from first principles.

Let's begin your journey into the Alfresco Content App codebase!