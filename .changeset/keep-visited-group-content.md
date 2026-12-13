---
'@directus/app': patch
'@directus/composables': minor
---

Fixed fields in collapsed accordion and detail groups and in inactive tabs losing their state and validation errors, by keeping the content of a group that was opened once mounted while it is hidden. Formatting shortcuts of the markdown editor now only apply to the focused editor, using the new `requireFocus` option of `useShortcut`, and Backspace or Delete only removes the selected map feature when pressed on the map
