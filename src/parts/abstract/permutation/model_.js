if (thisPermutation.disabled)
 return null

return {
 instances: thisPermutation.instances.map(instance => thisPermutation.instanceToModel(instance))
}