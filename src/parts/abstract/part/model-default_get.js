let landingModel = _["landing-model.json"]

for (const domain of [...thisPart.domains].reverse()) {
 if (domain in landingModel)
  landingModel = landingModel[domain]
 else {
  return thisPart.modelFromRID(0n)
 }
}

return landingModel