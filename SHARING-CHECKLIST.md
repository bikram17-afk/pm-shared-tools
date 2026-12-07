# Before a tool goes public

A tool belongs here only if a stranger could fork it and use it without learning anything about you or your employer. Check each item before pushing.

## Strip

- [ ] Company names, product names and internal project names (unless used as a clearly public example)
- [ ] Colleague names and email addresses
- [ ] Document, sheet, folder and channel IDs or links
- [ ] Vendor and tool names that only your company uses, when a generic input would do
- [ ] Your own contact details, resume details and account names
- [ ] Customer data, real metrics, and anything from internal dashboards
- [ ] API keys, tokens and credentials (search the whole folder, including examples and tests)

## Generalize

- [ ] Settings live in a config the user fills in, not in the instructions
- [ ] Example data is fictional and says so
- [ ] The tool names no single assistant or vendor where it doesn't have to
- [ ] First run gives a useful result before asking for setup

## Verify

- [ ] Search the folder for your name, your employer and your email domain: zero hits outside the license
- [ ] Open the README as a stranger: can you run it in five minutes?
- [ ] The original, personal version stays in the private workspace repo
