# Project Working Notes

- Before making code changes or running project-specific implementation work, automatically check the current git branch. Do not ask the user which branch to use.
- The user's designated development branch is NEO-Backend. Its actual Git branch name is `neo-backend` (lowercase); use this exact name when checking the branch.
- If the current branch is not `neo-backend`, immediately notify the user and pause project code changes. Do not automatically switch branches or modify another contributor's branch.
- Work on a different branch only when the user explicitly requests it.

## Responsive Styling

- For bilingual UI, render only the active site language. Use the existing language preference and show the other translation when the user switches languages.

- For UI styling changes, check relevant pages at phone, tablet (including iPad), and desktop widths. Check both site languages when text affects the layout. Verify that text and controls fit without clipping or horizontal overflow.

## Cloudflare R2

- For all new image uploads performed by the agent, use the client's R2 videos bucket via .env.r2-target.local, including shop images. Existing shop images and its admin upload implementation stay as configured unless the user requests a change.
- For all R2-related agent operations in this project, load R2 settings exclusively from .env.r2-target.local by default. This file points to the client's R2 account and its videos bucket.
- Do not read R2 credentials from .env.local or fall back to the developer's R2 if the target file is absent or incomplete. Check the expected account endpoint and bucket before any write. Use the developer's R2 only when the user explicitly authorizes it for the current operation.
- Keep credentials out of command output and version control. This rule governs agent operations; app runtime environment settings are changed only when requested.

## Membership And Payments Handoff

- When resuming membership/payment work, including when the user says to continue that task, read `docs/payments/CURRENT-PROGRESS.md`, `docs/payments/AGENTS.md`, and `docs/payments/STRIPE-SETUP.md` first.
- Before implementation, summarize the recorded completed work and the next tasks for the user.
- Recheck local services and test/live mode. Do not automatically replay payments, credit wallets, enable live charging, or execute remote database migrations.
