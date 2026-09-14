Q(".issue-row.header>[data-order]").removeAttribute("data-order")
Q(`.issue-row.header>.issue-${thisMatch.arm.subdomain}`).setAttribute("data-order", "")