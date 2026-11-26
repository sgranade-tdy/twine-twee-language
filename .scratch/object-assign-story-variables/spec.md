# Count `Object.assign` literal keys as story property writes

**Status:** needs-triage

`Object.assign(setup, { maxHp: 10 })` counts `setup.maxHp` as set (ADR-0007),
but the same call on story state doesn't:

```
<<set $inv to {}>><<run Object.assign($inv, { sword: 1 })>><<print $inv.sword>>
```

still warns that `sword` is never set. The same happens in script code with
`Object.assign(State.variables.inv, { sword: 1 })`. Confirmed 2026-11-26.

Treating each key of an object-literal source as a named write of
`<target>.<key>` would make story variables match setup properties. Non-literal
sources stay as they are: they set nothing (ADR-0007).

## Open questions

- Should Chapbook get it too (`Object.assign(engine.state.get('inv'), {…})`, a
  bare `inv` in vars-section code)?

## Comments
