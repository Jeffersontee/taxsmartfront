# Guia de Publicação iOS — Apple App Store & TestFlight (100% Windows + GitHub Actions)

Este guia documenta o fluxo completo para compilar, assinar e publicar o aplicativo **TaxSmart Contabilidade** (`br.com.livecodesystem.taxsmartcontabilidade`) na Apple App Store e TestFlight trabalhando 100% no Windows via GitHub Actions (`macos-latest`).

---

## 1. Reutilização de Certificados Existentes (`C:\apple-certs`)

Você **não** precisa gerar um novo Certificado de Distribuição (`.p12`) nem uma nova Chave da App Store Connect API (`.p8`), pois ambos já existem para o Team ID **`D9N883M976`** em `C:\apple-certs`.

O que você precisa gerar no [Apple Developer Portal](https://developer.apple.com/account/resources/identifiers/list):

1. **App ID (Identifier):**
   - Acesse **Certificates, Identifiers & Profiles > Identifiers > +**.
   - Selecione **App IDs > App**.
   - **Bundle ID (Explicit):** `br.com.livecodesystem.taxsmartcontabilidade`
   - Marque a capability **Push Notifications**.
2. **Provisioning Profile (App Store):**
   - Acesse **Profiles > + > Distribution > App Store Connect**.
   - Selecione o App ID `br.com.livecodesystem.taxsmartcontabilidade`.
   - Selecione o seu certificado **Apple Distribution** existente (o mesmo do `.p12` em `C:\apple-certs`).
   - Baixe o arquivo `.mobileprovision` e salve em `C:\apple-certs\taxsmart.mobileprovision`.

---

## 2. Comandos PowerShell para Converter em Base64

Execute os comandos abaixo no PowerShell para copiar cada arquivo em Base64 diretamente para a área de transferência:

```powershell
# 1. Certificado .p12 (reutilizado de C:\apple-certs)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\apple-certs\dist.p12")) | Set-Clipboard

# 2. Novo Provisioning Profile (.mobileprovision)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\apple-certs\taxsmart.mobileprovision")) | Set-Clipboard

# 3. Chave da App Store Connect API (.p8) (reutilizada de C:\apple-certs)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\apple-certs\AuthKey_XXXXXXXXXX.p8")) | Set-Clipboard
```

---

## 3. Os 7 Secrets do GitHub Actions

Acesse **Settings > Secrets and variables > Actions > New repository secret** no repositório `taxsmartfront` e cadastre os 7 secrets abaixo:

| Secret | Descrição |
| :--- | :--- |
| `IOS_CERTIFICATE_BASE64` | Conteúdo Base64 do arquivo `.p12` de distribuição |
| `IOS_CERTIFICATE_PASSWORD` | Senha do arquivo `.p12` |
| `IOS_PROVISIONING_PROFILE_BASE64` | Conteúdo Base64 do arquivo `.mobileprovision` deste app |
| `APPLE_TEAM_ID` | `D9N883M976` |
| `APPSTORE_API_KEY_BASE64` | Conteúdo Base64 do arquivo `.p8` da App Store Connect API |
| `APPSTORE_API_KEY_ID` | Key ID da chave `.p8` (ex: `AB12CD34EF`) |
| `APPSTORE_ISSUER_ID` | Issuer ID da sua conta no App Store Connect (UUID) |

---

## 4. Executando o Build & Upload no GitHub Actions

1. Acesse a aba **Actions** no GitHub.
2. Selecione o workflow **Build iOS Mobile (App Store & TestFlight)**.
3. Clique em **Run workflow** e escolha o modo:
   - `simulator`: Apenas valida a compilação no simulador iOS (sem assinatura).
   - `ipa_only`: Gera e assina o `.ipa` e disponibiliza como artefato para download.
   - `testflight`: Gera, assina e envia o `.ipa` automaticamente para o **TestFlight**.

---

## 5. Preenchimento no App Store Connect

1. Crie o app no [App Store Connect](https://appstoreconnect.apple.com) com o Bundle ID `br.com.livecodesystem.taxsmartcontabilidade`.
2. **App Privacy:** Declare os dados coletados (Nome, E-mail, Telefone, Documentos anexados) vinculados à identidade do usuário.
3. **Guideline 5.1.1(v) (Exclusão de Conta):** O app já possui o botão **"Excluir minha conta"** no menu lateral (para todos os perfis, exceto Super Admin), conectado ao endpoint `DELETE /api/v1/users/me` com anonimização LGPD.
4. **Criptografia de Exportação:** O `Info.plist` já define `ITSAppUsesNonExemptEncryption = false`, dispensando documentação adicional de criptografia no TestFlight.
