if (typeof STRING !== "string")
 throw __error(`unsupported type "${typeof STRING}", expected "string"`)

return STRING
 .replaceAll(/&/g, '&amp;')
 .replaceAll(/"/g, '&quot;')
 .replaceAll(/'/g, '&#39;')
 .replaceAll(/</g, '&lt;')
 .replaceAll(/>/g, '&gt;')