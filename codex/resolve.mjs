// The modules shared with the Claude Code plugin import each other without an
// extension, which Node does not resolve by itself. Import this before them.
import { registerHooks } from 'node:module'

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\/(?:[\w-]+\/)*[\w-]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
})
