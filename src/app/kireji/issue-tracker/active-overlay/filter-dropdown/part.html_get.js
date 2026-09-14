return `<div id=issue-filter-dropdown class="issue-filter-${thisKirejiFilterDropdown.subdomain}">` + KirejiIssueFilters[thisKirejiFilterDropdown.subdomain.split("-")[0]].map(boolean => (
 `<span ${boolean.pointAttr()} id="color-control" tabIndex=0 data-state="${boolean.model ? "enabled" : "disabled"}" class="toggle-control ${boolean.subdomain}">` + (
  `<span class="label">${kebabCaseToTitleCase(boolean.subdomain)}</span><flex-spacer></flex-spacer>` +
  `<span class="base"><span class="handle"></span></span>`
 ) + "</span>"
)).join("") + "</div>"