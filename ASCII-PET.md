# ASCII Pet

A cat lives in your sidebar now.

## What it does

- Walks back and forth at the bottom of the panel
- Sits down and thinks about code sometimes
- Falls asleep if left alone
- Gets zoomies occasionally
- Click it to pet it (it likes that)
- Click it while sleeping to startle it (it doesn't like that)

## Install

Already wired in. Just build:

```bash
npm install
npm run build
```

Open the AIDev sidebar → "Pet" panel is at the bottom.

## Files changed

| File | What |
|------|------|
| `packages/vscode/src/sidebar/pet-provider.ts` | The pet (new file) |
| `packages/vscode/src/sidebar/index.ts` | Export it |
| `packages/vscode/src/extension.ts` | Register the webview |
| `packages/vscode/package.json` | Add the view entry |

## Zero dependencies

No new packages. No codicons. No nothing. One self-contained webview.
Uses VS Code theme CSS variables so it looks right in any theme.

## Standalone

The provider has no imports from `@aidev/core` or any other internal module.
To drop it into a different extension: copy `pet-provider.ts`, register the
view type `aidev.petView` in your `package.json`, and wire one line in your
`activate()`. That's it.
