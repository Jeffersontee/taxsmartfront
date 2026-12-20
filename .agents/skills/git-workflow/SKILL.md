---
name: git-workflow
description: Fluxo Git com conventional commits, esteira de branches e versionamento para o TaxSmart Frontend.
---

# Fluxo Git & Versionamento — TaxSmart Frontend

1. **Conventional Commits (em inglês):**
   - `feat:` nova funcionalidade
   - `fix:` correção de bug
   - `refactor:` refatoração sem mudança de comportamento
   - `docs:` documentação e skills
   - `chore:` build, deploy, assets mobile e configurações

2. **Esteira de Branches:**
   - Desenvolvimento em `develop` / `feat/*` / `fix/*`
   - Homologação em `staging`
   - Produção em `main` (dispara workflows mobile/web quando aplicável)

3. **Versionamento Mobile (iOS/Android):**
   - Incrementar `version` no `package.json` quando gerar nova release.
   - O workflow iOS incrementa `CURRENT_PROJECT_VERSION` automaticamente via `github.run_number`.
