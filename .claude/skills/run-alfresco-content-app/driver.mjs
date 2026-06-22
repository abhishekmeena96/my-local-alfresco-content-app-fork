#!/usr/bin/env node

/*
 * Alfresco Content App Codebase Course Driver
 *
 * This interactive course teaches you how to understand, modify, and extend
 * the Alfresco Content Application from first principles.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const readline = require('readline');

// Course configuration
const COURSE_ROOT = path.resolve(__dirname, '..', '..', '..');
const DOCS_PATH = path.join(COURSE_ROOT, 'docs');
const APP_SRC_PATH = path.join(COURSE_ROOT, 'app', 'src');

class Course {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: '> '
    });

    this.lessons = [
      {
        id: 1,
        title: 'Introduction & Project Setup',
        description: 'Understanding the Alfresco Content App structure and setup',
        content: this.lesson1.bind(this)
      },
      {
        id: 2,
        title: 'Angular & ADF Foundations',
        description: 'How the frontend is built using Angular 19 and ADF libraries',
        content: this.lesson2.bind(this)
      },
      {
        id: 3,
        title: 'Component Deep Dive: Document List',
        description: 'How <adf-document-list> works internally',
        content: this.lesson3.bind(this)
      },
      {
        id: 4,
        title: 'API Integration Layer',
        description: 'How ADF consumes Alfresco REST APIs through JS API',
        content: this.lesson4.bind(this)
      },
      {
        id: 5,
        title: 'Extension Points & Customization',
        description: 'Where and how to customize the application',
        content: this.lesson5.bind(this)
      },
      {
        id: 6,
        title: 'Building Your First Custom Component',
        description: 'Step-by-step guide to creating a custom welcome banner',
        content: this.lesson6.bind(this)
      },
      {
        id: 7,
        title: 'Backend API Deep Dive',
        description: 'Understanding the Alfresco REST API contracts',
        content: this.lesson7.bind(this)
      },
      {
        id: 8,
        title: 'Putting It All Together',
        description: 'Creating a custom feature that integrates with backend APIs',
        content: this.lesson8.bind(this)
      }
    ];

    this.currentLesson = 0;
  }

  async start() {
    console.log('\n\x1b[36m╔═════════════════════════════════════════════════════════════════════════════╗\x1b[0m');
    console.log('\x1b[36m║   Alfresco Content App Codebase Course                     ║\x1b[0m');
    console.log('\x1b[36m║   Learn to understand, modify, and extend the codebase   ║\x1b[0m');
    console.log('\x1b[36m╚═════════════════════════════════════════════════════════════════════════════╝\x1b[0m\n');

    console.log(`This interactive course will guide you through the Alfresco Content App`);
    console.log(`codebase from first principles. You'll learn how components are built,`);
    console.log(`how APIs are consumed, and how to create your own custom features.\n`);

    await this.askToContinue('Press Enter to begin the course...');

    for (const lesson of this.lessons) {
      await this.runLesson(lesson);

      if (this.lessons.indexOf(lesson) < this.lessons.length - 1) {
        const shouldContinue = await this.askYesNo('\\nReady for the next lesson? (y/n): ');
        if (!shouldContinue) break;
      }
    }

    console.log(`\\n\\n\x1b[32m🎉 Course Complete! 🎉\\n\\nYou've now gained a comprehensive understanding of\\n`);
    console.log('the Alfresco Content App codebase. You can now:\\n');
    console.log('  • Navigate and understand the project structure\\n');
    console.log('  • Modify existing ADF components confidently\\n');
    console.log('  • Build your own custom frontend components\\n');
    console.log('  • Integrate with backend APIs using the JS API layer\\n');
    console.log('  • Extend the application through ADF extension points\\n\\n');

    this.rl.close();
  }

  async runLesson(lesson) {
    console.log(`\\n\\n\x1b[33mLesson ${lesson.id}: ${lesson.title}\\n\\n${lesson.description}\\n\\n\x1b[0m`);
    console.log('\x1b[36m' + '─'.repeat(60) + '\\x1b[0m\\n');

    await lesson.content();

    console.log('\\n\x1b[32m✓ Lesson Complete\\x1b[0m');

    // Ask if they want to do the exercise
    const doExercise = await this.askYesNo('\\nWould you like to try the hands-on exercise for this lesson? (y/n): ');
    if (doExercise) {
      await this.runExercise(lesson.id);
    }
  }

  async runExercise(lessonId) {
    console.log('\\n\\n\x1b[33m📝 Exercise Time!\\x1b[0m');
    console.log("Let's apply what you've learned with a hands-on exercise.\n");

    switch (lessonId) {
      case 1:
        await this.exploreProjectStructure();
        break;
      case 2:
        await this.examineAngularSetup();
        break;
      case 3:
        await this.inspectDocumentListComponent();
        break;
      case 4:
        await this.traceApiCall();
        break;
      case 5:
        await this.findExtensionPoints();
        break;
      case 6:
        await this.createCustomComponent();
        break;
      case 7:
        await this.examineApiEndpoint();
        break;
      case 8:
        await this.buildCustomFeature();
        break;
      default:
        console.log('No exercise defined for this lesson yet.');
    }
  }

  // Lesson implementations

  async lesson1() {
    console.log(`\\n\\n\\x1b[36mPROJECT OVERVIEW\\x1b[0m`);
    console.log(`The Alfresco Content App is a single-page Angular application that\\n`);
    console.log(`uses the Alfresco Digital Frontend (ADF) library suite.\\n`);

    console.log(`\\n\\x1b[33mKey Characteristics:\\x1b[0m`);
    console.log(`  • Framework: Angular 19 (standalone components)\\n`);
    console.log(`  • UI Library: Angular Material + ADF components\\n`);
    console.log(`  • Build Tool: Nx monorepo-style commands\\n`);
    console.log(`  • State Management: NGXS (@ngrx/store)\\n`);
    console.log(`  • Translation: @ngx-translate/core\\n\\n`);

    console.log(`\\n\\x1b[33mKey ADF Packages (from package.json):\\x1b[0m`);
    const packageJson = JSON.parse(fs.readFileSync(path.join(COURSE_ROOT, 'package.json'), 'utf8'));
    const adfDeps = Object.keys(packageJson.dependencies || {}).filter(dep => dep.startsWith('@alfresco/'));
    adfDeps.forEach(dep => {
      console.log(`  • ${dep}: ${packageJson.dependencies[dep]}`);
    });

    console.log(`\\n\\x1b[33mProject Structure:\\x1b[0m`);
    console.log(`  ${COURSE_ROOT}/`);
    console.log(`  ├── app/                    # Main application source`);
    console.log(`  │   ├── src/                # Application code`);
    console.log(`  │   │   ├── app/            # Root module and components`);
    console.log(`  │   │   │   ├── app.components.ts     # Root AppComponent`);
    console.log(`  │   │   │   ├── app.routes.ts         # Application routes`);
    console.log(`  │   │   │   ├── app.config.ts         # Application configuration`);
    console.log(`  │   │   │   └── ...`);
    console.log(`  │   │   └── ...`);
    console.log(`  ├── docs/                   # Documentation (including your .md files)`);
    console.log(`  ├── projects/               # Library projects (ACA Shared, ACA Content)`);
    console.log(`  └── ...\\n`);
  }

  async lesson2() {
    console.log(`\\n\\n\\x1b[36mANGULAR & ADF FOUNDATIONS\\x1b[0m`);
    console.log(`Let's examine how the application boots and how ADF integrates.\\n\\n`);

    // Show main.ts
    const mainTsPath = path.join(APP_SRC_PATH, 'main.ts');
    if (fs.existsSync(mainTsPath)) {
      console.log(`\\n\\x1b[33mEntry Point (main.ts):\\x1b[0m`);
      console.log(fs.readFileSync(mainTsPath, 'utf8'));
    }

    // Show app.components.ts
    const appComponentPath = path.join(APP_SRC_PATH, 'app', 'app.components.ts');
    if (fs.existsSync(appComponentPath)) {
      console.log(`\\n\\x1b[33mRoot AppComponent:\\x1b[0m`);
      console.log(fs.readFileSync(appComponentPath, 'utf8'));
    }

    // Show app.config.ts
    const appConfigPath = path.join(APP_SRC_PATH, 'app', 'app.config.ts');
    if (fs.existsSync(appConfigPath)) {
      console.log(`\\n\\x1b[33mApplication Configuration (app.config.ts):\\x1b[0m`);
      const configContent = fs.readFileSync(appConfigPath, 'utf8');
      // Show just the providers array to keep output manageable
      const providersMatch = configContent.match(/providers:\\s*\\[[\\s\\S]*?\\]/);
      if (providersMatch) {
        console.log(providersMatch[0]);
      } else {
        console.log(configContent.substring(0, 500) + '...');
      }
    }

    console.log(`\\n\\x1b[33mKey ADF Integration Points:\\x1b[0m`);
    console.log(`  1. provideCoreAuth() - Sets up authentication system`);
    console.log(`  2. provideAppConfig() - Loads app.config.json`);
    console.log(`  3. importProvidersFrom(ContentServiceExtensionModule) - Adds ADF UI components`);
    console.log(`  4. provideShellRoutes(CONTENT_LAYOUT_ROUTES) - Adds ADF shell layout`);
    console.log(`  5. provideApplicationExtensions() - Adds custom extensions (AOS, folder rules, etc.)\\n`);
  }

  async lesson3() {
    console.log(`\\n\\n\\x1b[36mCOMPONENT DEEP DIVE: DOCUMENT LIST\\x1b[0m`);
    console.log(`Let's examine how the <adf-document-list> component works internally.\\n\\n`);

    // Reference our documentation
    console.log(`\\n\\x1b[33mFrom our documentation (APP-UNDERSTANDING.md):\\x1b[0m`);
    console.log(`  • The <adf-document-list> component uses NodeService.getList() internally`);
    console.log(`  • It calls: GET /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/children`);
    console.log(`  • The [node] input determines the nodeId (defaults to '-my-')`);
    console.log(`  • Pagination, sorting, and filtering are passed through [sort], [filter] etc.\\n`);

    // Show where ADF components are used in the app
    console.log(`\\n\\x1b[33mWhere <adf-document-list> is used in the app:\\x1b[0m`);
    const acaContentPath = path.join(COURSE_ROOT, 'projects', 'aca-content');
    if (fs.existsSync(acaContentPath)) {
      console.log(`  Projects/ACA Content library contains the actual ADF components`);
      console.log(`  These are imported and used throughout the application\\n`);
    }

    console.log(`\\n\\x1b[33mHow to Find Component Usage:\\x1b[0m`);
    console.log(`  1. Look for <adf-document-list> in template files (.html)`);
    console.log(`  2. Check how [node], [sort], [filter] inputs are bound`);
    console.log(`  3. Examine the corresponding component TypeScript files`);
    console.log(`  4. See how actions and context menus are configured\\n`);
  }

  async lesson4() {
    console.log(`\\n\\n\\x1b[36m API INTEGRATION LAYER\\x1b[0m`);
    console.log(`How ADF consumes Alfresco REST APIs through the JS API layer.\\n\\n`);

    console.log(`\\n\\x1b[33mFrom our updated API-UNDERSTANDING.md:\\x1b[0m`);
    console.log(`  • The frontend does NOT call REST directly`);
    console.log(`  • It relies on ADF components/services which use @alfresco/js-api`);
    console.log(`  • All requests are proxied via Angular CLI proxy to avoid CORS`);
    console.log(`  • The Alfresco-Ticket header is automatically added for auth\\n`);

    console.log(`\\n\\x1b[33mExample: AuthService Login Flow\\x1b[0m`);
    console.log(`  1. User enters credentials in <adf-login>`);
    console.log(`  2. AuthService.login() calls alfrescoJsApi.login(username, password)`);
    console.log(`  3. This hits: POST /api/-default-/public/auth/versions/1/tickets`);
    console.log(`  4. Response: { entry: { id: \\'TICKET_...\\', userId: \\'...\\' } }`);
    console.log(`  5. Ticket is stored and added as Alfresco-Ticket header to\\n`);
    console.log(`     all subsequent requests\\n`);

    console.log(`\\n\\x1b[33mExample: Document List Data Fetch\\x1b[0m`);
    console.log(`  1. <adf-document-list> [node]=\\'\\-my-\\'`);
    console.log(`  2. NodeService.getList() is called with source: { id: \\'\\-my-\\' }`);
    console.log(`  3. This calls alfrescoJsApi.nodes.getList({ source: { id: \\'\\-my-\\' } })`);
    console.log(`  4. Which makes: GET /api/-default-/public/alfresco/versions/1/nodes/\\-my-/children`);
    console.log(`  5. With query params: skipCount, maxItems, include, etc.`);
    console.log(`  6. Response is processed and displayed in the document list\\n`);
  }

  async lesson5() {
    console.log(`\\n\\n\\x1b[36mEXTENSION POINTS & CUSTOMIZATION\\x1b[0m`);
    console.log(`Where and how to customize the Alfresco Content Application.\\n\\n`);

    console.log(`\\n\\x1b[33mADF Extension Mechanisms:\\x1b[0m`);
    console.log(`  1. Providers - Replace or add services via dependency injection`);
    console.log(`  2. Extension Modules - Add UI modules like ContentServiceExtensionModule`);
    console.log(`  3. UI Extension Points - *content and *action template slots in components`);
    console.log(`  4. Custom Routes - Add entries to router configuration`);
    console.log(`  5. Actions & Views - Define new buttons or alternative layouts\\n`);

    console.log(`\\n\\x1b[33mCurrent Extension Points in app:\\x1b[0m`);
    console.log(`  • extensions.module.ts - Provides AOS, folder rules, about, dev mode`);
    console.log(`  • app.config.ts - Registers extensions via provideApplicationExtensions()`);
    console.log(`  • app.routes.ts - Defines public routes (like login)`);
    console.log(`  • provideShellRoutes() - Adds ADF\\'s shell routes after login\\n`);

    console.log(`\\n\\x1b[33mWhere to Add Your Own Extensions:\\x1b[0m`);
    console.log(`  1. Create a new extension module (similar to extensions.module.ts)`);
    console.log(`  2. Add it to providers in app.config.ts`);
    console.log(`  3. Or add directly to provideApplicationExtensions() array\\n`);
  }

  async lesson6() {
    console.log(`\\n\\n\\x1b[36mBUILDING YOUR FIRST CUSTOM COMPONENT\\x1b[0m`);
    console.log(`Step-by-step guide to creating a custom welcome banner component.\\n\\n`);

    console.log(`\\n\\x1b[33mFollowing the guide from APP-UNDERSTANDING.md:\\x1b[0m`);
    console.log(`  Step 1: Generate the component`);
    console.log(`    ng generate component welcome --standalone --skip-tests`);
    console.log(`  Step 2: Implement the component (TS, HTML, SCSS)`);
    console.log(`  Step 3: Add a route (either to APP_ROUTES or via shell routes)`);
    console.log(`  Step 4: Provide any required services (optional)`);
    console.log(`  Step 5: Build & test`);
    console.log(`  Step 6: Make it appear in the UI (optional)\\n`);

    console.log(`\\n\\x1b[33mAlternative: Inline Extension via Component Content\\x1b[0m`);
    console.log(`  Instead of creating a route, you can inject your component`);
    console.log(`  into existing ADF views using content projection slots:`);
    console.log(`    <adf-toolbar>`);
    console.log(`      <div adf-toolbar-content>`);
    console.log(`        <app-welcome></app-welcome>`);
    console.log(`      </div>`);
    console.log(`    </adf-toolbar>\\n`);
  }

  async lesson7() {
    console.log(`\\n\\n\\x1b[36mBACKEND API DEEP DIVE\\x1b[0m`);
    console.log(`Understanding the Alfresco REST API contracts from our Swagger-based docs.\\n\\n`);

    console.log(`\\n\\x1b[33mAPI Base Path:\\x1b[0m`);
    console.log(`  /api/-default-/public/alfresco/versions/1\\n`);

    console.log(`\\n\\x1b[33mKey Endpoint Categories:\\x1b[0m`);
    console.log(`  1. Node Management - Documents and folders (most used)`);
    console.log(`  2. Social Features - Comments, likes, tags`);
    console.log(`  3. Search - Full-text search backed by SOLR`);
    console.log(`  4. Versioning - Check-out/check-in and version history`);
    console.log(`  5. Renditions - Thumbnails, PDF previews, etc.`);
    console.log(`  6. Authentication - Login/logout ticket management`);
    console.log(`  7. Workflow - Activiti-based process engine\\n`);

    console.log(`\\n\\x1b[33mCommon Query Parameters:\\x1b[0m`);
    console.log(`  • skipCount - Pagination offset (default: 0)`);
    console.log(`  • maxItems - Page size (default: 100)`);
    console.log(`  • fields - Limit returned fields for performance`);
    console.log(`  • include - Add optional data (properties, path, permissions, etc.)`);
    console.log(`  • where - CMIS-style filtering (e.g., (cmis:name like \\'report%\\'))`);
    console.log(`  • orderBy - Sorting (e.g., \\'cmis:name ASC\\')\\n`);

    console.log(`\\n\\x1b[33mResponse Structure Patterns:\\x1b[0m`);
    console.log(`  • List endpoints return: { list: { pagination: {...}, entries: [...] } }`);
    console.log(`  • Single item endpoints return: { entry: {...} }`);
    console.log(`  • Creation endpoints return 201 with the created item`);
    console.log(`  • Deletion endpoints return 204 No Content\\n`);
  }

  async lesson8() {
    console.log(`\\n\\n\\x1b[36mPUTTING IT ALL TOGETHER\\x1b[0m`);
    console.log(`Creating a custom feature that integrates with backend APIs.\\n\\n`);

    console.log(`\\n\\x1b[33mExample Project: \\'Recent Activity Feed\\'\\x1b[0m`);
    console.log(`A component that shows the user\\'s recently accessed files.\\n\\n`);

    console.log(`\\n\\x1b[33mImplementation Steps:\\x1b[0m`);
    console.log(`  1. Create a new Angular component: recent-activity`);
    console.log(`  2. Inject NodeService to make API calls`);
    console.log(`  3. Use nodes.getList() with appropriate parameters:`);
    console.log(`     - source: { id: \\'\\-my-\\' }`);
    console.log(`     - include: [\\'properties\\', \\'path\\']`);
    console.log(`     - orderBy: \\'modifiedAt DESC\\'`);
    console.log(`     - maxItems: 10`);
    console.log(`  4. Process the response to extract relevant data`);
    console.log(`  5. Display in a custom UI (card list, timeline, etc.)`);
    console.log(`  6. Optionally add refresh functionality`);
    console.log(`  7. Register the component via a route or extension point\\n`);

    console.log(`\\n\\x1b[33mAPI Call Example:\\x1b[0m`);
    console.log(`  GET /api/-default-/public/alfresco/versions/1/nodes/\\-my-/children`);
    console.log(`  ?include=properties,path`);
    console.log(`  &orderBy=modifiedAt%20DESC`);
    console.log(`  &maxItems=10\\n`);

    console.log(`\\n\\x1b[33mResponse Processing Example:\\x1b[0m`);
    console.log(`  // Pseudo-code`);
    console.log(`  const response = await this.nodeService.getList({`);
    console.log(`    source: { id: \\'\\-my-\\' },`);
    console.log(`    include: [\\'properties\\', \\'path\\'],`);
    console.log(`    orderBy: \\'modifiedAt DESC\\',`);
    console.log(`    maxItems: 10`);
    console.log(`  });`);
    console.log(`  const recentFiles = response.list.entries.map(entry => ({`);
    console.log(`    id: entry.entry.id,`);
    console.log(`    name: entry.entry.name,`);
    console.log(`    modifiedAt: entry.entry.modifiedAt,`);
    console.log(`    size: entry.entry.properties?.\\'cm:contentSizeInBytes\\'`);
    console.log(`  }));\\n`);
  }

  // Exercise implementations

  async exploreProjectStructure() {
    console.log(`\\n\\x1b[33mExercise: Explore the Project Structure\\x1b[0m`);
    console.log(`Let\\'s examine the actual project structure on disk.\\n`);

    console.log(`\\n\\x1b[36mTop-level directories:\\x1b[0m`);
    const items = fs.readdirSync(COURSE_ROOT);
    items.forEach(item => {
      const stats = fs.statSync(path.join(COURSE_ROOT, item));
      const type = stats.isDirectory() ? '📁' : '📄';
      console.log(`  ${type} ${item}`);
    });

    console.log(`\\n\\x1b[36mApplication source structure:\\x1b[0m`);
    const appSrcItems = fs.readdirSync(path.join(COURSE_ROOT, 'app', 'src'));
    appSrcItems.forEach(item => {
      const stats = fs.statSync(path.join(COURSE_ROOT, 'app', 'src', item));
      const type = stats.isDirectory() ? '📁' : '📄';
      console.log(`  ${type} ${item}`);
    });

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve explored the project structure.\\x1b[0m`);
  }

  async examineAngularSetup() {
    console.log(`\\n\\x1b[33mExercise: Examine Angular Setup\\x1b[0m`);
    console.log(`Let\\'s look at the actual Angular configuration files.\\n`);

    // Check angular.json
    const angularJsonPath = path.join(COURSE_ROOT, 'angular.json');
    if (fs.existsSync(angularJsonPath)) {
      console.log(`\\n\\x1b[36mangular.json (excerpt):\\x1b[0m`);
      const angularJson = JSON.parse(fs.readFileSync(angularJsonPath, 'utf8'));
      console.log(`  Default project: ${angularJson.defaultProject}`);
      console.log(`  Projects: ${Object.keys(angularJson.projects).join(', ')}`);
    }

    // Check tsconfig.base.json
    const tsconfigPath = path.join(COURSE_ROOT, 'tsconfig.base.json');
    if (fs.existsSync(tsconfigPath)) {
      console.log(`\\n\\x1b[36mtsconfig.base.json (excerpt):\\x1b[0m`);
      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
      console.log(`  Target: ${tsconfig.compilerOptions.target}`);
      console.log(`  Module: ${tsconfig.compilerOptions.module}`);
    }

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve examined the Angular setup.\\x1b[0m`);
  }

  async inspectDocumentListComponent() {
    console.log(`\\n\\x1b[33mExercise: Inspect Document List Usage\\x1b[0m`);
    console.log(`Let\\'s find where <adf-document-list> is actually used in the app.\\n`);

    // Search for adf-document-list in template files
    try {
      const result = execSync(`find ${APP_SRC_PATH} -name "*.html" -exec grep -l "adf-document-list" {} \\;`, {
        encoding: 'utf8',
        maxBuffer: 1024 * 1024
      });

      const files = result.trim().split('\\n').filter(Boolean);
      console.log(`\\n\\x1b[36mFound <adf-document-list> in:${x1b[0m}`);
      files.forEach(file => {
        const relativePath = path.relative(COURSE_ROOT, file);
        console.log(`  📄 ${relativePath}`);

        // Show a snippet of how it's used
        const content = fs.readFileSync(file, 'utf8');
        const lines = content.split('\\n');
        const adfLines = lines.filter(line => line.includes('adf-document-list'));
        if (adfLines.length > 0) {
          console.log(`    Usage example:`);
          adfLines.slice(0, 2).forEach(line => {
            console.log(`      ${line.trim()}`);
          });
        }
      });

      if (files.length === 0) {
        console.log(`  No instances found (might be in library projects)`);
      }
    } catch (error) {
      console.log(`\\n\\x1b[33mCould not search for adf-document-list: ${error.message}\\x1b[0m`);
      console.log(`This is OK - the component might be used in library projects.`);
    }

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve inspected document list usage.\\x1b[0m`);
  }

  async traceApiCall() {
    console.log(`\\n\\x1b[33mExercise: Trace an API Call\\x1b[0m`);
    console.log(`Let\\'s follow how a UI action translates to an API call.\\n\\n`);

    console.log(`\\n\\x1b[36mExample: Opening a Folder in Document List\\x1b[0m`);
    console.log(`  1. User clicks on a folder in <adf-document-list>`);
    console.log(`  2. This triggers a navigation event`);
    console.log(`  3. The router navigates to a new path with the folder ID`);
    console.log(`  4. The document list component receives the new [node] input`);
    console.log(`  5. NodeService.getList() is called automatically`);
    console.log(`  6. Which calls alfrescoJsApi.nodes.getList()`);
    console.log(`  7. Resulting in: GET /api/-default-/public/alfresco/versions/1/nodes/{folderId}/children\\n`);

    console.log(`\\n\\x1b[33mTo verify this in action:\\x1b[0m`);
    console.log(`  1. Start the app: npm start`);
    console.log(`  2. Open browser developer tools (F12)`);
    console.log(`  3. Go to Network tab`);
    console.log(`  4. Filter by XHR`);
    console.log(`  5. Navigate to different folders in the document list`);
    console.log(`  6. Observe the API calls being made\\n`);

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve traced how UI actions become API calls.\\x1b[0m`);
  }

  async findExtensionPoints() {
    console.log(`\\n\\x1b[33mExercise: Find Extension Points\\x1b[0m`);
    console.log(`Let\\'s locate the extension mechanisms in the codebase.\\n\\n`);

    // Check extensions.module.ts
    const extensionsModulePath = path.join(COURSE_ROOT, 'app', 'src', 'extensions.module.ts');
    if (fs.existsSync(extensionsModulePath)) {
      console.log(`\\n\\x1b[36mFound: extensions.module.ts\\x1b[0m`);
      console.log(`  This defines provider-based extensions like AOS, folder rules, etc.\\n`);
    }

    // Check app.config.ts for extension registration
    const appConfigPath = path.join(COURSE_ROOT, 'app', 'src', 'app.config.ts');
    if (fs.existsSync(appConfigPath)) {
      console.log(`\\n\\x1b[36mFound: app.config.ts\\x1b[0m`);
      const content = fs.readFileSync(appConfigPath, 'utf8');
      if (content.includes('provideApplicationExtensions')) {
        console.log(`  Registers application extensions via provideApplicationExtensions()`);
      }
      if (content.includes('provideShellRoutes')) {
        console.log(`  Registers shell routes via provideShellRoutes()`);
      }
    }

    // Check for extension points in app.routes.ts
    const appRoutesPath = path.join(COURSE_ROOT, 'app', 'src', 'app.routes.ts');
    if (fs.existsSync(appRoutesPath)) {
      console.log(`\\n\\x1b[36mFound: app.routes.ts\\x1b[0m`);
      console.log(`  Defines public routes (like login) before authentication`);
    }

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve located the extension points.\\x1b[0m`);
  }

  async createCustomComponent() {
    console.log(`\\n\\x1b[33mExercise: Create a Custom Component\\x1b[0m`);
    console.log(`Let\\'s create a simple welcome component following the course guide.\\n\\n`);

    const componentName = 'welcome-exercise';
    const componentPath = path.join(COURSE_ROOT, 'app', 'src', 'app', componentName);

    try {
      // Create component directory
      fs.mkdirSync(componentPath, { recursive: true });

      // Create component TypeScript file
      const tsContent = `import { Component } from '@angular/core';\nimport { MatCard } from '@angular/material/card';\n\n@Component({\n  selector: 'app-${componentName}',\n  standalone: true,\n  imports: [MatCard],\n  templateUrl: './${componentName}.component.html',\n  styleUrls: ['./${componentName}.component.scss']\n})\nexport class ${this.capitalize(componentName)}Component {\n  title = 'Welcome to the Alfresco Content App!';\n  subtitle = 'This is a custom component created during the course.';\n}\n`;
      fs.writeFileSync(path.join(componentPath, `${componentName}.component.ts`), tsContent);

      // Create component HTML file
      const htmlContent = `<mat-card class="${componentName}-card">\n  <mat-card-title>{{ title }}</mat-card-title>\n  <mat-card-subtitle>{{ subtitle }}</mat-card-subtitle>\n  <mat-card-content>\n    <p>This component was created as part of the Alfresco Content App codebase course.</p>\n    <p>You can customize this further to display whatever you need!</p>\n  </mat-card-content>\n</mat-card>\n`;
      fs.writeFileSync(path.join(componentPath, `${componentName}.component.html`), htmlContent);

      // Create component SCSS file
      const scssContent = `.${componentName}-card {\n  max-width: 400px;\n  margin: 2rem auto;\n  text-align: center;\n  padding: 1.5rem;\n}\n`;
      fs.writeFileSync(path.join(componentPath, `${componentName}.component.scss`), scssContent);

      console.log(`\\n\\x1b[32m✓ Component created at: ${componentPath}\\x1b[0m`);
      console.log(`  Files created:`);
      console.log(`    • ${componentName}.component.ts`);
      console.log(`    • ${componentName}.component.html`);
      console.log(`    • ${componentName}.component.scss\\n`);

      console.log(`\\n\\x1b[33mTo use this component:\\x1b[0m`);
      console.log(`  1. Add it to a route (in app.routes.ts or via shell routes)`);
      console.log(`  2. Or use it inline via content projection:`);
      console.log(`     <adf-toolbar-content>`);
      console.log(`       <app-${componentName}></app-${componentName}>`);
      console.log(`     </adf-toolbar-content>\\n`);

      // Clean up the created component (since this is just an exercise)
      console.log(`\\n\\x1b[33mCleaning up exercise files...\\x1b[0m`);
      fs.rmSync(componentPath, { recursive: true, force: true });
      console.log(`✓ Exercise files cleaned up.\\n`);

    } catch (error) {
      console.log(`\\n\\x1b[31mError creating component: ${error.message}\\x1b[0m`);
      // Clean up if partially created
      if (fs.existsSync(componentPath)) {
        fs.rmSync(componentPath, { recursive: true, force: true });
      }
    }

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve created and cleaned up a custom component.\\x1b[0m`);
  }

  async examineApiEndpoint() {
    console.log(`\\n\\x1b[33mExercise: Examine an API Endpoint\\x1b[0m`);
    console.log(`Let\\'s look at the actual API documentation we enhanced.\\n\\n`);

    // Show our enhanced API documentation
    const apiDocPath = path.join(DOCS_PATH, 'API-UNDERSTANDING.md');
    if (fs.existsSync(apiDocPath)) {
      console.log(`\\n\\x1b[36mAPI-UNDERSTANDING.md (excerpt - Social Features):\\x1b[0m`);
      const content = fs.readFileSync(apiDocPath, 'utf8');

      // Extract the Comments section we enhanced
      const commentsSection = content.split('## Social Features')[1]?.split('##')[0];
      if (commentsSection) {
        console.log(commentsSection.substring(0, 800) + (commentsSection.length > 800 ? '...' : ''));
      } else {
        console.log('Could not extract comments section');
      }
    }

    console.log(`\\n\\x1b[33mKey Takeaways from our enhanced documentation:\\x1b[0m`);
    console.log(`  • Exact request/response JSON structures for each operation`);
    console.log(`  • Detailed query parameter explanations`);
    console.log(`  • Clear mapping to ADF components and services`);
    console.log(`  • Realistic example data with timestamps and user info\\n`);

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve examined the API endpoint documentation.\\x1b[0m`);
  }

  async buildCustomFeature() {
    console.log(`\\n\\x1b[33mExercise: Design a Custom Feature\\x1b[0m`);
    console.log(`Let\\'s outline how to build a feature that integrates with backend APIs.\\n\\n`);

    console.log(`\\n\\x1b[36mFeature Idea: \\'File Type Analyzer\\'\\x1b[0m`);
    console.log(`A component that analyzes file types in the current folder and shows statistics.\\n`);

    console.log(`\\n\\x1b[33mImplementation Plan:\\x1b[0m`);
    console.log(`  1. Create file-type-analyzer component`);
    console.log(`  2. In ngOnInit(), call NodeService.getList() for current folder`);
    console.log(`  3. Request: include=[\\'properties\\'] to get file extensions`);
    console.log(`  4. Process response to count files by extension`);
    console.log(`  5. Display results in a chart or list format`);
    console.log(`  6. Add refresh button to re-analyze`);
    console.log(`  7. Make it available via a route or toolbar extension\\n`);

    console.log(`\\n\\x1b[33mAPI Call Details:\\x1b[0m`);
    console.log(`  GET /api/-default-/public/alfresco/versions/1/nodes/{currentFolderId}/children`);
    console.log(`  ?include=properties`);
    console.log(`  &maxItems=100  // Adjust as needed\\n`);

    console.log(`\\n\\x1b[33mResponse Processing:\\x1b[0m`);
    console.log(`  // Extract file extensions from cm:name property`);
    console.log(`  const extensionCounts = {};`);
    console.log(`  response.list.entries.forEach(entry => {`);
    console.log(`    const name = entry.entry.name;`);
    console.log(`    const ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase();`);
    console.log(`    extensionCounts[ext] = (extensionCounts[ext] || 0) + 1;`);
    console.log(`  });\\n`);

    console.log(`\\n\\x1b[32m✓ Exercise Complete! You\\'ve designed a custom feature that integrates with backend APIs.\\x1b[0m`);
  }

  // Helper methods

  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  async askQuestion(question) {
    return new Promise((resolve) => {
      this.rl.question(question, (answer) => {
        resolve(answer.trim());
      });
    });
  }

  async askToContinue(question) {
    const answer = await this.askQuestion(question);
    return answer.length > 0;
  }

  async askYesNo(question) {
    while (true) {
      const answer = await this.askQuestion(question);
      if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
        return true;
      }
      if (answer.toLowerCase() === 'n' || answer.toLowerCase() === 'no') {
        return false;
      }
      console.log('Please answer \\'y\\' or \\'n\\'.');
    }
  }
}

// Start the course
const course = new Course();
course.start().catch(console.error);