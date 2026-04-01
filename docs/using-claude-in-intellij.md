# Using Claude Models (Sonnet & Opus) in IntelliJ IDEA Agent Mode

This guide explains how to configure and use Anthropic's Claude models — including **Claude Sonnet** and **Claude Opus** — inside JetBrains IntelliJ IDEA via the **GitHub Copilot** plugin's agent (chat) mode.

---

## Prerequisites

| Requirement | Details |
|---|---|
| IntelliJ IDEA | 2024.1 or later (Community or Ultimate) |
| GitHub Copilot subscription | Copilot Individual, Business, or Enterprise |
| GitHub Copilot plugin | Version 1.5 or later |

---

## Step 1 — Install the GitHub Copilot Plugin

1. Open IntelliJ IDEA.
2. Go to **File → Settings** (Windows/Linux) or **IntelliJ IDEA → Settings** (macOS).
3. Select **Plugins** from the left sidebar.
4. In the **Marketplace** tab, search for **GitHub Copilot**.
5. Click **Install** and restart the IDE when prompted.

> If you already have the plugin installed, make sure it is up to date: go to **Plugins → Installed**, find **GitHub Copilot**, and click **Update** if available.

---

## Step 2 — Sign In to GitHub Copilot

1. After the IDE restarts, open the **Copilot** tool window (bottom status bar or **View → Tool Windows → GitHub Copilot**).
2. Click **Sign in to GitHub** and follow the browser authentication flow.
3. Once authenticated, the Copilot icon in the status bar turns green.

---

## Step 3 — Open Copilot Chat (Agent Mode)

1. Click the **GitHub Copilot Chat** icon in the right tool window, or use the keyboard shortcut:
   - **Windows/Linux**: `Alt + Shift + C`
   - **macOS**: `Option + Shift + C`
2. The **Copilot Chat** panel opens on the right side of the IDE.

---

## Step 4 — Select a Claude Model

1. In the Copilot Chat panel, locate the **model picker** drop-down at the top of the chat input area (it may show a default model such as `GPT-4o`).
2. Click the drop-down and choose a Claude model:
   - **Claude Sonnet** — Balanced speed and intelligence; ideal for everyday coding tasks.
   - **Claude Opus** — Most capable Claude model; best for complex reasoning and architecture decisions.

   > **Note:** Model availability depends on your GitHub Copilot plan. Claude models are available on Copilot Business and Copilot Enterprise plans, and are being rolled out to Individual plans.

3. After selecting the model, all subsequent messages in the chat will use that model.

---

## Step 5 — Use Agent Mode

Agent mode allows Copilot to autonomously plan and execute multi-step tasks across your codebase.

### Enable Agent Mode

1. In the Copilot Chat panel, click the mode selector (next to the text input). It may show **Ask**, **Edit**, or **Agent**.
2. Select **Agent**.

### Start a Task

Type a natural-language request describing what you want Copilot to do. For example:

```
Create a new React component called PaymentForm with fields for card number,
expiry date, CVV, and a submit button. Add TypeScript types and basic validation.
```

### What Happens in Agent Mode

- Copilot reads relevant files in your project.
- It proposes and executes a multi-step plan (e.g., create files, edit existing files, run terminal commands).
- Each step is shown in the chat; you can **Accept**, **Reject**, or **Modify** proposed changes before they are applied.

### Iterating

You can continue the conversation to refine the output:

```
Add error handling for network failures and display user-friendly error messages.
```

---

## Tips for Getting the Best Results with Claude

| Tip | Example Prompt |
|---|---|
| Be specific about the task scope | "Only modify `src/components/PaymentForm.tsx`, do not change other files." |
| Provide context about the project | "This is a Next.js 14 app using TypeScript and Tailwind CSS." |
| Ask for explanations | "Explain why you chose this approach before implementing it." |
| Use Claude Opus for complex tasks | Architecture reviews, refactoring large codebases, security audits. |
| Use Claude Sonnet for speed | Quick bug fixes, boilerplate generation, documentation. |

---

## Switching Between Models Mid-Conversation

You can switch models at any point during a chat session:

1. Click the model picker drop-down in the chat input area.
2. Select a different model (e.g., switch from Sonnet to Opus for a harder question).
3. The new model is used for all subsequent messages.

Previously sent messages and the conversation history are preserved when you switch models.

---

## Keyboard Shortcuts Reference

| Action | Windows/Linux | macOS |
|---|---|---|
| Open Copilot Chat | `Alt + Shift + C` | `Option + Shift + C` |
| Accept inline suggestion | `Tab` | `Tab` |
| Dismiss inline suggestion | `Escape` | `Escape` |
| Next inline suggestion | `Alt + ]` | `Option + ]` |
| Previous inline suggestion | `Alt + [` | `Option + [` |

---

## Troubleshooting

### Claude models do not appear in the model picker

- Ensure your GitHub Copilot subscription supports Claude models (Business or Enterprise).
- Update the GitHub Copilot plugin to the latest version.
- Sign out and sign back in: **Settings → GitHub Copilot → Sign Out**, then sign in again.

### Agent mode is not available

- Agent mode requires GitHub Copilot plugin version 1.5 or later.
- Check for plugin updates: **Plugins → Installed → GitHub Copilot → Update**.

### Suggestions are not appearing

- Verify that Copilot is enabled for the current file type: **Settings → GitHub Copilot → Enable/disable for file types**.
- Check the Copilot status icon in the bottom status bar — if it shows a warning, hover over it for details.

---

## Additional Resources

- [GitHub Copilot documentation](https://docs.github.com/en/copilot)
- [GitHub Copilot in JetBrains IDEs](https://docs.github.com/en/copilot/using-github-copilot/using-github-copilot-in-your-ide/using-github-copilot-in-a-jetbrains-ide)
- [Anthropic Claude model overview](https://www.anthropic.com/claude)
- [JetBrains AI Assistant](https://www.jetbrains.com/ai/)
