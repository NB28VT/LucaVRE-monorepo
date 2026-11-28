# Modal Controls Plan

Layout fix for the handling-characteristic requirement dialog. The close control should sit in the card’s top-right corner with the × centered in the button, and Ok should be centered. Do not build the deferred waving-flag spinner or setup-category icons in this pass.

## Current gap

[`client/src/components/HandlingCharacteristicRequiredModal.tsx`](../../client/src/components/HandlingCharacteristicRequiredModal.tsx) uses the shared modal styles in [`client/src/App.css`](../../client/src/App.css).

- `.modal-header` is a column, and `.modal-close` is `order: -1` with `align-self: flex-end`, so the 36px button sits in its own row inside the card’s 1.25rem padding.
- `.modal-close` has no `padding: 0`, so the browser’s button padding plus the `×` glyph metrics leave the mark off-center.
- `.modal-actions` is `justify-content: flex-end`, which right-aligns Ok.

## Product decisions

- Pin the close control to the card corner. Do not leave it in a row above the title.
- Center the × inside the close button.
- Center Ok on this dialog only. The Save button and the delete Cancel/Delete pair stay right-aligned.
- The shared close rule also moves the add/edit and delete close buttons to the same corner.

## 1. Frontend component hierarchy

No new components.

[`client/src/components/HandlingCharacteristicRequiredModal.tsx`](../../client/src/components/HandlingCharacteristicRequiredModal.tsx)

- Wrap the `×` in a span so it can be nudged independently of the button box.
- Add `modal-actions-centered` on this dialog’s `.modal-actions` only.

[`client/src/App.css`](../../client/src/App.css)

- Make `.modal-card` the positioning context.
- Take `.modal-close` out of the header flow: `position: absolute`, about `0.65rem` from the card’s top and right, `padding: 0`, and a 44px square (`--touch-target-min`). Keep flex centering. Set `line-height: 1`. Nudge the inner span down by about `1px` so the `×` sits in the middle of the circle.
- Give `.modal-header` top padding equal to the close control plus a small gap, so the title stays centered underneath the button and does not run into it. Drop `order: -1` and `align-self: flex-end`.
- Add `.modal-actions-centered { justify-content: center; }`.

## 2. Data flow and Rails API integration

None. This pass does not change state, hooks, or API calls.

## 3. Spec blueprint

Update the existing geometry test in [`client/tests/suggestions.spec.ts`](../../client/tests/suggestions.spec.ts), and add one assertion for Ok. Write those assertions first and confirm they fail, then change the CSS.

1. Close is in the dialog’s top-right: top inset and right inset are both under 16px, and the button is right of the dialog center.
2. The title stays centered and fully below the close button.
3. Ok’s horizontal center is within 8px of the dialog center.

## 4. Step-by-step implementation phases

1. Tighten the Close and Ok geometry assertions. Run `cd client && npx playwright test --config=playwright.config.ts tests/suggestions.spec.ts` and confirm the new assertions fail.
2. Apply the CSS and markup above.
3. Re-run that spec until it passes. Stop for commit.
4. Manual check: open Current Session with no handling characteristics and click Diagnose. The `×` should sit in the middle of the corner button, and Ok should sit in the middle of the dialog.
