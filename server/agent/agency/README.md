# Aura specialist integration

Vendored selected profiles from https://github.com/msitarzewski/agency-agents at commit 8ae6164602c95ca78828b148b9052460ee426885. Original MIT license retained in this directory. No upstream scripts are executed. Profiles are advisory and do not grant permissions, tools, memory or execution access.

The existing planner can call specialist_consult via the existing tool registry. Seven role IDs: backend, review, devops, frontend, project, api, qa. The existing OpenAI API key is used; optional AURA_SPECIALIST_MODEL overrides the default. Each consultation incurs a model call. Do not submit secrets or restricted data. Voice clients benefit only if they already route requests through executeAgent; direct realtime sessions are not changed by this phase.

Run from server: node --test tests/specialists.test.js. Tests use a mock model client. Full integration and voice testing still required before merging.
