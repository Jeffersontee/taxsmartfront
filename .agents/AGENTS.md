# TaxSmart Frontend — Regras & Padrões Arquiteturais

## 1. Plataforma & Experiência
- **Stack:** Angular 18+ Standalone, Ionic 7+ e Capacitor (Web SPA Desktop/Mobile, Android e iOS).
- **Reatividade & Componentes:** Exclusivamente Angular Signals (`signal`, `computed`, `effect`), `input()`, `output()` e `inject(Service)`. Sem `NgModule`.
- **Formulários:** Reactive Forms com manipulação exclusiva via TypeScript (`.enable()`, `.disable()`, `.getRawValue()`).
- **Rotas & URLs:** Centralizadas no Enum `Strings`. Lazy loading obrigatório via `loadComponent`.

## 2. Visões do Sistema Contábil
- **Painel do Escritório Contábil (Web/Desktop):**
  - Gestão de Empresas e Clientes (Simples Nacional, Presumido, Real).
  - Linha do Tempo & Tarefas operacionais (`ABERTA`, `CONCLUIDO`, `IMPEDIMENTO`, `DESCONSIDERADO`).
  - Módulos Fiscal (guias DAS/DARF), Contábil (balancetes) e Folha/DP (eSocial/holerites).
- **Portal/App da Empresa Cliente (Mobile & Web):**
  - Dashboard de saúde fiscal da empresa e linha do tempo de obrigações do mês.
  - Download de guias, visualização de código de barras e PIX Copia e Cola.
  - Envio e validação de documentos comprobatórios e comunicação direta.

## 3. Modelagem Ativa & Zero Retrocompatibilidade
- **Sem Aliases Legados:** Proibido utilizar `CLIENT_ADMIN`, `CLIENT_FINANCIAL`, `CLIENT_EMPLOYEE`, `CLIENT` ou rotas descontinuadas.
- **Padrão Atual:** Utilizar estritamente os papéis oficiais (`COMPANY_ADMIN`, `COMPANY_FINANCIAL`, `COMPANY_EMPLOYEE`, `OWNER`) e rotas padronizadas (`/company/...`).
