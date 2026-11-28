# Aura specialist integration

35 selected advisory profiles from https://github.com/msitarzewski/agency-agents at commit 8ae6164602c95ca78828b148b9052460ee426885. Original MIT license retained. No upstream scripts are executed. No new execution permissions are granted.

## Catalog

- `backend`: Backend architecture ([source](engineering/engineering-backend-architect.md))
- `review`: Code quality and application security review ([source](engineering/engineering-code-reviewer.md))
- `devops`: DevOps and deployment advice ([source](engineering/engineering-devops-automator.md))
- `frontend`: Frontend development ([source](engineering/engineering-frontend-developer.md))
- `project`: Project management ([source](project-management/project-manager-senior.md))
- `api`: API testing ([source](testing/testing-api-tester.md))
- `qa`: Quality assurance ([source](testing/testing-reality-checker.md))
- `ai`: AI engineering ([source](engineering/engineering-ai-engineer.md))
- `mobile`: Mobile apps ([source](engineering/engineering-mobile-app-builder.md))
- `desktop`: Desktop applications and PC integration advice ([source](engineering/engineering-desktop-app-engineer.md))
- `database`: Database optimization ([source](engineering/engineering-database-optimizer.md))
- `identity`: Identity and access security ([source](engineering/engineering-identity-access-engineer.md))
- `privacy`: Privacy engineering ([source](engineering/engineering-privacy-engineer.md))
- `voice`: Voice AI architecture ([source](engineering/engineering-voice-ai-integration-engineer.md))
- `orchestration`: Multi-agent architecture ([source](engineering/engineering-multi-agent-systems-architect.md))
- `email`: Email workflow advice ([source](engineering/engineering-email-intelligence-engineer.md))
- `ui`: UI design ([source](design/design-ui-designer.md))
- `ux`: UX architecture ([source](design/design-ux-architect.md))
- `brand`: Brand identity ([source](design/design-brand-guardian.md))
- `test_automation`: Automated testing ([source](testing/testing-test-automation-engineer.md))
- `accessibility`: Accessibility review ([source](testing/testing-accessibility-auditor.md))
- `performance`: Performance testing ([source](testing/testing-performance-benchmarker.md))
- `content`: Content creation ([source](marketing/marketing-content-creator.md))
- `social`: Social media strategy ([source](marketing/marketing-social-media-strategist.md))
- `seo`: Search optimization ([source](marketing/marketing-seo-specialist.md))
- `growth`: Marketing growth ([source](marketing/marketing-growth-hacker.md))
- `research`: Research synthesis ([source](research/research-synthesist.md))
- `business`: Business strategy ([source](specialized/business-strategist.md))
- `sales`: Sales proposals ([source](sales/sales-proposal-strategist.md))
- `finance`: General financial analysis ([source](finance/finance-financial-analyst.md))
- `product`: Product management ([source](product/product-manager.md))
- `chief_of_staff`: Personal planning and coordination ([source](specialized/specialized-chief-of-staff.md))
- `documents`: Document drafting ([source](specialized/specialized-document-generator.md))
- `meetings`: Meeting summaries and action items ([source](project-management/project-management-meeting-notes-specialist.md))
- `operations`: Business operations ([source](specialized/operations-manager.md))

The existing planner uses the shared catalog; the execution loop enforces at most five steps and three specialist consultations per request. Existing OpenAI key and optional AURA_SPECIALIST_MODEL are used. Each consultation incurs a model call. Direct realtime voice sessions are not changed. No private account access or autonomous actions are supplied by these profiles. Do not submit secrets or restricted data.

Run from server: node --test tests/specialists.test.js. Mock tests cover profile loading, invalid requests and catalog consistency; live model and end-to-end voice testing remain required.
